import streamlit as st
import datetime
import os
import streamlit.components.v1 as components
from database import Session, Project, Audit, BiophysicalInput, AuditResult, MetabolicFilter, Alert, User, EFMParameters
from sqlalchemy import desc, and_
import plotly.graph_objects as go

# Constants
EFU_E_BASE = 876  # kWh/year
DB_SESSION = Session()

# Model essence: Maximize η_eff, not η_inst
# η_eff = η_inst * Φ(EFM^γ), where Φ emphasizes long-term EFM dynamics

def db_is_empty():
    """Return True if the database contains no project/audit/input data."""
    try:
        return (
            DB_SESSION.query(Project).count() == 0 and
            DB_SESSION.query(Audit).count() == 0 and
            DB_SESSION.query(BiophysicalInput).count() == 0
        )
    except Exception:
        return False

# Conversion functions
def convert_to_kwh(category, quantity):
    if category == 'Energia':
        return quantity  # already in kWh
    elif category == 'Víz':
        return quantity * 2.5  # 1 m³ = 2.5 kWh
    elif category == 'Élelmiszer':
        return quantity * 0.001162  # 1 kcal = 0.001162 kWh
    else:
        return 0

def calculate_ume(useful_efu, total_efu):
    return (useful_efu / total_efu) * 100 if total_efu > 0 else 0

def calculate_mroi(delta_useful_efu, invested_efu_e):
    return delta_useful_efu / invested_efu_e if invested_efu_e > 0 else 0

def update_efm(efm_t, k700, k600, dt):
    # dEFM/dt = -k600 + k700
    # Discrete: EFM_{t+1} = EFM_t + dt * (-k600 + k700)
    return efm_t + dt * (-k600 + k700)

def phi_function(efm, gamma=3):
    # Φ(EFM) = EFM^γ (γ ∈ [2,4])
    return efm ** gamma

def calculate_eta_eff(eta_inst, efm_star, gamma=3):
    # η_eff = η_inst ⋅ Φ(EFM^*)
    return eta_inst * phi_function(efm_star, gamma)

def forecast_cews(current_mroi, trend_factor=0.1, n_periods=1):
    # Simple forecast: assume MROI decreases by trend_factor per period
    forecasted_mroi = current_mroi * (1 - trend_factor * n_periods)
    if forecasted_mroi < 1:
        return "PARASITIC"
    else:
        return "REGENERATIVE"


def build_bridge_sankey(case_row):
    """Build a lightweight Sankey figure for Streamlit bridge mode."""
    total = float(case_row.get("total_efu", 0))
    if total <= 0:
        return None

    maintenance = float(case_row.get("maintenance_efu", 0))
    flr_percent = float(case_row.get("flr_percent", 0))
    flr_value = max(0.0, total * (flr_percent / 100.0))
    useful = max(0.0, total - maintenance - flr_value)

    fig = go.Figure(data=[go.Sankey(
        node=dict(
            pad=15,
            thickness=20,
            line=dict(color='#00d9ff', width=1),
            color=['#00d9ff', '#ffaa00', '#00ff88', '#ff3366'],
            label=['Total EFU Input', 'Metabolic Maintenance', 'Useful Output', 'Frictional Loss (FLR)']
        ),
        link=dict(
            source=[0, 0, 0],
            target=[1, 2, 3],
            value=[maintenance, useful, flr_value],
            color=['rgba(255,170,0,0.35)', 'rgba(0,255,136,0.35)', 'rgba(255,51,102,0.35)']
        )
    )])

    fig.update_layout(
        paper_bgcolor='rgba(0,0,0,0)',
        plot_bgcolor='rgba(0,0,0,0)',
        font=dict(color='#e0e6ff'),
        margin=dict(l=10, r=10, t=10, b=10),
        height=360
    )
    return fig

def create_sankey_diagram(audit_id, result):
    """Create a Sankey diagram showing energy/water flow to useful EFU."""
    try:
        # Get inputs for this audit
        inputs = get_audit_inputs(audit_id)
        
        if not inputs or not result:
            return None
        
        # Prepare data for Sankey
        nodes = []
        links = {
            'source': [],
            'target': [],
            'value': [],
            'color': []
        }
        
        # Add input nodes
        node_colors = {
            'Energia': '#FF6B6B',      # Red
            'Víz': '#4ECDC4',          # Teal
            'Élelmiszer': '#45B7D1'    # Blue
        }
        
        input_totals = {}
        for inp in inputs:
            if inp.category not in input_totals:
                input_totals[inp.category] = 0
                nodes.append(inp.category)
            input_totals[inp.category] += inp.quantity
        
        # Convert to kWh equivalents
        kwh_values = {}
        for category, quantity in input_totals.items():
            kwh_values[category] = convert_to_kwh(category, quantity)
        
        # Add output nodes
        nodes.append("Hasznos EFU")
        nodes.append("Veszteség (FLR)")
        
        total_kwh = sum(kwh_values.values())
        useful_kwh = result.useful_efu * EFU_E_BASE
        loss_kwh = total_kwh - useful_kwh
        
        # Create links from inputs to outputs
        for category, kwh in kwh_values.items():
            # Link from input to useful EFU (proportional)
            proportion_to_useful = result.ume / 100.0
            useful_portion = kwh * proportion_to_useful
            loss_portion = kwh * (1 - proportion_to_useful)
            
            # Input -> Useful EFU
            links['source'].append(nodes.index(category))
            links['target'].append(nodes.index("Hasznos EFU"))
            links['value'].append(useful_portion)
            links['color'].append('rgba(76, 205, 196, 0.4)')  # Light teal
            
            # Input -> Loss
            links['source'].append(nodes.index(category))
            links['target'].append(nodes.index("Veszteség (FLR)"))
            links['value'].append(loss_portion)
            links['color'].append('rgba(255, 107, 107, 0.4)')  # Light red
        
        # Create Sankey diagram
        fig = go.Figure(data=[go.Sankey(
            node=dict(
                pad=15,
                thickness=20,
                line=dict(color='black', width=0.5),
                label=nodes,
                color=['#FF6B6B', '#4ECDC4', '#45B7D1', '#2ECC71', '#E74C3C']
            ),
            link=dict(
                source=links['source'],
                target=links['target'],
                value=links['value'],
                color=links['color']
            )
        )])
        
        fig.update_layout(
            title="Energia / Víz → Hasznos EFU Áramlás",
            font=dict(size=12),
            height=500,
            margin=dict(l=50, r=50, t=80, b=50)
        )
        
        return fig
    
    except Exception as e:
        st.error(f"Sankey diagram generálás hiba: {e}")
        return None

def update_eta_inst(eta_inst, i_tech, efm, dt, a=0.5, b=0.3, c=0.7, gamma=3):
    # dη_inst/dt = a * I_tech - b * η_inst - c * VETO
    veto = 1 - phi_function(efm, gamma)
    return eta_inst + dt * (a * i_tech - b * eta_inst - c * veto)

def update_efm_dynamics(efm, eta_inst, a600, a700, dt, k600=0.4, k700=0.5, d_param=0.2):
    # dEFM/dt = -k600 * A600 + k700 * A700 - d * (1 - η_inst)
    return efm + dt * (-k600 * a600 + k700 * a700 - d_param * (1 - eta_inst))

# ============ DATABASE HELPER FUNCTIONS ============

def get_all_projects():
    """Fetch all projects from database."""
    try:
        return DB_SESSION.query(Project).all()
    except Exception as e:
        st.error(f"Error fetching projects: {e}")
        return []

def get_project_audits(project_id):
    """Fetch all audits for a specific project."""
    try:
        return DB_SESSION.query(Audit).filter_by(project_id=project_id).all()
    except Exception as e:
        st.error(f"Error fetching audits: {e}")
        return []

def get_audit_inputs(audit_id):
    """Fetch all inputs for a specific audit."""
    try:
        return DB_SESSION.query(BiophysicalInput).filter_by(audit_id=audit_id).all()
    except Exception as e:
        st.error(f"Error fetching inputs: {e}")
        return []

def get_audit_results(audit_id):
    """Fetch results for a specific audit."""
    try:
        result = DB_SESSION.query(AuditResult).filter_by(audit_id=audit_id).first()
        return result
    except Exception as e:
        st.error(f"Error fetching audit results: {e}")
        return None

def add_input_to_db(audit_id, category, quantity):
    """Add biophysical input to database."""
    try:
        new_input = BiophysicalInput(audit_id=audit_id, category=category, quantity=quantity)
        DB_SESSION.add(new_input)
        DB_SESSION.commit()
        return True
    except Exception as e:
        st.error(f"Error adding input: {e}")
        DB_SESSION.rollback()
        return False

def save_audit_results(audit_id, ume, flr, mroi, total_efu, useful_efu):
    """Save or update audit results in database."""
    try:
        result = DB_SESSION.query(AuditResult).filter_by(audit_id=audit_id).first()
        if result:
            result.ume = ume
            result.flr = flr
            result.mroi = mroi
            result.total_efu = total_efu
            result.useful_efu = useful_efu
        else:
            result = AuditResult(
                audit_id=audit_id,
                ume=ume,
                flr=flr,
                mroi=mroi,
                total_efu=total_efu,
                useful_efu=useful_efu
            )
            DB_SESSION.add(result)
        DB_SESSION.commit()
        return True
    except Exception as e:
        st.error(f"Error saving results: {e}")
        DB_SESSION.rollback()
        return False

def get_efm_parameters(project_id):
    """Fetch EFM parameters for a project."""
    try:
        params = DB_SESSION.query(EFMParameters).filter_by(project_id=project_id).first()
        return params
    except Exception as e:
        st.error(f"Error fetching EFM parameters: {e}")
        return None

def save_efm_parameters(project_id, efm, k600, k700, dt, eta_inst, i_tech, a600, a700, efm_t, efm_c, efm_f, w_t, w_c, w_f, phase_locked):
    """Save or update EFM parameters in database."""
    try:
        params = DB_SESSION.query(EFMParameters).filter_by(project_id=project_id).first()
        if params:
            params.efm = efm
            params.k600 = k600
            params.k700 = k700
            params.dt = dt
            params.eta_inst = eta_inst
            params.i_tech = i_tech
            params.a600 = a600
            params.a700 = a700
            params.efm_t = efm_t
            params.efm_c = efm_c
            params.efm_f = efm_f
            params.w_t = w_t
            params.w_c = w_c
            params.w_f = w_f
            params.phase_locked = phase_locked
        else:
            params = EFMParameters(
                project_id=project_id,
                efm=efm,
                k600=k600,
                k700=k700,
                dt=dt,
                eta_inst=eta_inst,
                i_tech=i_tech,
                a600=a600,
                a700=a700,
                efm_t=efm_t,
                efm_c=efm_c,
                efm_f=efm_f,
                w_t=w_t,
                w_c=w_c,
                w_f=w_f,
                phase_locked=phase_locked
            )
            DB_SESSION.add(params)
        DB_SESSION.commit()
        return True
    except Exception as e:
        st.error(f"Error saving EFM parameters: {e}")
        DB_SESSION.rollback()
        return False

# ============ INITIALIZE SESSION STATE (LOAD FROM DATABASE) ============
def initialize_session_state():
    """Initialize session state from database."""
    
    # Load projects from database
    if 'projects' not in st.session_state:
        projects = get_all_projects()
        st.session_state['projects'] = [
            {'id': p.id, 'name': p.name, 'location': p.location, 'description': p.description}
            for p in projects
        ]
    
    # Set current project if not set
    if 'current_project' not in st.session_state:
        projects = st.session_state.get('projects', [])
        st.session_state['current_project'] = projects[0]['id'] if projects else None
    
    # Initialize UI-related session variables
    if 'current_audit' not in st.session_state:
        st.session_state['current_audit'] = None
    
    if 'filters' not in st.session_state:
        st.session_state['filters'] = {'L1': False, 'L2': False, 'L3': False}
    
    if 'alerts' not in st.session_state:
        st.session_state['alerts'] = []
    
    if 'users' not in st.session_state:
        st.session_state['users'] = []
    
    # Load EFM parameters from database or use defaults
    current_project = st.session_state.get('current_project', None)
    if current_project:
        params = get_efm_parameters(current_project)
        if params:
            st.session_state['efm'] = params.efm
            st.session_state['k600'] = params.k600
            st.session_state['k700'] = params.k700
            st.session_state['dt'] = params.dt
            st.session_state['tau_efm'] = params.tau_efm
            st.session_state['eta_inst'] = params.eta_inst
            st.session_state['i_tech'] = params.i_tech
            st.session_state['a600'] = params.a600
            st.session_state['a700'] = params.a700
            st.session_state['efm_t'] = params.efm_t
            st.session_state['efm_c'] = params.efm_c
            st.session_state['efm_f'] = params.efm_f
            st.session_state['w_t'] = params.w_t
            st.session_state['w_c'] = params.w_c
            st.session_state['w_f'] = params.w_f
            st.session_state['phase_locked'] = params.phase_locked
        else:
            # Use defaults
            st.session_state['efm'] = 100.0
            st.session_state['k600'] = 1.0
            st.session_state['k700'] = 1.5
            st.session_state['dt'] = 1.0
            st.session_state['tau_efm'] = 10.0
            st.session_state['eta_inst'] = 0.5
            st.session_state['i_tech'] = 1.0
            st.session_state['a600'] = 0.5
            st.session_state['a700'] = 0.5
            st.session_state['efm_t'] = 0.5
            st.session_state['efm_c'] = 0.5
            st.session_state['efm_f'] = 0.5
            st.session_state['w_t'] = 0.40
            st.session_state['w_c'] = 0.35
            st.session_state['w_f'] = 0.25
            st.session_state['phase_locked'] = False

# Model parameters (read-only constants)
gamma = 3
a = 0.5
b = 0.3
c = 0.7
k600_const = 0.4
k700_const = 0.5
d_param = 0.2  # renamed to avoid conflict
theta_crit = 0.1
epsilon = 0.02

# Test data: Italian Case Study (load into database on first run)
def load_test_data():
    """Load test data into database only when the database is completely empty."""
    try:
        if not db_is_empty():
            return
        
        # Create project
        project = Project(
            name='Italian Agriculture Case Study',
            location='Italy',
            description='Baseline agricultural energy analysis'
        )
        DB_SESSION.add(project)
        DB_SESSION.flush()  # Flush to get the ID
        
        # Create baseline audit
        baseline_audit = Audit(
            project_id=project.id,
            phase='Baseline',
            date=datetime.date(2023, 1, 1)
        )
        DB_SESSION.add(baseline_audit)
        DB_SESSION.flush()
        
        # Add inputs for baseline
        inputs_data = [
            ('Energia', 1000),      # kWh
            ('Víz', 400),           # m³
            ('Élelmiszer', 500000)  # kcal
        ]
        
        for category, quantity in inputs_data:
            inp = BiophysicalInput(
                audit_id=baseline_audit.id,
                category=category,
                quantity=quantity
            )
            DB_SESSION.add(inp)
        
        DB_SESSION.flush()
        
        # Calculate and save results
        total_kwh = sum(convert_to_kwh(cat, qty) for cat, qty in inputs_data)
        total_efu = total_kwh / EFU_E_BASE
        useful_efu = total_efu * 0.437  # 43.7% UME
        ume = 43.7
        mroi = 0.3
        
        result = AuditResult(
            audit_id=baseline_audit.id,
            ume=ume,
            flr=100 - ume,
            mroi=mroi,
            total_efu=total_efu,
            useful_efu=useful_efu
        )
        DB_SESSION.add(result)
        
        # Save EFM parameters for this project
        params = EFMParameters(
            project_id=project.id,
            efm=100.0,
            k600=1.0,
            k700=1.5,
            dt=1.0,
            tau_efm=10.0,
            eta_inst=0.5,
            i_tech=1.0,
            a600=0.5,
            a700=0.5,
            efm_t=0.5,
            efm_c=0.5,
            efm_f=0.5,
            w_t=0.40,
            w_c=0.35,
            w_f=0.25,
            phase_locked=False
        )
        DB_SESSION.add(params)
        
        DB_SESSION.commit()
        
        # Reload projects in session state
        projects = get_all_projects()
        st.session_state['projects'] = [
            {'id': p.id, 'name': p.name, 'location': p.location, 'description': p.description}
            for p in projects
        ]
        st.session_state['current_project'] = project.id
        
    except Exception as e:
        st.error(f"Error loading test data: {e}")
        DB_SESSION.rollback()

# Load test data on start
load_test_data()

# Initialize session state on app startup
initialize_session_state()

# UI
st.title("EFU System v0.2 Prototype")

# ============ STREAMLIT BRIDGE (REACT DASHBOARD + FALLBACK) ============
st.markdown("## Sprint 2-3 Bridge View")

bridge_col1, bridge_col2 = st.columns([2, 1])

with bridge_col2:
    st.caption("React Dashboard beagyazas")
    react_url = st.text_input("React URL", value=os.getenv("REACT_DASHBOARD_URL", "http://localhost:5173/dashboard"))
    show_react = st.toggle("React iframe megjelenitese", value=False)

with bridge_col1:
    if show_react:
        components.iframe(src=react_url, height=620, scrolling=True)
        st.info("Ha a React app fut ezen az URL-en, itt eloben lathato.")

case_rows = [
    {
        "id": "italy-1880",
        "label": "Italy Agriculture (1880)",
        "energy_kcal": 1850,
        "labor_hours": 13.5,
        "maintenance_efu": 0.18,
        "flr_percent": 8.2,
        "mroi": 8.5,
    },
    {
        "id": "italy-2020",
        "label": "Italy Agriculture (2020)",
        "energy_kcal": 6100,
        "labor_hours": 4.2,
        "maintenance_efu": 1.95,
        "flr_percent": 23.4,
        "mroi": 2.1,
    },
]

for row in case_rows:
    row["energy_efu"] = row["energy_kcal"] / 5000.0
    row["labor_efu"] = row["labor_hours"] / 24.0
    row["total_efu"] = row["energy_efu"] + row["labor_efu"] + row["maintenance_efu"]
    row["racf_equivalent"] = row["total_efu"] * 526.0
    row["racf_delta_percent"] = ((row["racf_equivalent"] - 526.0) / 526.0) * 100.0

selected_label = st.selectbox("Load Case Study", [r["label"] for r in case_rows], index=0)
selected_case = next(r for r in case_rows if r["label"] == selected_label)

st.markdown("### TheoryPanel (Static Context)")
st.info("1 EFU = 20 kg/nap | RACF = 526 kg CO2/ev/fo")
st.markdown(
    """
    - Georgescu-Roegen: entrópia és gazdasági folyamat
    - Giampietro/Mayumi: MuSIASEM, H1-H4 skálák
    - EFU: ember-normalizált fluxus metrika
    """
)

status_col1, status_col2, status_col3 = st.columns(3)
status_col1.metric("Total EFU", f"{selected_case['total_efu']:.3f}")
status_col2.metric("FLR", f"{selected_case['flr_percent']:.1f}%")
status_col3.metric("RACF delta", f"{selected_case['racf_delta_percent']:+.1f}%")

if selected_case["flr_percent"] > 20:
    st.error("SYSTEM STATUS: PARASITIC (FLR > 20%)")
else:
    st.success("SYSTEM STATUS: SUSTAINABLE")

st.markdown("### Sankey Diagram")
bridge_fig = build_bridge_sankey(selected_case)
if bridge_fig is not None:
    st.plotly_chart(bridge_fig, use_container_width=True)

# Project Selection
st.header("Projects")
projects = st.session_state.get('projects', [])
if projects:
    project_names = [p['name'] for p in projects]
    selected_project_name = st.selectbox("Select Project", project_names)
    selected_project = next(p for p in projects if p['name'] == selected_project_name)
    project_id = selected_project['id']
    
    if st.session_state.get('current_project') != project_id:
        st.session_state['current_project'] = project_id
        # Reload EFM parameters for new project
        params = get_efm_parameters(project_id)
        if params:
            st.session_state['efm'] = params.efm
            st.session_state['k600'] = params.k600
            st.session_state['k700'] = params.k700
            st.session_state['dt'] = params.dt
            st.session_state['eta_inst'] = params.eta_inst
            st.session_state['i_tech'] = params.i_tech
            st.session_state['a600'] = params.a600
            st.session_state['a700'] = params.a700
            st.session_state['efm_t'] = params.efm_t
            st.session_state['efm_c'] = params.efm_c
            st.session_state['efm_f'] = params.efm_f
            st.session_state['w_t'] = params.w_t
            st.session_state['w_c'] = params.w_c
            st.session_state['w_f'] = params.w_f
            st.session_state['phase_locked'] = params.phase_locked
else:
    st.write("No projects available.")

# Audit Phase
st.header("Audit Phase")
current_project = st.session_state.get('current_project', None)
if current_project:
    audits = get_project_audits(current_project)
    if audits:
        phases = [a.phase for a in audits]
        selected_phase = st.selectbox("Select Phase", phases)
        selected_audit = next(a for a in audits if a.phase == selected_phase)
        st.session_state['current_audit'] = selected_audit.id
        st.write(f"Phase: {selected_audit.phase}, Date: {selected_audit.date}")
    else:
        st.write("No audits for this project.")
else:
    st.write("Please select a project first.")

# Data Entry
st.header("Biophysical Inputs")
current_audit = st.session_state.get('current_audit', None)
if current_audit:
    audit_id = current_audit
    inputs = get_audit_inputs(audit_id)
    st.write("Current Inputs:")
    for inp in inputs:
        st.write(f"{inp.category}: {inp.quantity}")

    # Add new input
    with st.form("add_input"):
        category = st.selectbox("Category", ['Energia', 'Víz', 'Élelmiszer'], key='input_category')
        quantity = st.number_input("Quantity", min_value=0.0, key='input_quantity')
        submitted = st.form_submit_button("Add Input")
        if submitted:
            if add_input_to_db(audit_id, category, quantity):
                st.success("Input added successfully!")
                st.rerun()
            else:
                st.error("Failed to add input.")

    # Lock and Calculate
    phase_locked = st.session_state.get('phase_locked', False)
    if not phase_locked:
        if st.button("LOCK & CALCULATE"):
            # Fetch all inputs for this audit
            inputs = get_audit_inputs(audit_id)
            
            # Calculate results
            total_kwh = sum(convert_to_kwh(inp.category, inp.quantity) for inp in inputs)
            total_efu = total_kwh / EFU_E_BASE
            useful_efu = total_efu * 0.5  # Placeholder
            ume = calculate_ume(useful_efu, total_efu)
            
            # For MROI, compare with baseline if available
            audits = get_project_audits(current_project)
            baseline_audit = next((a for a in audits if a.phase == 'Baseline'), None)
            projection_audit = next((a for a in audits if a.phase == 'Projection'), None)
            
            if baseline_audit and projection_audit and audit_id == projection_audit.id:
                baseline_result = get_audit_results(baseline_audit.id)
                if baseline_result:
                    baseline_useful = baseline_result.useful_efu
                    delta_useful = useful_efu - baseline_useful
                    invested_efu_e = total_efu
                    mroi = calculate_mroi(delta_useful, invested_efu_e)
                else:
                    mroi = 0
            else:
                mroi = 0
            
            flr = 100 - ume
            
            # Save results to database
            save_audit_results(audit_id, ume, flr, mroi, total_efu, useful_efu)
            
            # Update EFM and save to database
            new_efm = update_efm(
                st.session_state.get('efm', 100),
                st.session_state.get('k700', 1.5),
                st.session_state.get('k600', 1.0),
                st.session_state.get('dt', 1.0)
            )
            st.session_state['efm'] = new_efm
            st.session_state['phase_locked'] = True
            
            # Save parameters to database
            save_efm_parameters(
                current_project,
                st.session_state['efm'],
                st.session_state['k600'],
                st.session_state['k700'],
                st.session_state['dt'],
                st.session_state['eta_inst'],
                st.session_state['i_tech'],
                st.session_state['a600'],
                st.session_state['a700'],
                st.session_state['efm_t'],
                st.session_state['efm_c'],
                st.session_state['efm_f'],
                st.session_state['w_t'],
                st.session_state['w_c'],
                st.session_state['w_f'],
                st.session_state['phase_locked']
            )
            
            st.success("Phase locked and results calculated!")
            st.rerun()
    else:
        st.info("Phase locked. Results calculated.")

# Dashboard
st.header("Dashboard")
current_audit = st.session_state.get('current_audit', None)
if current_audit:
    result = get_audit_results(current_audit)
    if result:
        eta_inst = result.ume / 100  # Assume η_inst = UME / 100
        efm_star = calculate_efm_star(
            st.session_state.get('efm_t', 0.5),
            st.session_state.get('efm_c', 0.5),
            st.session_state.get('efm_f', 0.5),
            st.session_state.get('w_t', 0.40),
            st.session_state.get('w_c', 0.35),
            st.session_state.get('w_f', 0.25)
        )
        eta_eff = calculate_eta_eff(eta_inst, efm_star)
        
        col1, col2 = st.columns(2)
        with col1:
            st.metric("UME", f"{result.ume:.2f}%")
            st.metric("FLR", f"{result.flr:.2f}%")
            st.metric("MROI", f"{result.mroi:.2f}")
        
        with col2:
            st.metric("EFM*", f"{efm_star:.3f}")
            st.metric("η_inst", f"{eta_inst:.2f}")
            st.metric("η_eff", f"{eta_eff:.2f}")
        
        st.write("---")
        
        # Status logic with L1 filter priority
        l1_filter = st.session_state.get('filters', {}).get('L1', False)
        
        if not l1_filter:
            # If L1 (Compliance) is false, always show PARASITIC (Non-Compliant)
            st.error("Status: 🔴 PARASITIC (Non-Compliant)")
            st.warning("⚠️ L1 Compliance szűrő INAKTÍV - rendszer nem megfelelő!")
        elif result.mroi < 1:
            st.error("Status: 🔴 PARASITIC (Low MROI)")
        else:
            st.success("Status: 🟢 REGENERATIVE")
        
        # Sankey Diagram: Energy/Water Flow
        st.subheader("📊 Energia/Víz → Hasznos EFU Áramlás")
        sankey_fig = create_sankey_diagram(current_audit, result)
        if sankey_fig:
            st.plotly_chart(sankey_fig, use_container_width=True)
        else:
            st.info("Adatok hiányoznak a Sankey diagramhoz.")
    else:
        st.info("No results calculated yet for this audit.")

# Metabolic Filters
st.header("Metabolic Filters")
filters = st.session_state.get('filters', {'L1': False, 'L2': False, 'L3': False})
st.session_state.filters['L1'] = st.checkbox("L1 (Compliance)", value=filters.get('L1', False))
st.session_state.filters['L2'] = st.checkbox("L2 (Debt)", value=filters.get('L2', False))
st.session_state.filters['L3'] = st.checkbox("L3 (Sovereignty)", value=filters.get('L3', False))

# EFM Dynamics
st.header("EFM* Dynamics (050.2 v1.4)")
col1, col2, col3, col4 = st.columns(4)
with col1:
    st.session_state.efm_t = st.slider("EFM_T (long-term stress)", 0.0, 1.0, st.session_state.get('efm_t', 0.5))
    st.session_state.w_t = st.slider("w_T", 0.0, 1.0, st.session_state.get('w_t', 0.40))
    st.session_state.k600 = st.slider("k600", 0.0, 1.0, st.session_state.get('k600', 0.4))
    st.session_state.a600 = st.slider("A600", 0.0, 1.0, st.session_state.get('a600', 0.5))
with col2:
    st.session_state.efm_c = st.slider("EFM_C (hormonal stability)", 0.0, 1.0, st.session_state.get('efm_c', 0.5))
    st.session_state.w_c = st.slider("w_C", 0.0, 1.0, st.session_state.get('w_c', 0.35))
    st.session_state.k700 = st.slider("k700", 0.0, 1.0, st.session_state.get('k700', 0.5))
    st.session_state.a700 = st.slider("A700", 0.0, 1.0, st.session_state.get('a700', 0.5))
with col3:
    st.session_state.efm_f = st.slider("EFM_F (acute stress)", 0.0, 1.0, st.session_state.get('efm_f', 0.5))
    st.session_state.w_f = st.slider("w_F", 0.0, 1.0, st.session_state.get('w_f', 0.25))
    st.session_state.i_tech = st.slider("I_tech", 0.0, 2.0, st.session_state.get('i_tech', 1.0))
    st.session_state.dt = st.slider("dt", 0.01, 0.5, st.session_state.get('dt', 1.0))
with col4:
    efm_star = calculate_efm_star(st.session_state.get('efm_t', 0.5), st.session_state.get('efm_c', 0.5), st.session_state.get('efm_f', 0.5), st.session_state.get('w_t', 0.40), st.session_state.get('w_c', 0.35), st.session_state.get('w_f', 0.25))
    st.write(f"EFM*: {efm_star:.3f}")
    st.write(f"η_inst: {st.session_state.get('eta_inst', 0.5):.3f}")
    eta_eff_current = calculate_eta_eff(st.session_state.get('eta_inst', 0.5), efm_star)
    st.write(f"η_eff: {eta_eff_current:.3f}")
    phi_val = phi_function(efm_star)
    st.write(f"Φ(EFM*): {phi_val:.3f}")
if st.button("Step Dynamics Forward"):
    st.session_state.eta_inst = update_eta_inst(st.session_state.get('eta_inst', 0.5), st.session_state.get('i_tech', 1.0), efm_star, st.session_state.get('dt', 1.0))
    # Update EFM* components based on dynamics (simplified, assume they drift)
    # For simplicity, update EFM* directly
    st.session_state.efm = update_efm_dynamics(efm_star, st.session_state.get('eta_inst', 0.5), st.session_state.get('a600', 0.5), st.session_state.get('a700', 0.5), st.session_state.get('dt', 1.0))
    # Then redistribute to components (placeholder)
    st.session_state.efm_t = min(1.0, max(0.0, st.session_state.get('efm_t', 0.5) + 0.01 * (st.session_state.get('efm', 100) - efm_star)))
    st.session_state.efm_c = min(1.0, max(0.0, st.session_state.get('efm_c', 0.5) + 0.01 * (st.session_state.get('efm', 100) - efm_star)))
    st.session_state.efm_f = min(1.0, max(0.0, st.session_state.get('efm_f', 0.5) + 0.01 * (st.session_state.get('efm', 100) - efm_star)))
    st.rerun()

# Save all parameters to database
current_project = st.session_state.get('current_project', None)
if current_project:
    save_efm_parameters(
        current_project,
        st.session_state.get('efm', 100.0),
        st.session_state.get('k600', 1.0),
        st.session_state.get('k700', 1.5),
        st.session_state.get('dt', 1.0),
        st.session_state.get('eta_inst', 0.5),
        st.session_state.get('i_tech', 1.0),
        st.session_state.get('a600', 0.5),
        st.session_state.get('a700', 0.5),
        st.session_state.get('efm_t', 0.5),
        st.session_state.get('efm_c', 0.5),
        st.session_state.get('efm_f', 0.5),
        st.session_state.get('w_t', 0.40),
        st.session_state.get('w_c', 0.35),
        st.session_state.get('w_f', 0.25),
        st.session_state.get('phase_locked', False)
    )

# Alerts
st.header("Alerts (CEWS)")
efm_star = calculate_efm_star(st.session_state.get('efm_t', 0.5), st.session_state.get('efm_c', 0.5), st.session_state.get('efm_f', 0.5), st.session_state.get('w_t', 0.40), st.session_state.get('w_c', 0.35), st.session_state.get('w_f', 0.25))
eta_eff_current = calculate_eta_eff(st.session_state.get('eta_inst', 0.5), efm_star)
cews_alerts = check_cews(efm_star, eta_eff_current, st.session_state.get('eta_inst', 0.5))
if efm_star < 0.75:
    cews_alerts.append("Vétó aktiválás: EFM* < 0.75")
if cews_alerts:
    for alert in cews_alerts:
        st.error(alert)
else:
    st.success("Nincs CEWS riasztás.")

# Legacy alerts
if st.session_state.get('alerts', []):
    for alert in st.session_state.get('alerts', []):
        st.warning(alert)

# Users
st.header("Users")
if st.session_state.get('users', []):
    for user in st.session_state.get('users', []):
        st.write(f"{user['name']}: {user['status']}")
else:
    st.write("No users.")
