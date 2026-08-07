// ============================================================
// HRIS PT Cyber Blitz Nusantara - Type Definitions
// ============================================================

// --- Role & Auth ---
export type UserRole = 'hrd' | 'karyawan' | 'super_admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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

export interface Ticket {
  id: string;
  projectId: string;
  sprintId?: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  type: TicketType;
  assigneeId: string;
  assigneeName: string;
  coAssigneeId?: string;
  coAssigneeName?: string;
  reporterId?: string;
  stagingUrl?: string;
  cycleTimeStart?: string;
  cycleTimeEnd?: string;
  cycleTimeHours?: number;
  qaResult?: 'approved' | 'rejected' | 'pending';
  qaReportUrl?: string;
  testPassRate?: number;
  isCarryover?: boolean;
  isChangeRequest?: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- KPI ---
export interface KPIRecord {
  id: string;
  userId: string;
  period: string;
  qualityScore: number;
  deliveryScore: number;
  collaborationScore: number;
  attendanceScore: number;
  doubleJobBonus: number;
  totalScore: number;
  completionRate: number;
  burnoutIndex: number;
  carryoverCount: number;
  bugCount: number;
}

// --- Double Job ---
export type DoubleJobStatus = 'requested' | 'approved' | 'active' | 'completed' | 'rejected';

export interface DoubleJob {
  id: string;
  employeeId: string;
  employeeName: string;
  sourceProjectId: string;
  sourceProjectName: string;
  targetProjectId: string;
  targetProjectName: string;
  status: DoubleJobStatus;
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
export type HandoverTrigger = 'illness' | 'emergency' | 'blocker' | 'long_absence' | 'resignation';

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
