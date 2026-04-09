# EFU System Prototype - Development Roadmap

## Phase 1: Database Schema & Core Engine
- [x] Database schema design (audits, projects, biophysical data, metabolic filters)
- [x] EFU conversion constants and mathematical engine
- [x] Audit cycle workflow tables (baseline, intervention, re-measurement)
- [x] Metabolic filter classification tables (L1, L2, L3 levels)

## Phase 2: Backend API (tRPC Procedures)
- [x] EFU Calculator procedure (convert kWh, m³, kg, kcal, hours to EFU)
- [x] UME calculation procedure (EFU_delivered / EFU_total × 100)
- [x] FLR (Leakage Rate) calculation (1 - UME)
- [x] MROI calculation procedure (ΔEFU_useful / EFU-E_invested)
- [x] Metabolic Filter (L1-L3) classification logic
- [x] Audit workflow procedures (create audit, record baseline, record intervention, calculate delta)
- [x] Data validation and error handling

## Phase 3: Frontend Dashboard & Forms
- [x] HMI Dashboard layout (real-time EFU, UME, FLR, MROI indicators)
- [ ] Data entry forms (energy, water, food, population, waste)
- [x] Audit workflow UI (baseline to intervention to re-measurement)
- [ ] Metabolic filter visualization (Regenerative vs Parasitic classification)
- [ ] Real-time metric updates and visualizations
- [x] Navigation and layout structure

## Phase 3.5: Gap Fixes (Completed)
- [x] Audit phase-transition procedures (startBaseline, startIntervention, startRemeasurement, completeAudit)
- [x] Wire audit workflow UI actions to tRPC mutations
- [x] Fix navigation issues (Home redirect using useEffect)
- [ ] Harden backend error handling (typed TRPC errors, remove unsafe assertions)
- [ ] Add dedicated metabolic filter assessment endpoints (L1-L2-L3)
- [ ] Complete CEWS implementation with correct thresholds and notifications
- [x] Data entry forms for biophysical measurements

## Phase 4: Advanced Features
- [ ] CEWS alert system (UME < 50%, MROI < 1 thresholds)
- [ ] AI-powered recommendations for MROI improvement
- [ ] Google Maps integration for geographic visualization
- [ ] Leakage hotspot mapping
- [ ] Regenerative zone highlighting
- [ ] PDF/Markdown report generation
- [ ] Email/in-app notification system
- [ ] Natural language queries for audit data
- [ ] Anomaly detection module

## Phase 5: Testing & Validation
- [ ] Unit tests for EFU calculations
- [ ] Integration tests for audit workflows
- [ ] Vitest coverage for all procedures
- [ ] Prototype demonstration and validation
- [ ] Performance testing with sample data

## Completed Features
- [x] Project initialization with web-db-user scaffold
- [x] OAuth authentication setup
- [x] Database schema with 7 tables (projects, audits, biophysical_data, audit_results, metabolic_filters, cews_alerts, users)
- [x] EFU mathematical engine (conversion factors, UME, FLR, MROI calculations)
- [x] Metabolic filter assessment (L1, L2, L3 levels)
- [x] CEWS alert system with thresholds
- [x] Backend tRPC procedures for all core operations
- [x] Landing page with feature overview
- [x] Dashboard with project management
- [x] Project detail page with audit cycles and metrics display
