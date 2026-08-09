import type {
  User, AttendanceRecord, Project, Sprint, Ticket, KPIRecord,
  DoubleJob, HandoverRecord, GeofenceConfig, BurnoutAlert, IdleRecord,
  KPIWeights
} from './types';
import { ATTENDANCE_KPI_DELTA } from './types';

// ============================================================
// MOCK DATA v2 - PT Cyber Blitz Nusantara HRIS
// ============================================================

// Default KPI Weights (can be overridden per project)
export const defaultKPIWeights: KPIWeights = { quality: 0.4, speed: 0.35, discipline: 0.25 };

// Idle/No-Project KPI Weights — Discipline-only formula
// When employee has no project, only Discipline (attendance) counts
export const idleKPIWeights: KPIWeights = { quality: 0, speed: 0, discipline: 1.0 };

export const mockUsers: User[] = [
  {
    id: 'u0', name: 'Dr. Ahmad Fauzi', email: 'ahmad@cyberblitz.co.id',
    role: 'direktur', position: 'Direktur Utama', department: 'Executive',
    skills: ['Strategi', 'Manajemen Eksekutif', 'KPI Oversight'], avatar: 'AF'
  },
  {
    id: 'u1', name: 'Rina Hartono', email: 'rina@cyberblitz.co.id',
    role: 'hrd', position: 'HRD Manager', department: 'Human Resources',
    skills: ['Manajemen SDM', 'Rekrutmen', 'KPI'], avatar: 'RH'
  },
  {
    id: 'u2', name: 'Andi Pratama', email: 'andi@cyberblitz.co.id',
    role: 'karyawan', subRole: 'technical_leader', position: 'Technical Leader', department: 'Engineering',
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Team Leadership'], isTeamLead: true, leadProjectId: 'p1', avatar: 'AP'
  },
  {
    id: 'u3', name: 'Siti Nurhaliza', email: 'siti@cyberblitz.co.id',
    role: 'karyawan', subRole: 'backend_developer', position: 'Backend Developer', department: 'Engineering',
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'], avatar: 'SN'
  },
  {
    id: 'u4', name: 'Budi Santoso', email: 'budi@cyberblitz.co.id',
    role: 'karyawan', subRole: 'qa', position: 'QA Engineer', department: 'Quality Assurance',
    skills: ['Selenium', 'Katalon', 'Jest', 'Cypress'], avatar: 'BS'
  },
  {
    id: 'u5', name: 'Dewi Lestari', email: 'dewi@cyberblitz.co.id',
    role: 'karyawan', subRole: 'technical_leader', position: 'Technical Leader', department: 'Engineering',
    skills: ['React', 'Node.js', 'MongoDB', 'GraphQL', 'Team Leadership'], isTeamLead: true, leadProjectId: 'p2', avatar: 'DL'
  },
  {
    id: 'u6', name: 'Fajar Rahman', email: 'fajar@cyberblitz.co.id',
    role: 'karyawan', subRole: 'frontend_developer', position: 'Frontend Developer', department: 'Engineering',
    skills: ['Vue.js', 'Nuxt', 'CSS', 'Animation'], avatar: 'FR'
  },
  {
    id: 'u7', name: 'Gita Purnama', email: 'gita@cyberblitz.co.id',
    role: 'karyawan', subRole: 'ui_ux_designer', position: 'UI/UX Designer', department: 'Design',
    skills: ['Figma', 'Adobe XD', 'Prototyping', 'Research'], avatar: 'GP'
  },
  {
    id: 'u8', name: 'Hendra Wijaya', email: 'hendra@cyberblitz.co.id',
    role: 'karyawan', subRole: 'devops', position: 'DevOps Engineer', department: 'Infrastructure',
    skills: ['AWS', 'Kubernetes', 'CI/CD', 'Terraform'], avatar: 'HW'
  },
  {
    id: 'u9', name: 'Irfan Hakim', email: 'irfan@cyberblitz.co.id',
    role: 'karyawan', subRole: 'backend_developer', position: 'Backend Developer', department: 'Engineering',
    skills: ['Go', 'gRPC', 'Redis', 'Microservices'], avatar: 'IH'
  },
  {
    id: 'u11', name: 'Kartika Sari', email: 'kartika@cyberblitz.co.id',
    role: 'karyawan', subRole: 'qa', position: 'Senior QA Engineer', department: 'Quality Assurance',
    skills: ['Selenium', 'Cypress', 'API Testing', 'Performance Testing'], avatar: 'KS'
  },
  {
    id: 'u10', name: 'Super Admin', email: 'admin@cyberblitz.co.id',
    role: 'super_admin', position: 'System Administrator', department: 'IT',
    skills: ['System Config', 'GPS Management', 'Security'], avatar: 'SA'
  },
];

export const mockAttendance: AttendanceRecord[] = [
  { id: 'a1', userId: 'u2', date: '2025-01-13', checkIn: '07:45', category: 'excellent', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true },
  { id: 'a2', userId: 'u3', date: '2025-01-13', checkIn: '08:15', category: 'normal', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true },
  { id: 'a3', userId: 'u4', date: '2025-01-13', checkIn: '08:42', category: 'bad', workMode: 'wfa', latitude: -6.9175, longitude: 107.6191, lateReason: 'Macet parah di jalan Tol' },
  { id: 'a4', userId: 'u5', date: '2025-01-13', checkIn: '09:15', category: 'danger', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true, lateReason: 'Kendaraan mogok di jalan' },
  { id: 'a5', userId: 'u6', date: '2025-01-13', checkIn: '07:30', category: 'excellent', workMode: 'wfa', latitude: -6.3, longitude: 106.9 },
  { id: 'a6', userId: 'u7', date: '2025-01-13', checkIn: '08:00', category: 'normal', workMode: 'sppd', latitude: -7.2575, longitude: 112.7521, sppdEta: 45, sppdOrigin: 'Surabaya' },
  { id: 'a7', userId: 'u8', date: '2025-01-13', checkIn: '07:55', category: 'excellent', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true },
  { id: 'a8', userId: 'u9', date: '2025-01-13', checkIn: '08:28', category: 'normal', workMode: 'wfa', latitude: -6.15, longitude: 106.95 },
  { id: 'a9', userId: 'u2', date: '2025-01-12', checkIn: '07:50', category: 'excellent', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true },
  { id: 'a10', userId: 'u3', date: '2025-01-12', checkIn: '08:35', category: 'bad', workMode: 'wfo', latitude: -6.2088, longitude: 106.8456, isWithinGeofence: true, lateReason: 'Alarm tidak berbunyi' },
];

export const mockProjects: Project[] = [
  {
    id: 'p1', name: 'E-Commerce Platform v2', description: 'Redesign dan pengembangan platform e-commerce baru dengan fitur AI recommendation',
    methodology: 'scrum', status: 'active', teamLeadId: 'u2', teamLeadName: 'Andi Pratama',
    memberIds: ['u2', 'u3', 'u4', 'u6', 'u11'], deadline: '2025-03-31',
    createdAt: '2025-01-06', sprintCount: 6, currentSprint: 2, sprintDuration: 14,
    kpiWeights: { quality: 0.5, speed: 0.3, discipline: 0.2 }, kpiWeightsLocked: true, bonusCap: 15
  },
  {
    id: 'p2', name: 'Internal HRIS System', description: 'Sistem informasi sumber daya manusia terintegrasi perusahaan',
    methodology: 'scrum', status: 'active', teamLeadId: 'u5', teamLeadName: 'Dewi Lestari',
    memberIds: ['u5', 'u8', 'u9', 'u4'], deadline: '2025-06-30',
    createdAt: '2025-01-02', sprintCount: 10, currentSprint: 3, sprintDuration: 14,
    kpiWeights: { quality: 0.4, speed: 0.35, discipline: 0.25 }, kpiWeightsLocked: true, bonusCap: 12
  },
  {
    id: 'p3', name: 'Bug Fix Sprint - Mobile App', description: 'Perbaikan bug kritis pada aplikasi mobile',
    methodology: 'kanban', status: 'active', teamLeadId: 'u2', teamLeadName: 'Andi Pratama',
    memberIds: ['u2', 'u6', 'u4', 'u11'], deadline: '2025-01-31',
    createdAt: '2025-01-10', wipLimit: 3,
    kpiWeights: { quality: 0.6, speed: 0.25, discipline: 0.15 }, kpiWeightsLocked: true, bonusCap: 10
  },
  {
    id: 'p4', name: 'API Gateway Migration', description: 'Migrasi gateway API ke arsitektur microservices',
    methodology: 'kanban', status: 'active', teamLeadId: 'u5', teamLeadName: 'Dewi Lestari',
    memberIds: ['u5', 'u9', 'u8'], deadline: '2025-02-15',
    createdAt: '2025-01-08', wipLimit: 2,
    kpiWeights: { quality: 0.35, speed: 0.4, discipline: 0.25 }, kpiWeightsLocked: true, bonusCap: 10
  },
  {
    id: 'p5', name: 'Design System v3', description: 'Pembaruan komponen design system perusahaan',
    methodology: 'scrum', status: 'done', teamLeadId: 'u2', teamLeadName: 'Andi Pratama',
    memberIds: ['u2', 'u7', 'u6'], deadline: '2025-01-10',
    createdAt: '2024-12-01', sprintCount: 3, currentSprint: 3, sprintDuration: 14,
    kpiWeights: { quality: 0.45, speed: 0.3, discipline: 0.25 }, kpiWeightsLocked: true, bonusCap: 8
  },
  {
    id: 'p6', name: 'Landing Page Q1 Campaign', description: 'Landing page cepat untuk kampanye kuartal 1 - prototype',
    methodology: 'kanban', status: 'planning', teamLeadId: 'u5', teamLeadName: 'Dewi Lestari',
    memberIds: ['u5', 'u6', 'u7'], deadline: '2025-02-05',
    createdAt: '2025-01-25',
    kpiWeights: { quality: 0.2, speed: 0.6, discipline: 0.2 }, kpiWeightsLocked: false, bonusCap: 5
  },
];

export const mockSprints: Sprint[] = [
  { id: 's1', projectId: 'p1', number: 1, startDate: '2025-01-06', endDate: '2025-01-19', status: 'done', carryoverCount: 1 },
  { id: 's2', projectId: 'p1', number: 2, startDate: '2025-01-20', endDate: '2025-02-02', status: 'active', carryoverCount: 0 },
  { id: 's3', projectId: 'p2', number: 1, startDate: '2025-01-02', endDate: '2025-01-15', status: 'done', carryoverCount: 2 },
  { id: 's4', projectId: 'p2', number: 2, startDate: '2025-01-16', endDate: '2025-01-29', status: 'active', carryoverCount: 0 },
  { id: 's5', projectId: 'p2', number: 3, startDate: '2025-01-30', endDate: '2025-02-12', status: 'planning', carryoverCount: 0 },
];

export const mockTickets: Ticket[] = [
  // Project p1 - Sprint 2 (Scrum) - Team Lead created main features
  { id: 't1', projectId: 'p1', sprintId: 's2', title: 'Implement product catalog API', description: 'CRUD endpoints for product catalog', status: 'done', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: 'u3', assigneeName: 'Siti Nurhaliza', reporterId: 'u2', reporterName: 'Andi Pratama', cycleTimeStart: '2025-01-20T09:00', cycleTimeEnd: '2025-01-22T17:00', cycleTimeHours: 56, qaResult: 'approved', testPassRate: 98, slaHours: 80, createdAt: '2025-01-20', updatedAt: '2025-01-22' },
  // Developer-created sub-task
  { id: 't1a', projectId: 'p1', sprintId: 's2', title: 'Setup product DB migration', description: 'Sub-task: Database schema migration for products', status: 'done', priority: 'medium', type: 'feature', labels: ['backend'], assigneeId: 'u3', assigneeName: 'Siti Nurhaliza', reporterId: 'u3', reporterName: 'Siti Nurhaliza', isSelfAssigned: true, cycleTimeStart: '2025-01-20T09:00', cycleTimeEnd: '2025-01-20T17:00', cycleTimeHours: 8, qaResult: 'approved', testPassRate: 100, createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  { id: 't2', projectId: 'p1', sprintId: 's2', title: 'Design product detail page', description: 'UI/UX for product detail view', status: 'done', priority: 'medium', type: 'feature', labels: ['frontend', 'ui_ux'], assigneeId: 'u6', assigneeName: 'Fajar Rahman', reporterId: 'u2', reporterName: 'Andi Pratama', cycleTimeStart: '2025-01-20T10:00', cycleTimeEnd: '2025-01-23T15:00', cycleTimeHours: 77, qaResult: 'approved', testPassRate: 100, slaHours: 96, createdAt: '2025-01-20', updatedAt: '2025-01-23' },
  { id: 't3', projectId: 'p1', sprintId: 's2', title: 'Implement shopping cart logic', description: 'Add, remove, update cart items', status: 'in_progress', priority: 'high', type: 'feature', labels: ['frontend', 'backend'], assigneeId: 'u2', assigneeName: 'Andi Pratama', reporterId: 'u2', reporterName: 'Andi Pratama', cycleTimeStart: '2025-01-21T09:00', slaHours: 72, createdAt: '2025-01-20', updatedAt: '2025-01-21' },
  { id: 't4', projectId: 'p1', sprintId: 's2', title: 'Setup payment gateway integration', description: 'Midtrans payment integration', status: 'todo', priority: 'critical', type: 'feature', labels: ['backend'], assigneeId: '', assigneeName: '', reporterId: 'u2', reporterName: 'Andi Pratama', slaHours: 120, createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  { id: 't5', projectId: 'p1', sprintId: 's2', title: 'Fix responsive layout on checkout', description: 'Mobile view broken on checkout page', status: 'ready_for_qa', priority: 'medium', type: 'bug', labels: ['frontend'], assigneeId: 'u6', assigneeName: 'Fajar Rahman', reporterId: 'u6', reporterName: 'Fajar Rahman', stagingUrl: 'https://staging.ecom.cyberblitz.co.id/checkout', cycleTimeStart: '2025-01-23T09:00', cycleTimeHours: 24, qaResult: 'pending', createdAt: '2025-01-23', updatedAt: '2025-01-24' },
  { id: 't6', projectId: 'p1', sprintId: 's1', title: 'User auth module', description: 'Login, register, forgot password', status: 'done', priority: 'critical', type: 'feature', labels: ['frontend', 'backend'], assigneeId: 'u2', assigneeName: 'Andi Pratama', reporterId: 'u2', reporterName: 'Andi Pratama', isCarryover: true, cycleTimeStart: '2025-01-06T09:00', cycleTimeEnd: '2025-01-18T17:00', cycleTimeHours: 200, qaResult: 'approved', testPassRate: 95, createdAt: '2025-01-06', updatedAt: '2025-01-18' },
  { id: 't7', projectId: 'p1', sprintId: 's2', title: '[CR] Add wishlist feature', description: 'Change Request: End user meminta fitur wishlist', status: 'todo', priority: 'medium', type: 'change_request', labels: ['frontend'], assigneeId: '', assigneeName: '', reporterId: 'u2', reporterName: 'Andi Pratama', isChangeRequest: true, createdAt: '2025-01-24', updatedAt: '2025-01-24' },
  // Project p2 - Sprint 2
  { id: 't8', projectId: 'p2', sprintId: 's4', title: 'Employee database schema', description: 'Design Prisma schema for HRIS', status: 'done', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: 'u9', assigneeName: 'Irfan Hakim', reporterId: 'u5', reporterName: 'Dewi Lestari', cycleTimeStart: '2025-01-16T09:00', cycleTimeEnd: '2025-01-17T17:00', cycleTimeHours: 32, qaResult: 'approved', testPassRate: 100, createdAt: '2025-01-16', updatedAt: '2025-01-17' },
  { id: 't9', projectId: 'p2', sprintId: 's4', title: 'Attendance API endpoints', description: 'CRUD + geofencing validation', status: 'in_progress', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: 'u5', assigneeName: 'Dewi Lestari', reporterId: 'u5', reporterName: 'Dewi Lestari', cycleTimeStart: '2025-01-18T09:00', createdAt: '2025-01-16', updatedAt: '2025-01-18' },
  { id: 't10', projectId: 'p2', sprintId: 's4', title: 'KPI calculation engine', description: 'Auto-calculate KPI from test results', status: 'todo', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: '', assigneeName: '', reporterId: 'u5', reporterName: 'Dewi Lestari', createdAt: '2025-01-16', updatedAt: '2025-01-16' },
  // Project p3 (Kanban)
  { id: 't11', projectId: 'p3', title: 'Fix login crash on Android 14', description: 'App crashes when tapping login on Android 14', status: 'in_progress', priority: 'critical', type: 'bug', labels: ['frontend'], assigneeId: 'u2', assigneeName: 'Andi Pratama', reporterId: 'u2', reporterName: 'Andi Pratama', cycleTimeStart: '2025-01-22T09:00', createdAt: '2025-01-22', updatedAt: '2025-01-22' },
  { id: 't12', projectId: 'p3', title: 'Fix image upload timeout', description: 'Upload times out on slow connections', status: 'ready_for_qa', priority: 'high', type: 'bug', labels: ['frontend', 'backend'], assigneeId: 'u6', assigneeName: 'Fajar Rahman', reporterId: 'u6', reporterName: 'Fajar Rahman', stagingUrl: 'https://staging.mobile.cyberblitz.co.id', cycleTimeStart: '2025-01-21T14:00', cycleTimeHours: 19, qaResult: 'pending', createdAt: '2025-01-21', updatedAt: '2025-01-22' },
  { id: 't13', projectId: 'p3', title: 'Fix dark mode contrast issues', description: 'Text unreadable in dark mode', status: 'todo', priority: 'medium', type: 'bug', labels: ['frontend', 'ui_ux'], assigneeId: '', assigneeName: '', reporterId: 'u6', reporterName: 'Fajar Rahman', createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  // Project p4 (Kanban)
  { id: 't14', projectId: 'p4', title: 'Migrate auth service to gRPC', description: 'Convert REST auth to gRPC', status: 'in_progress', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: 'u9', assigneeName: 'Irfan Hakim', reporterId: 'u5', reporterName: 'Dewi Lestari', cycleTimeStart: '2025-01-20T09:00', createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  { id: 't15', projectId: 'p4', title: 'Setup Kong API Gateway', description: 'Configure Kong as main gateway', status: 'todo', priority: 'high', type: 'feature', labels: ['backend'], assigneeId: '', assigneeName: '', reporterId: 'u5', reporterName: 'Dewi Lestari', createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  // Technical Debt
  { id: 't16', projectId: 'p1', title: 'Refactor auth module tests', description: 'Technical Debt: Improve test coverage for auth', status: 'todo', priority: 'low', type: 'technical_debt', labels: ['technical_debt', 'backend'], assigneeId: '', assigneeName: '', reporterId: 'u2', reporterName: 'Andi Pratama', createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  { id: 't17', projectId: 'p2', title: 'Document API contracts', description: 'Technical Debt: Write OpenAPI specs', status: 'todo', priority: 'low', type: 'technical_debt', labels: ['technical_debt', 'backend'], assigneeId: '', assigneeName: '', reporterId: 'u5', reporterName: 'Dewi Lestari', createdAt: '2025-01-16', updatedAt: '2025-01-16' },
];

// Compute aggregate attendance delta from mock attendance records
function computeMockAttendanceDelta(userId: string): number {
  return mockAttendance
    .filter((a) => a.userId === userId)
    .reduce((sum, r) => sum + ATTENDANCE_KPI_DELTA[r.category], 0);
}

export const mockKPI: KPIRecord[] = [
  // u2: 2 excellent (+5 each) = +10 delta
  { id: 'k1', userId: 'u2', period: '2025-Q1', qualityScore: 92, deliveryScore: 88, collaborationScore: 85, attendanceScore: 95, attendanceDelta: 10, doubleJobBonus: 5, totalScore: 91, completionRate: 88, burnoutIndex: 35, carryoverCount: 1, bugCount: 2, weightedQuality: 46, weightedSpeed: 30.8, weightedDiscipline: 10 },
  // u3: 1 normal (0) + 1 bad (-10) = -10 delta
  { id: 'k2', userId: 'u3', period: '2025-Q1', qualityScore: 95, deliveryScore: 90, collaborationScore: 80, attendanceScore: 85, attendanceDelta: -10, doubleJobBonus: 0, totalScore: 87.5, completionRate: 90, burnoutIndex: 25, carryoverCount: 0, bugCount: 1, weightedQuality: 38, weightedSpeed: 31.5, weightedDiscipline: -10 },
  // u4: 1 bad (-10) = -10 delta
  { id: 'k3', userId: 'u4', period: '2025-Q1', qualityScore: 98, deliveryScore: 92, collaborationScore: 90, attendanceScore: 70, attendanceDelta: -10, doubleJobBonus: 0, totalScore: 87.5, completionRate: 92, burnoutIndex: 20, carryoverCount: 0, bugCount: 0, weightedQuality: 39.2, weightedSpeed: 32.2, weightedDiscipline: -10 },
  // u5: 1 danger (-20) = -20 delta
  { id: 'k4', userId: 'u5', period: '2025-Q1', qualityScore: 88, deliveryScore: 85, collaborationScore: 92, attendanceScore: 80, attendanceDelta: -20, doubleJobBonus: 8, totalScore: 88.25, completionRate: 85, burnoutIndex: 55, carryoverCount: 2, bugCount: 3, weightedQuality: 35.2, weightedSpeed: 29.75, weightedDiscipline: -20 },
  // u6: 1 excellent (+5) = +5 delta
  { id: 'k5', userId: 'u6', period: '2025-Q1', qualityScore: 82, deliveryScore: 78, collaborationScore: 88, attendanceScore: 90, attendanceDelta: 5, doubleJobBonus: 3, totalScore: 82.75, completionRate: 78, burnoutIndex: 15, carryoverCount: 0, bugCount: 4, weightedQuality: 32.8, weightedSpeed: 27.3, weightedDiscipline: 5 },
  // u8: 1 excellent (+5) = +5 delta
  { id: 'k6', userId: 'u8', period: '2025-Q1', qualityScore: 90, deliveryScore: 86, collaborationScore: 75, attendanceScore: 95, attendanceDelta: 5, doubleJobBonus: 0, totalScore: 86.5, completionRate: 86, burnoutIndex: 30, carryoverCount: 0, bugCount: 1, weightedQuality: 36, weightedSpeed: 30.1, weightedDiscipline: 5 },
  // u9: 1 normal (0) = 0 delta
  { id: 'k7', userId: 'u9', period: '2025-Q1', qualityScore: 94, deliveryScore: 91, collaborationScore: 82, attendanceScore: 88, attendanceDelta: 0, doubleJobBonus: 0, totalScore: 88.75, completionRate: 91, burnoutIndex: 28, carryoverCount: 0, bugCount: 1, weightedQuality: 37.6, weightedSpeed: 31.85, weightedDiscipline: 0 },
  // u11: no attendance records = 0 delta
  { id: 'k8', userId: 'u11', period: '2025-Q1', qualityScore: 96, deliveryScore: 94, collaborationScore: 88, attendanceScore: 92, attendanceDelta: 0, doubleJobBonus: 0, totalScore: 92.5, completionRate: 94, burnoutIndex: 18, carryoverCount: 0, bugCount: 0, weightedQuality: 38.4, weightedSpeed: 32.9, weightedDiscipline: 0 },
];

export const mockDoubleJobs: DoubleJob[] = [
  { id: 'dj1', employeeId: 'u2', employeeName: 'Andi Pratama', sourceProjectId: 'p1', sourceProjectName: 'E-Commerce Platform v2', targetProjectId: 'p3', targetProjectName: 'Bug Fix Sprint - Mobile App', status: 'active', type: 'developer', approvedById: 'u2', approvedByName: 'Andi Pratama', kpiBonusPoints: 5, createdAt: '2025-01-22' },
  { id: 'dj2', employeeId: 'u6', employeeName: 'Fajar Rahman', sourceProjectId: 'p1', sourceProjectName: 'E-Commerce Platform v2', targetProjectId: 'p3', targetProjectName: 'Bug Fix Sprint - Mobile App', status: 'active', type: 'developer', approvedById: 'u2', approvedByName: 'Andi Pratama', kpiBonusPoints: 5, createdAt: '2025-01-21' },
  { id: 'dj3', employeeId: 'u9', employeeName: 'Irfan Hakim', sourceProjectId: 'p2', sourceProjectName: 'Internal HRIS System', targetProjectId: 'p4', targetProjectName: 'API Gateway Migration', status: 'requested', type: 'developer', kpiBonusPoints: 8, createdAt: '2025-01-24' },
  { id: 'dj4', employeeId: 'u11', employeeName: 'Kartika Sari', sourceProjectId: 'p2', sourceProjectName: 'Internal HRIS System', targetProjectId: 'p1', targetProjectName: 'E-Commerce Platform v2', status: 'active', type: 'qa', approvedById: 'u1', approvedByName: 'Rina Hartono', kpiBonusPoints: 6, createdAt: '2025-01-23' },
];

export const mockHandovers: HandoverRecord[] = [
  { id: 'h1', ticketId: 't6', ticketTitle: 'User auth module', fromUserId: 'u3', fromUserName: 'Siti Nurhaliza', toUserId: 'u2', toUserName: 'Andi Pratama', type: 'co_assignee', trigger: 'illness', projectId: 'p1', approvedById: 'u2', createdAt: '2025-01-15' },
  { id: 'h2', ticketId: 't11', ticketTitle: 'Fix login crash on Android 14', fromUserId: 'u2', fromUserName: 'Andi Pratama', toUserId: 'u6', toUserName: 'Fajar Rahman', type: 'double_job', trigger: 'blocker', projectId: 'p3', createdAt: '2025-01-23' },
  { id: 'h3', ticketId: 't5', ticketTitle: 'Fix responsive layout on checkout', fromUserId: 'u4', fromUserName: 'Budi Santoso', toUserId: 'u11', toUserName: 'Kartika Sari', type: 'double_job', trigger: 'qa_overload', projectId: 'p1', approvedById: 'u1', createdAt: '2025-01-24' },
];

export const mockIdleRecords: IdleRecord[] = [
  { userId: 'u7', status: 'idle', currentProjectIds: [], availableSince: '2025-01-22T09:00' },
  { userId: 'u8', status: 'busy', currentProjectIds: ['p2', 'p4'] },
  { userId: 'u2', status: 'double_job', currentProjectIds: ['p1', 'p3'] },
];

export const mockGeofences: GeofenceConfig[] = [
  { id: 'g1', name: 'PT Cyber Blitz Nusantara - HQ', latitude: -6.2088, longitude: 106.8456, radiusMeters: 200, isActive: true },
  { id: 'g2', name: 'PT Cyber Blitz - Cabang BSD', latitude: -6.3002, longitude: 106.6521, radiusMeters: 150, isActive: true },
];

export const mockBurnoutAlerts: BurnoutAlert[] = [
  { userId: 'u5', userName: 'Dewi Lestari', overtimeRatio: 1.4, doubleJobCount: 2, riskLevel: 'high', recommendedAction: 'Wajib cuti 2 hari dalam Sprint berikutnya' },
  { userId: 'u2', userName: 'Andi Pratama', overtimeRatio: 1.2, doubleJobCount: 1, riskLevel: 'medium', recommendedAction: 'Pantau beban kerja, kurangi Double Job jika memungkinkan' },
  { userId: 'u4', userName: 'Budi Santoso', overtimeRatio: 0.8, doubleJobCount: 0, riskLevel: 'low', recommendedAction: 'Kondisi normal' },
];

export const demoCredentials = [
  { email: 'ahmad@cyberblitz.co.id', password: 'direktur123', role: 'direktur' as const, name: 'Dr. Ahmad Fauzi' },
  { email: 'rina@cyberblitz.co.id', password: 'hrd123', role: 'hrd' as const, name: 'Rina Hartono' },
  { email: 'andi@cyberblitz.co.id', password: 'karyawan123', role: 'karyawan' as const, name: 'Andi Pratama' },
  { email: 'admin@cyberblitz.co.id', password: 'admin123', role: 'super_admin' as const, name: 'Super Admin' },
];
