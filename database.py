from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, Date, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

Base = declarative_base()

class Project(Base):
    __tablename__ = 'projects'
    id = Column(Integer, primary_key=True)
    name = Column(String)
    location = Column(String)
    description = Column(String)
    audits = relationship("Audit", back_populates="project")

class Audit(Base):
    __tablename__ = 'audits'
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey('projects.id'))
    phase = Column(String)  # 'Baseline' or 'Projection'
    date = Column(Date)
    project = relationship("Project", back_populates="audits")
    inputs = relationship("BiophysicalInput", back_populates="audit")
    results = relationship("AuditResult", back_populates="audit")
    filters = relationship("MetabolicFilter", back_populates="audit")
    alerts = relationship("Alert", back_populates="audit")

class BiophysicalInput(Base):
    __tablename__ = 'biophysical_inputs'
    id = Column(Integer, primary_key=True)
    audit_id = Column(Integer, ForeignKey('audits.id'))
    category = Column(String)  # 'Energia', 'Víz', 'Élelmiszer'
    quantity = Column(Float)
    audit = relationship("Audit", back_populates="inputs")

class AuditResult(Base):
    __tablename__ = 'audit_results'
    id = Column(Integer, primary_key=True)
    audit_id = Column(Integer, ForeignKey('audits.id'))
    ume = Column(Float)
    flr = Column(Float)
    mroi = Column(Float)
    useful_efu = Column(Float)  # Added for calculations
    total_efu = Column(Float)   # Added for calculations
    audit = relationship("Audit", back_populates="results")

class MetabolicFilter(Base):
    __tablename__ = 'metabolic_filters'
    id = Column(Integer, primary_key=True)
    audit_id = Column(Integer, ForeignKey('audits.id'))
    l1 = Column(Boolean, default=False)  # Compliance
    l2 = Column(Boolean, default=False)  # Debt
    l3 = Column(Boolean, default=False)  # Sovereignty
    audit = relationship("Audit", back_populates="filters")

class Alert(Base):
    __tablename__ = 'alerts'
    id = Column(Integer, primary_key=True)
    audit_id = Column(Integer, ForeignKey('audits.id'))
    message = Column(String)
    audit = relationship("Audit", back_populates="alerts")

class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True)
    name = Column(String)
    status = Column(String)  # e.g., 'Lead Researcher'

class EFMParameters(Base):
    __tablename__ = 'efm_parameters'
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey('projects.id'))
    efm = Column(Float, default=100.0)
    k600 = Column(Float, default=1.0)
    k700 = Column(Float, default=1.5)
    dt = Column(Float, default=1.0)
    tau_efm = Column(Float, default=10.0)
    eta_inst = Column(Float, default=0.5)
    i_tech = Column(Float, default=1.0)
    a600 = Column(Float, default=0.5)
    a700 = Column(Float, default=0.5)
    efm_t = Column(Float, default=0.5)
    efm_c = Column(Float, default=0.5)
    efm_f = Column(Float, default=0.5)
    w_t = Column(Float, default=0.40)
    w_c = Column(Float, default=0.35)
    w_f = Column(Float, default=0.25)
    phase_locked = Column(Boolean, default=False)
    project = relationship("Project")

# Database setup
engine = create_engine('sqlite:///efu_system.db')
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)