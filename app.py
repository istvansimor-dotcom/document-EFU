import streamlit as st
from database import Session, Project, Audit, BiophysicalInput, AuditResult, MetabolicFilter, Alert, User
from calculator import convert_to_efu, calculate_ume, calculate_mroi, calculate_flr, calculate_useful_efu
from datetime import date
import pandas as pd
from seed_data import seed_italian_case_study

# Initialize database session
session = Session()

# Page config
st.set_page_config(page_title="EFU System v0.2", layout="wide")

# Custom CSS for status indicator
st.markdown("""
<style>
.status-indicator {
    font-size: 24px;
    font-weight: bold;
    padding: 20px;
    border-radius: 10px;
    text-align: center;
    margin: 20px 0;
}
.parasitic {
    background-color: #ffcccc;
    color: #cc0000;
}
.regenerative {
    background-color: #ccffcc;
    color: #00cc00;
}
</style>
""", unsafe_allow_html=True)

# Load initial data
def load_projects():
    return session.query(Project).all()

def load_audits(project_id):
    return session.query(Audit).filter_by(project_id=project_id).all()

def load_inputs(audit_id):
    return session.query(BiophysicalInput).filter_by(audit_id=audit_id).all()

def load_result(audit_id):
    return session.query(AuditResult).filter_by(audit_id=audit_id).first()

def load_filters(audit_id):
    return session.query(MetabolicFilter).filter_by(audit_id=audit_id).first()

def load_alerts(audit_id):
    return session.query(Alert).filter_by(audit_id=audit_id).all()

# UI
st.title("EFU (Energy Flux Unit) System v0.2")

# Load Sample Data Button
if st.button("Load Italian Case Study Sample Data"):
    message = seed_italian_case_study()
    st.success(message)
    st.rerun()

# Sidebar for project selection
st.sidebar.header("Project Management")
projects = load_projects()
if projects:
    project_names = [p.name for p in projects]
    selected_project_name = st.sidebar.selectbox("Select Project", project_names)
    selected_project = next(p for p in projects if p.name == selected_project_name)
else:
    st.sidebar.write("No projects available.")
    selected_project = None

# Main content
if selected_project:
    st.header(f"Project: {selected_project.name}")
    st.write(f"Location: {selected_project.location}")
    st.write(f"Description: {selected_project.description}")

    # Audit selection
    audits = load_audits(selected_project.id)
    if audits:
        audit_phases = [a.phase for a in audits]
        selected_phase = st.selectbox("Select Audit Phase", audit_phases)
        selected_audit = next(a for a in audits if a.phase == selected_phase)
    else:
        st.write("No audits for this project.")
        selected_audit = None

    if selected_audit:
        st.subheader(f"Audit Phase: {selected_audit.phase} ({selected_audit.date})")

        # Biophysical Inputs
        st.subheader("Biophysical Inputs")
        inputs = load_inputs(selected_audit.id)
        if inputs:
            df_inputs = pd.DataFrame([(inp.category, inp.quantity) for inp in inputs], columns=['Category', 'Quantity'])
            st.dataframe(df_inputs)
        else:
            st.write("No inputs recorded.")

        # Add new input (only if not locked)
        result = load_result(selected_audit.id)
        if not result:  # Not calculated yet
            with st.form("add_input_form"):
                st.write("Add Biophysical Input")
                category = st.selectbox("Category", ['Energia', 'Víz', 'Élelmiszer'])
                quantity = st.number_input("Quantity", min_value=0.0)
                submitted = st.form_submit_button("Add Input")
                if submitted:
                    new_input = BiophysicalInput(
                        audit_id=selected_audit.id,
                        category=category,
                        quantity=quantity
                    )
                    session.add(new_input)
                    session.commit()
                    st.rerun()

        # Lock & Calculate / Transition
        if not result:
            if st.button("LOCK & CALCULATE"):
                # Calculate results
                inputs = load_inputs(selected_audit.id)
                total_efu = sum(convert_to_efu(inp.category, inp.quantity) for inp in inputs)
                useful_efu = calculate_useful_efu(inputs)  # Food is useful
                ume = calculate_ume(useful_efu, total_efu)
                flr = calculate_flr(ume)

                # For MROI, if projection exists, calculate delta
                baseline_audit = next((a for a in audits if a.phase == 'Baseline'), None)
                projection_audit = next((a for a in audits if a.phase == 'Projection'), None)
                if baseline_audit and projection_audit and selected_audit.id == projection_audit.id:
                    baseline_result = load_result(baseline_audit.id)
                    if baseline_result and hasattr(baseline_result, 'useful_efu'):
                        delta_useful = useful_efu - baseline_result.useful_efu
                        invested_efu_e = baseline_result.total_efu if hasattr(baseline_result, 'total_efu') else total_efu
                        mroi = calculate_mroi(delta_useful, invested_efu_e)
                    else:
                        mroi = 0
                else:
                    mroi = 0  # For baseline, MROI not applicable or 0

                new_result = AuditResult(
                    audit_id=selected_audit.id,
                    ume=ume,
                    flr=flr,
                    mroi=mroi,
                    useful_efu=useful_efu,
                    total_efu=total_efu
                )
                session.add(new_result)
                session.commit()
                st.rerun()
        else:
            st.write("Audit results calculated.")

        # Metabolic Filters
        st.subheader("Metabolic Filters")
        filters = load_filters(selected_audit.id)
        if filters:
            l1 = st.checkbox("L1 (Compliance)", value=filters.l1)
            l2 = st.checkbox("L2 (Debt)", value=filters.l2)
            l3 = st.checkbox("L3 (Sovereignty)", value=filters.l3)
            if st.button("Update Filters"):
                filters.l1 = l1
                filters.l2 = l2
                filters.l3 = l3
                session.commit()
                st.success("Filters updated.")
        else:
            # Create filters if not exist
            if st.button("Initialize Filters"):
                new_filters = MetabolicFilter(audit_id=selected_audit.id)
                session.add(new_filters)
                session.commit()
                st.rerun()

        # Alerts
        st.subheader("Alerts (CEWS)")
        alerts = load_alerts(selected_audit.id)
        if alerts:
            for alert in alerts:
                st.warning(alert.message)
        else:
            st.write("No alerts.")

    # Dashboard
    st.header("Dashboard")
    if selected_audit:
        result = load_result(selected_audit.id)
        if result:
            col1, col2, col3, col4, col5 = st.columns(5)
            with col1:
                st.metric("UME (%)", f"{result.ume:.2f}")
            with col2:
                st.metric("FLR (%)", f"{result.flr:.2f}")
            with col3:
                st.metric("MROI", f"{result.mroi:.2f}")
            with col4:
                st.metric("Total EFU", f"{result.total_efu:.2f}")
            with col5:
                st.metric("Useful EFU", f"{result.useful_efu:.2f}")

            # Status Indicator
            if result.mroi < 1:
                status_class = "parasitic"
                status_text = "STATUS: PARASITIC"
            else:
                status_class = "regenerative"
                status_text = "STATUS: REGENERATIVE"

            st.markdown(f'<div class="status-indicator {status_class}">{status_text}</div>', unsafe_allow_html=True)
        else:
            st.write("No results calculated yet.")

# Users section
st.sidebar.header("Users")
users = session.query(User).all()
if users:
    for user in users:
        st.sidebar.write(f"{user.name}: {user.status}")
else:
    st.sidebar.write("No users.")

# Close session on exit
# Note: In a real app, handle session properly