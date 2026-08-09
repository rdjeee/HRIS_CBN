# Task u7-u9: Update Three Modules with New Features

## Task ID: u7-u9
## Agent: full-stack-developer

## Work Summary
Updated team.tsx, double-job.tsx, and exceptions.tsx with QA& Double Job, DoubleJobType, QA Overload, and Pull System features.

## Changes Made

### team.tsx
- QADoubleJobPanel: QA capacity per project, WIP monitoring, idle QA list, Double Job QA button
- TeamLeadPanel: TEMPORER attribute, auto-authorization mechanism, subRole badge
- ProjectHistoryPanel: Done projects list with former team leads, auto-revocation notice
- TicketAuthorityPanel: TL creates features, Dev creates sub-tasks, Pull System note
- 9 tabs total (added QA Double Job, History, Wewenang)

### double-job.tsx
- DoubleJobTypeBadge: Developer (emerald) / QA (amber) badges
- Type selection in request form with QA description
- QA Overload Detection section
- selectedDJType state

### exceptions.tsx
- qa_overload trigger added to labels/colors
- QA Overload Handover scenario card
- Pull System Enforcement card
- qa_overload option in handover form

### Fixes
- Fixed KPIModule import (default vs named export) in module-renderer.tsx

## Status: Complete
