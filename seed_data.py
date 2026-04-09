from database import Session, Project, Audit, BiophysicalInput, AuditResult, MetabolicFilter, Alert, User
from calculator import convert_to_efu, calculate_ume, calculate_mroi, calculate_flr, calculate_useful_efu
from datetime import date

def seed_italian_case_study():
    session = Session()

    # Check if already seeded
    existing_project = session.query(Project).filter_by(name='Italian Agriculture Case Study').first()
    if existing_project:
        session.close()
        return "Data already seeded."

    # Create project
    project = Project(
        name='Italian Agriculture Case Study',
        location='Italy',
        description='Baseline and projection analysis for Italian agriculture energy efficiency.'
    )
    session.add(project)
    session.commit()

    # Create Baseline Audit
    baseline_audit = Audit(
        project_id=project.id,
        phase='Baseline',
        date=date(2023, 1, 1)
    )
    session.add(baseline_audit)
    session.commit()

    # Add Biophysical Inputs for Baseline
    # Specific values: 876k kWh energia, 100k m3 víz, 855M kcal élelmiszer
    inputs_baseline = [
        BiophysicalInput(audit_id=baseline_audit.id, category='Energia', quantity=876000),  # kWh
        BiophysicalInput(audit_id=baseline_audit.id, category='Víz', quantity=100000),  # m³
        BiophysicalInput(audit_id=baseline_audit.id, category='Élelmiszer', quantity=855000000)  # kcal
    ]
    session.add_all(inputs_baseline)
    session.commit()

    # Calculate Baseline Results
    total_efu_baseline = sum(convert_to_efu(inp.category, inp.quantity) for inp in inputs_baseline)
    useful_efu_baseline = calculate_useful_efu(inputs_baseline)  # Food is useful
    ume_baseline = calculate_ume(useful_efu_baseline, total_efu_baseline)
    flr_baseline = calculate_flr(ume_baseline)

    baseline_result = AuditResult(
        audit_id=baseline_audit.id,
        ume=ume_baseline,
        flr=flr_baseline,
        mroi=0.3,  # Given value
        useful_efu=useful_efu_baseline,
        total_efu=total_efu_baseline
    )
    session.add(baseline_result)

    # Metabolic Filters for Baseline
    filters_baseline = MetabolicFilter(
        audit_id=baseline_audit.id,
        l1=True,  # Compliance
        l2=False,  # Debt
        l3=True   # Sovereignty
    )
    session.add(filters_baseline)

    # Create Projection Audit
    projection_audit = Audit(
        project_id=project.id,
        phase='Projection',
        date=date(2024, 1, 1)
    )
    session.add(projection_audit)
    session.commit()

    # Add Biophysical Inputs for Projection (improved values for regenerative status)
    inputs_projection = [
        BiophysicalInput(audit_id=projection_audit.id, category='Energia', quantity=800000),  # reduced
        BiophysicalInput(audit_id=projection_audit.id, category='Víz', quantity=90000),  # reduced
        BiophysicalInput(audit_id=projection_audit.id, category='Élelmiszer', quantity=4458000000)  # kcal
    ]
    session.add_all(inputs_projection)
    session.commit()

    # Calculate Projection Results
    total_efu_projection = sum(convert_to_efu(inp.category, inp.quantity) for inp in inputs_projection)
    useful_efu_projection = total_efu_projection * 0.6  # assume 60% useful for improvement
    ume_projection = calculate_ume(useful_efu_projection, total_efu_projection)
    flr_projection = calculate_flr(ume_projection)
    delta_useful = useful_efu_projection - useful_efu_baseline
    invested_efu_e = total_efu_baseline  # invested is baseline total
    mroi_projection = calculate_mroi(delta_useful, invested_efu_e)

    projection_result = AuditResult(
        audit_id=projection_audit.id,
        ume=ume_projection,
        flr=flr_projection,
        mroi=mroi_projection,
        useful_efu=useful_efu_projection,
        total_efu=total_efu_projection
    )
    session.add(projection_result)

    # Metabolic Filters for Projection
    filters_projection = MetabolicFilter(
        audit_id=projection_audit.id,
        l1=True,
        l2=True,
        l3=True
    )
    session.add(filters_projection)

    # Add a sample user
    user = User(
        name='Lead Researcher',
        status='Lead Researcher'
    )
    session.add(user)

    session.commit()
    session.close()
    return "Italian Case Study data seeded successfully."

if __name__ == '__main__':
    print(seed_italian_case_study())