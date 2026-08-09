// ============================================================
// HRIS PT Cyber Blitz Nusantara - Type Definitions v2
// ============================================================

// --- Role & Auth ---
export type UserRole = 'direktur' | 'hrd' | 'karyawan' | 'super_admin';
export type KaryawanSubRole = 'backend_developer' | 'frontend_developer' | 'qa' | 'technical_leader' | 'ui_ux_designer' | 'devops';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  subRole?: KaryawanSubRole;
  avatar?: string;
  position?: string;
  department?: string;
  skills?: string[];
  isTeamLead?: boolean;
  leadProjectId?: string;
}

// --- Attendance ---
export type AttendanceCategory = 'excellent' | 'normal' | 'bad' | 'danger';
export type WorkMode = 'wfo' | 'wfa' | 'sppd';

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  category: AttendanceCategory;
  workMode: WorkMode;
  latitude?: number;
  longitude?: number;
  isWithinGeofence?: boolean;
  lateReason?: string;
  sppdEta?: number;
  sppdOrigin?: string;
}

// --- Projects ---
export type SDLCMethodology = 'scrum' | 'kanban';
export type ProjectStatus = 'planning' | 'active' | 'done' | 'on_hold';

export interface Project {
  id: string;
  name: string;
  description: string;
  methodology: SDLCMethodology;
  status: ProjectStatus;
  teamLeadId: string;
  teamLeadName: string;
  memberIds: string[];
  deadline: string;
  createdAt: string;
  sprintCount?: number;
  currentSprint?: number;
  sprintDuration?: number;
  wipLimit?: number;
  // KPI Weight Locking (Project-Level)
  kpiWeights: KPIWeights;
  kpiWeightsLocked: boolean;
  bonusCap: number; // max bonus points
}

// --- KPI Weights (Project-Level Locking) ---
export interface KPIWeights {
  quality: number;    // W_Quality (0-1)
  speed: number;      // W_Speed (0-1)
  discipline: number; // W_Discipline (0-1)
  // Must sum to 1.0
}

// --- Sprints (Scrum) ---
export interface Sprint {
  id: string;
  projectId: string;
  number: number;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'review' | 'done';
  carryoverCount: number;
}

// --- Tickets/Tasks ---
export type TicketStatus = 'todo' | 'in_progress' | 'ready_for_qa' | 'in_review' | 'done' | 'blocked';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketType = 'feature' | 'bug' | 'technical_debt' | 'change_request';
export type TicketLabel = 'frontend' | 'backend' | 'ui_ux' | 'technical_debt' | 'qa';

export interface Ticket {
  id: string;
  projectId: string;
  sprintId?: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  type: TicketType;
  labels: TicketLabel[];       // Auto-labeling: Frontend, Backend, UI/UX, Technical Debt
  assigneeId: string;
  assigneeName: string;
  coAssigneeId?: string;
  coAssigneeName?: string;
  reporterId?: string;
  reporterName?: string;       // Who created the ticket
  isSelfAssigned?: boolean;    // Pull System: true if developer pulled it themselves
  stagingUrl?: string;
  cycleTimeStart?: string;
  cycleTimeEnd?: string;
  cycleTimeHours?: number;
  qaResult?: 'approved' | 'rejected' | 'pending';
  qaReportUrl?: string;
  testPassRate?: number;
  isCarryover?: boolean;
  isChangeRequest?: boolean;
  slaHours?: number;           // Service Level Agreement in hours
  createdAt: string;
  updatedAt: string;
}

// --- Attendance KPI Delta ---
// Maps attendance category to KPI point modifier
// Excellent → small positive bonus, Normal → no change, Bad → penalty, Danger → heavier penalty
export const ATTENDANCE_KPI_DELTA: Record<AttendanceCategory, number> = {
  excellent: +5,   // Small bonus for early/on-time arrival
  normal: 0,       // No change — arriving on time is expected baseline
  bad: -10,        // Penalty for being late (30-60 min)
  danger: -20,     // Heavy penalty for being very late (>60 min)
};

// --- KPI ---
export interface KPIRecord {
  id: string;
  userId: string;
  period: string;
  qualityScore: number;
  deliveryScore: number;
  collaborationScore: number;
  attendanceScore: number;      // Visual score (0-100) for radar chart display
  attendanceDelta: number;      // Actual KPI modifier from attendance (+/-)
  doubleJobBonus: number;
  totalScore: number;
  completionRate: number;
  burnoutIndex: number;
  carryoverCount: number;
  bugCount: number;
  // Project-specific weighted scores
  weightedQuality?: number;
  weightedSpeed?: number;
  weightedDiscipline?: number;  // Now stores the attendance delta directly
  projectId?: string;
  projectName?: string;
}

// --- Double Job ---
export type DoubleJobStatus = 'requested' | 'approved' | 'active' | 'completed' | 'rejected';
export type DoubleJobType = 'developer' | 'qa';  // NEW: QA can also be double-jobbed

export interface DoubleJob {
  id: string;
  employeeId: string;
  employeeName: string;
  sourceProjectId: string;
  sourceProjectName: string;
  targetProjectId: string;
  targetProjectName: string;
  status: DoubleJobStatus;
  type: DoubleJobType;        // developer or QA double job
  approvedById?: string;
  approvedByName?: string;
  kpiBonusPoints: number;
  createdAt: string;
}

// --- Idle & Technical Debt ---
export type IdleStatus = 'idle' | 'busy' | 'double_job';

export interface IdleRecord {
  userId: string;
  status: IdleStatus;
  currentProjectIds: string[];
  availableSince?: string;
  technicalDebtTasks?: Ticket[];
}

// --- Exception/Handover ---
export type HandoverType = 'co_assignee' | 'double_job' | 'force_reassign';
export type HandoverTrigger = 'illness' | 'emergency' | 'blocker' | 'long_absence' | 'resignation' | 'qa_overload';

export interface HandoverRecord {
  id: string;
  ticketId: string;
  ticketTitle: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  type: HandoverType;
  trigger: HandoverTrigger;
  projectId: string;
  approvedById?: string;
  createdAt: string;
}

// --- GPS/Geofence ---
export interface GeofenceConfig {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isActive: boolean;
}

// --- Navigation ---
export type ModuleKey = 
  | 'dashboard'
  | 'attendance'
  | 'projects'
  | 'kpi'
  | 'double-job'
  | 'team'
  | 'exceptions'
  | 'settings';

// --- Burnout Alert ---
export interface BurnoutAlert {
  userId: string;
  userName: string;
  overtimeRatio: number;
  doubleJobCount: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendedAction: string;
}

// --- Project History (for done projects) ---
export interface ProjectHistory {
  projectId: string;
  projectName: string;
  completedAt: string;
  teamLeadId: string;
  teamLeadName: string;
  finalKPIAverages: number;
}
