---
Task ID: u1-u2
Agent: Main Coordinator
Task: Update types, store, and mock-data with new roles and features

Work Log:
- Added 'direktur' to UserRole type
- Added KaryawanSubRole type (backend_developer, frontend_developer, qa, technical_leader, etc.)
- Added KPIWeights interface and kpiWeights/kpiWeightsLocked/bonusCap to Project
- Added TicketLabel type and labels array to Ticket
- Added DoubleJobType ('developer'|'qa') to DoubleJob
- Added 'qa_overload' to HandoverTrigger
- Added subRole, reporterId, reporterName, isSelfAssigned, slaHours to Ticket
- Added Dr. Ahmad Fauzi (Direktur) and Kartika Sari (Senior QA) to mockUsers
- Added QA Double Job and qa_overload handover records
- Updated all mockProjects with kpiWeights and bonusCap
- Updated all mockTickets with labels, reporterId, reporterName
- Added direktur credentials to demoCredentials

Stage Summary:
- 4 roles: Direktur, HRD, Karyawan, Super Admin
- Karyawan sub-roles: Backend Dev, Frontend Dev, QA, Technical Leader, UI/UX, DevOps
- KPI weight locking at project level
- QA Double Job support
- Pull System fields on tickets

---
Task ID: u3
Agent: Subagent
Task: Update Login with Direktur role

Work Log:
- Added direktur to roleBadgeConfig with violet/purple badge
- Demo credentials now show 4 entries including Direktur

Stage Summary:
- Login supports 4 roles with proper badge colors

---
Task ID: u4
Agent: Subagent
Task: Update Dashboard with Direktur executive view

Work Log:
- Added DirekturDashboard with executive summary cards
- Project Health Overview with KPI weights and lock status
- KPI Performance Chart (grouped bar chart)
- Talent Skill Distribution
- Burnout Risk Summary
- Updated HRD view with KPI Weights Configuration section
- Updated Karyawan view with subRole badges

Stage Summary:
- Direktur sees high-level executive dashboard
- HRD sees KPI weight management
- Karyawan sees sub-role specific info

---
Task ID: u5
Agent: Subagent
Task: Update Projects with KPI weights, Pull System, ticket labels

Work Log:
- Added KPI Weight display in project cards and detail
- Added ticket labels with colored badges
- Added reporter display on tickets
- Added SLA indicator (SLA Terlampaui badge)
- Added Pull System hint in To Do column
- Added SubRoleBadge component
- Added ticket creation dialog with label checkboxes

Stage Summary:
- Projects show KPI weights per project
- Tickets show labels, reporter, SLA status
- Pull System hints displayed

---
Task ID: u6
Agent: Subagent
Task: Update KPI with weighted formula

Work Log:
- Added KPI Weighted Formula display
- Added Project-Level Weight Locking Dashboard
- Added weighted KPI calculation per project
- Added Psychological Safety explanation
- Added Project-Specific Context Examples
- Added Direktur view with high-level overview

Stage Summary:
- Full weighted KPI formula: (S_Q × W_Q) + (S_S × W_S) + (S_D × W_D) + P_Bonus
- Weight locking with immutable badge
- No Mid-Project Re-weighting rule

---
Task ID: u7-u9
Agent: Subagent
Task: Update Team, Double-Job, Exceptions modules

Work Log:
- Team: Added QA Double Job Scenario panel
- Team: Updated Technical Leader as TEMPORER attribute
- Team: Added Project History panel for HRD
- Team: Added Wewenang Pembuatan Tiket explanation
- Double-Job: Added DoubleJobType badge (Developer/QA)
- Double-Job: Added QA Overload Detection
- Exceptions: Added QA Overload Handover scenario
- Exceptions: Added Pull System Enforcement explanation

Stage Summary:
- QA Double Job fully supported
- Technical Leader clearly shown as temporer
- Pull System enforcement documented

---
Task ID: u10
Agent: Subagent
Task: Update Settings with KPI weight config and role mapping

Work Log:
- Added KPI Weight Configuration Dashboard
- Added Role & Authorization Mapping section
- Added Sub-Role Management section
- Updated User Management Table with subRole column
- Restructured into 5-tab layout

Stage Summary:
- Complete Pemetaan Otorisasi for all 5 roles
- Sub-roles clearly documented
- KPI weight editing for planning projects

---
Task ID: u11
Agent: Main Coordinator
Task: Final build and verification

Work Log:
- Lint passes clean
- Production build succeeds
- Browser verification: Login page renders with 4 demo credentials
- Direktur login successful → Executive Dashboard shows
- HRD login successful → Full navigation with 7 items
- KPI Weight Locking table visible with Immutable/Editable statuses
- "No Mid-Project Re-weighting" rule displayed

Stage Summary:
- All 10+ specifications implemented
- 4 roles working (Direktur, HRD, Karyawan, Super Admin)
- KPI Weight Locking with project-level immutability
- QA Double Job support
- Pull System hints
- Ticket labels and SLA tracking
