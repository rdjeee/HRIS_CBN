'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderKanban,
  Plus,
  Clock,
  AlertTriangle,
  GitPullRequest,
  CheckCircle,
  XCircle,
  ArrowRight,
  LayoutGrid,
  List,
  ChevronLeft,
  ExternalLink,
  User,
  Users,
  Calendar,
  Zap,
  Shield,
  FileText,
  GripVertical,
  Ban,
  RotateCcw,
  Tag,
  Layers,
  CircleDot,
  Lock,
  Unlock,
  Info,
  Code2,
  Palette,
  TestTube,
  MonitorSmartphone,
  Target,
  CalendarCheck,
  Save,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { useAppStore } from '@/lib/store';
import { mockProjects, mockSprints, mockTickets, mockUsers } from '@/lib/mock-data';
import type {
  Project, Sprint, Ticket, TicketStatus, TicketPriority,
  TicketType, SDLCMethodology, ProjectStatus, User as UserType,
  TicketLabel, KaryawanSubRole, KPIWeights,
} from '@/lib/types';

// ============================================================
// Constants & Helpers
// ============================================================

const COLUMN_ORDER: TicketStatus[] = ['todo', 'in_progress', 'ready_for_qa', 'in_review', 'done'];

const COLUMN_LABELS: Record<TicketStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  ready_for_qa: 'Ready for QA',
  in_review: 'In Review',
  done: 'Done',
};

const COLUMN_COLORS: Record<TicketStatus, string> = {
  todo: 'bg-slate-100 dark:bg-slate-900/40',
  in_progress: 'bg-sky-50 dark:bg-sky-950/30',
  ready_for_qa: 'bg-amber-50 dark:bg-amber-950/30',
  in_review: 'bg-violet-50 dark:bg-violet-950/30',
  done: 'bg-emerald-50 dark:bg-emerald-950/30',
};

const COLUMN_HEADER_COLORS: Record<TicketStatus, string> = {
  todo: 'text-slate-600 dark:text-slate-400',
  in_progress: 'text-sky-600 dark:text-sky-400',
  ready_for_qa: 'text-amber-600 dark:text-amber-400',
  in_review: 'text-violet-600 dark:text-violet-400',
  done: 'text-emerald-600 dark:text-emerald-400',
};

const PRIORITY_CONFIG: Record<TicketPriority, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700' },
  medium: { label: 'Medium', className: 'bg-yellow-100 text-yellow-700 border-yellow-300 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-700' },
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-600' },
};

const TYPE_CONFIG: Record<TicketType, { label: string; className: string; icon: React.ComponentType<{ className?: string }> }> = {
  feature: { label: 'Feature', className: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700', icon: Zap },
  bug: { label: 'Bug', className: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700', icon: AlertTriangle },
  technical_debt: { label: 'Tech Debt', className: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-600', icon: FileText },
  change_request: { label: 'Change Request', className: 'bg-violet-100 text-violet-700 border-violet-300 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-700', icon: GitPullRequest },
};

const STATUS_CONFIG: Record<ProjectStatus, { label: string; className: string }> = {
  planning: { label: 'Planning', className: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-600' },
  active: { label: 'Active', className: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700' },
  done: { label: 'Done', className: 'bg-teal-100 text-teal-700 border-teal-300 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-700' },
  on_hold: { label: 'On Hold', className: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700' },
};

const METHODOLOGY_CONFIG: Record<SDLCMethodology, { label: string; className: string }> = {
  scrum: { label: 'Scrum', className: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700' },
  kanban: { label: 'Kanban', className: 'bg-teal-100 text-teal-700 border-teal-300 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-700' },
};

const LABEL_CONFIG: Record<TicketLabel, { label: string; className: string }> = {
  frontend: { label: 'Frontend', className: 'bg-sky-100 text-sky-700 border-sky-300 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-700' },
  backend: { label: 'Backend', className: 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700' },
  ui_ux: { label: 'UI/UX', className: 'bg-pink-100 text-pink-700 border-pink-300 dark:bg-pink-900/40 dark:text-pink-300 dark:border-pink-700' },
  technical_debt: { label: 'Tech Debt', className: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-600' },
  qa: { label: 'QA', className: 'bg-yellow-100 text-yellow-700 border-yellow-300 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-700' },
};

const ALL_LABELS: TicketLabel[] = ['frontend', 'backend', 'ui_ux', 'technical_debt', 'qa'];

const SUBROLE_CONFIG: Record<KaryawanSubRole, { label: string; shortLabel: string; className: string; icon: React.ComponentType<{ className?: string }> }> = {
  backend_developer: { label: 'Backend Dev', shortLabel: 'BE', className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300', icon: Code2 },
  frontend_developer: { label: 'Frontend Dev', shortLabel: 'FE', className: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300', icon: MonitorSmartphone },
  qa: { label: 'QA', shortLabel: 'QA', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300', icon: TestTube },
  technical_leader: { label: 'Tech Lead', shortLabel: 'TL', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', icon: Shield },
  ui_ux_designer: { label: 'UI/UX', shortLabel: 'UX', className: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300', icon: Palette },
  devops: { label: 'DevOps', shortLabel: 'DO', className: 'bg-slate-100 text-slate-600 dark:bg-slate-800/40 dark:text-slate-400', icon: Layers },
};

function SubRoleBadge({ subRole, size = 'xs' }: { subRole?: KaryawanSubRole; size?: 'xs' | 'sm' }) {
  if (!subRole) return null;
  const config = SUBROLE_CONFIG[subRole];
  const SubIcon = config.icon;
  if (size === 'sm') {
    return (
      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${config.className}`}>
        <SubIcon className="w-2.5 h-2.5 mr-0.5" />{config.shortLabel}
      </Badge>
    );
  }
  return (
    <span className={`inline-flex items-center gap-0.5 text-[9px] px-1 py-0 rounded ${config.className}`}>
      <SubIcon className="w-2 h-2" />{config.shortLabel}
    </span>
  );
}

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCycleTime(hours: number): string {
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  const remaining = hours % 24;
  return remaining > 0 ? `${days}d ${remaining}h` : `${days}d`;
}

// ============================================================
// Sub-Components
// ============================================================

/** Ticket card inside board columns */
function TicketCard({ ticket, onClick }: { ticket: Ticket; onClick: () => void }) {
  const priorityConfig = PRIORITY_CONFIG[ticket.priority];
  const typeConfig = TYPE_CONFIG[ticket.type];
  const TypeIcon = typeConfig.icon;

  const borderClass = ticket.isCarryover
    ? 'border-orange-300 dark:border-orange-700'
    : ticket.status === 'blocked'
      ? 'border-red-300 dark:border-red-700'
      : 'border-border';

  const assigneeUser = mockUsers.find(u => u.id === ticket.assigneeId);
  const reporterUser = mockUsers.find(u => u.id === ticket.reporterId);
  const isUnassigned = !ticket.assigneeId || ticket.assigneeId === '';
  const isTodoUnassigned = ticket.status === 'todo' && isUnassigned;
  const isSlaBreached = ticket.slaHours != null && ticket.cycleTimeHours != null && ticket.cycleTimeHours! > ticket.slaHours!;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`cursor-pointer rounded-lg border ${borderClass} bg-white dark:bg-gray-900 p-3 space-y-2 shadow-sm hover:shadow-md transition-shadow`}
    >
      {/* Top row: priority + type badges + special indicators */}
      <div className="flex items-start gap-1.5 flex-wrap">
        {ticket.isCarryover && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700">
            <RotateCcw className="w-2.5 h-2.5 mr-0.5" />Carryover
          </Badge>
        )}
        {ticket.isChangeRequest && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-violet-50 text-violet-700 border-violet-300 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-700">
            [CR]
          </Badge>
        )}
        {ticket.type === 'technical_debt' && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-slate-50 text-slate-600 border-slate-300 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-600">
            <FileText className="w-2.5 h-2.5 mr-0.5" />TD
          </Badge>
        )}
        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${priorityConfig.className}`}>
          {priorityConfig.label}
        </Badge>
        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${typeConfig.className}`}>
          <TypeIcon className="w-2.5 h-2.5 mr-0.5" />{typeConfig.label}
        </Badge>
        {/* SLA Breached badge */}
        {isSlaBreached && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-red-50 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700">
            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />SLA Terlampaui
          </Badge>
        )}
      </div>

      {/* Label badges */}
      {ticket.labels && ticket.labels.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          {ticket.labels.map(label => {
            const labelCfg = LABEL_CONFIG[label];
            return (
              <Badge key={label} variant="outline" className={`text-[9px] px-1 py-0 border ${labelCfg.className}`}>
                {labelCfg.label}
              </Badge>
            );
          })}
        </div>
      )}

      {/* Title */}
      <p className="text-sm font-medium leading-tight text-foreground">{ticket.title}</p>

      {/* Assignee + cycle time + reporter */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {isTodoUnassigned ? (
            <>
              <Badge variant="outline" className="text-[9px] px-1.5 py-0 border bg-teal-50 text-teal-700 border-teal-300 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-700">
                Tersedia
              </Badge>
            </>
          ) : (
            <>
              <Avatar className="w-5 h-5 shrink-0">
                <AvatarFallback className="text-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  {assigneeUser?.avatar || '?'}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate">{ticket.assigneeName}</span>
              <SubRoleBadge subRole={assigneeUser?.subRole} size="xs" />
            </>
          )}
        </div>
        {ticket.cycleTimeStart && ticket.cycleTimeHours != null && (
          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 shrink-0">
            <Clock className="w-2.5 h-2.5" />
            {formatCycleTime(ticket.cycleTimeHours)}
          </span>
        )}
      </div>

      {/* Reporter line */}
      {ticket.reporterName && (
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-muted-foreground">by:</span>
          <span className="text-[10px] text-muted-foreground truncate">{ticket.reporterName}</span>
          <SubRoleBadge subRole={reporterUser?.subRole} size="xs" />
        </div>
      )}

      {/* Blocked indicator */}
      {ticket.status === 'blocked' && (
        <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
          <Ban className="w-3 h-3" />
          <span className="text-[10px] font-medium">Blocked</span>
        </div>
      )}
    </motion.div>
  );
}

/** Board column for kanban-style view */
function BoardColumn({
  status,
  tickets,
  onTicketClick,
  wipLimit,
}: {
  status: TicketStatus;
  tickets: Ticket[];
  onTicketClick: (t: Ticket) => void;
  wipLimit?: number;
}) {
  const isWipExceeded = wipLimit != null && status === 'ready_for_qa' && tickets.length > wipLimit;

  return (
    <div className={`flex flex-col rounded-xl ${COLUMN_COLORS[status]} border border-border/50 min-w-[260px] sm:min-w-[280px]`}>
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/30">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${COLUMN_HEADER_COLORS[status]}`}>
            {COLUMN_LABELS[status]}
          </span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
            {tickets.length}
          </Badge>
        </div>
        {wipLimit != null && status === 'ready_for_qa' && (
          <div className="flex items-center gap-1">
            <span className={`text-[10px] ${isWipExceeded ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-muted-foreground'}`}>
              WIP: {tickets.length}/{wipLimit}
            </span>
            {isWipExceeded && <AlertTriangle className="w-3 h-3 text-red-500" />}
          </div>
        )}
      </div>

      {/* Pull System Hint for To Do column */}
      {status === 'todo' && (
        <div className="mx-2 mt-2 px-2 py-1.5 rounded-md bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/40 dark:border-teal-800/30 flex items-center gap-1.5">
          <Info className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
          <span className="text-[9px] text-teal-700 dark:text-teal-300 leading-tight">Pull System: Tarik tiket untuk mulai mengerjakan</span>
        </div>
      )}

      {/* Tickets */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-2 min-h-[60px]">
          <AnimatePresence mode="popLayout">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => onTicketClick(ticket)}
              />
            ))}
          </AnimatePresence>
          {tickets.length === 0 && (
            <div className="flex items-center justify-center h-14 text-xs text-muted-foreground opacity-60">
              No tickets
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

/** Sprint info bar for Scrum projects */
function SprintInfoBar({ sprint, sprintCount, totalSprints }: { sprint: Sprint; sprintCount: number; totalSprints: number }) {
  const daysLeft = daysUntil(sprint.endDate);
  const totalDays = daysBetween(sprint.startDate, sprint.endDate);
  const elapsed = totalDays - Math.max(0, daysLeft);
  const pct = totalDays > 0 ? Math.min(100, Math.round((elapsed / totalDays) * 100)) : 0;

  return (
    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            Sprint {sprint.number} of {totalSprints}
          </span>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700">
            {sprint.status === 'active' ? 'Active' : sprint.status === 'done' ? 'Done' : sprint.status === 'review' ? 'Review' : 'Planning'}
          </Badge>
          {sprint.carryoverCount > 0 && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700">
              {sprint.carryoverCount} carryover
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-emerald-700 dark:text-emerald-300">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDate(sprint.startDate)} — {formatDate(sprint.endDate)}
          </span>
          <span className={`flex items-center gap-1 font-medium ${daysLeft < 3 ? 'text-red-600 dark:text-red-400' : ''}`}>
            <Clock className="w-3 h-3" />
            {daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? 'Ends today' : 'Overdue'}
          </span>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Sprint Progress</span>
          <span>{pct}%</span>
        </div>
        <Progress value={pct} className="h-2" />
      </div>
    </div>
  );
}

/** WIP Limit warning for Kanban */
function WipLimitWarning({ currentCount, wipLimit }: { currentCount: number; wipLimit: number }) {
  if (currentCount <= wipLimit) return null;
  return (
    <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-xl p-3 flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
      <div className="text-xs text-red-700 dark:text-red-300">
        <span className="font-semibold">WIP Limit exceeded!</span>{' '}
        Ready for QA column has {currentCount} items (limit: {wipLimit}). Developers should help with Peer Testing or pick up Technical Debt items.
      </div>
    </div>
  );
}

/** Ticket detail dialog */
function TicketDetailDialog({
  ticket,
  open,
  onOpenChange,
  currentUser,
}: {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser: UserType | null;
}) {
  if (!ticket) return null;

  const priorityConfig = PRIORITY_CONFIG[ticket.priority];
  const typeConfig = TYPE_CONFIG[ticket.type];
  const TypeIcon = typeConfig.icon;

  const isTeamLead = currentUser?.isTeamLead || currentUser?.role === 'hrd';
  const isAssignee = currentUser?.id === ticket.assigneeId;
  const isQA = currentUser?.position?.toLowerCase().includes('qa');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight pr-6">{ticket.title}</DialogTitle>
          <DialogDescription className="text-sm">{ticket.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Status & Priority & Type & Labels */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={`text-xs px-2 py-0.5 border ${priorityConfig.className}`}>
              {priorityConfig.label}
            </Badge>
            <Badge variant="outline" className={`text-xs px-2 py-0.5 border ${typeConfig.className}`}>
              <TypeIcon className="w-3 h-3 mr-1" />{typeConfig.label}
            </Badge>
            <Badge variant="outline" className="text-xs px-2 py-0.5 border bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-600">
              {COLUMN_LABELS[ticket.status]}
            </Badge>
            {ticket.isCarryover && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 border bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700">
                <RotateCcw className="w-3 h-3 mr-1" />Carryover
              </Badge>
            )}
            {ticket.isChangeRequest && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 border bg-violet-50 text-violet-700 border-violet-300 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-700">
                [CR]
              </Badge>
            )}
            {/* Labels */}
            {ticket.labels && ticket.labels.map(label => {
              const labelCfg = LABEL_CONFIG[label];
              return (
                <Badge key={label} variant="outline" className={`text-[10px] px-1.5 py-0.5 border ${labelCfg.className}`}>
                  {labelCfg.label}
                </Badge>
              );
            })}
            {/* SLA Breached */}
            {ticket.slaHours != null && ticket.cycleTimeHours != null && ticket.cycleTimeHours! > ticket.slaHours! && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 border bg-red-50 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700">
                <AlertTriangle className="w-3 h-3 mr-1" />SLA Terlampaui
              </Badge>
            )}
          </div>

          <Separator />

          {/* Assignee & Reporter */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Assignee</Label>
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {mockUsers.find(u => u.id === ticket.assigneeId)?.avatar || '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{ticket.assigneeName || 'Unassigned'}</span>
                <SubRoleBadge subRole={mockUsers.find(u => u.id === ticket.assigneeId)?.subRole} size="sm" />
              </div>
            </div>
            {ticket.coAssigneeName ? (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Co-Assignee</Label>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-[10px] bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                      {mockUsers.find(u => u.id === ticket.coAssigneeId)?.avatar || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{ticket.coAssigneeName}</span>
                  <SubRoleBadge subRole={mockUsers.find(u => u.id === ticket.coAssigneeId)?.subRole} size="sm" />
                </div>
              </div>
            ) : ticket.reporterName ? (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Dibuat oleh</Label>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-[10px] bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                      {mockUsers.find(u => u.id === ticket.reporterId)?.avatar || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{ticket.reporterName}</span>
                  <SubRoleBadge subRole={mockUsers.find(u => u.id === ticket.reporterId)?.subRole} size="sm" />
                </div>
              </div>
            ) : null}
          </div>

          {/* Reporter (when co-assignee is also present) */}
          {ticket.coAssigneeName && ticket.reporterName && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Dibuat oleh</Label>
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-[10px] bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                    {mockUsers.find(u => u.id === ticket.reporterId)?.avatar || '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{ticket.reporterName}</span>
                <SubRoleBadge subRole={mockUsers.find(u => u.id === ticket.reporterId)?.subRole} size="sm" />
              </div>
            </div>
          )}

          <Separator />

          {/* Staging URL */}
          {ticket.stagingUrl && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Staging URL</Label>
              <a
                href={ticket.stagingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                {ticket.stagingUrl}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* QA Result */}
          {ticket.qaResult && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">QA Result</Label>
              <div className="flex items-center gap-2">
                {ticket.qaResult === 'approved' ? (
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <CheckCircle className="w-3 h-3 mr-1" />Approved
                  </Badge>
                ) : ticket.qaResult === 'rejected' ? (
                  <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                    <XCircle className="w-3 h-3 mr-1" />Rejected
                  </Badge>
                ) : (
                  <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    <Clock className="w-3 h-3 mr-1" />Pending
                  </Badge>
                )}
                {ticket.testPassRate != null && (
                  <span className="text-xs text-muted-foreground">
                    Pass rate: {ticket.testPassRate}%
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Cycle Time & SLA */}
          {(ticket.cycleTimeHours != null || ticket.slaHours != null) && (
            <div className="space-y-1">
              {ticket.cycleTimeHours != null && (
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground shrink-0">Cycle Time</Label>
                  <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-medium">{formatCycleTime(ticket.cycleTimeHours)}</span>
                  {ticket.cycleTimeStart && (
                    <span className="text-xs text-muted-foreground">
                      (started {formatDate(ticket.cycleTimeStart)})
                    </span>
                  )}
                </div>
              )}
              {ticket.slaHours != null && (
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground shrink-0">SLA</Label>
                  <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-sm font-medium">{ticket.slaHours}h</span>
                  {ticket.cycleTimeHours != null && (
                    <span className={`text-xs ${ticket.cycleTimeHours > ticket.slaHours! ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-muted-foreground'}`}>
                      {ticket.cycleTimeHours > ticket.slaHours! ? 'Terlampaui!' : `${ticket.slaHours! - ticket.cycleTimeHours}h tersisa`}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Action buttons based on role */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Actions</Label>
            <div className="flex flex-wrap gap-2">
              {isTeamLead && (
                <>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-violet-200 text-violet-700 dark:border-violet-800 dark:text-violet-300">
                    <GitPullRequest className="w-3 h-3 mr-1" />Add Change Request
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-teal-200 text-teal-700 dark:border-teal-800 dark:text-teal-300">
                    <Users className="w-3 h-3 mr-1" />Assign Co-Assignee
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-300">
                    <Shield className="w-3 h-3 mr-1" />Force Reassign
                  </Button>
                </>
              )}
              {isAssignee && (
                <>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
                    <ArrowRight className="w-3 h-3 mr-1" />Move Status
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-sky-200 text-sky-700 dark:border-sky-800 dark:text-sky-300">
                    <ExternalLink className="w-3 h-3 mr-1" />Attach Staging URL
                  </Button>
                </>
              )}
              {isQA && (
                <>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
                    <CheckCircle className="w-3 h-3 mr-1" />Approve
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-red-200 text-red-700 dark:border-red-800 dark:text-red-300">
                    <XCircle className="w-3 h-3 mr-1" />Reject
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7 border-sky-200 text-sky-700 dark:border-sky-800 dark:text-sky-300">
                    <FileText className="w-3 h-3 mr-1" />Attach QA Report
                  </Button>
                </>
              )}
              {!isTeamLead && !isAssignee && !isQA && (
                <span className="text-xs text-muted-foreground">No actions available for your role</span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** SDLC Methodology Selector with recommendation */
function MethodologySelector({
  deadline,
  methodology,
  onMethodologyChange,
}: {
  deadline: string;
  methodology: SDLCMethodology | '';
  onMethodologyChange: (m: SDLCMethodology) => void;
}) {
  const recommendation = useMemo(() => {
    if (!deadline) return null;
    const days = daysUntil(deadline);
    if (days > 30) return 'scrum' as const;
    if (days <= 28) return 'kanban' as const;
    return null;
  }, [deadline]);

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Methodology</Label>

      {deadline && recommendation && (
        <div className={`flex items-center gap-2 p-2.5 rounded-lg text-xs border ${
          recommendation === 'scrum'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800/50 dark:text-emerald-300'
            : 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-teal-950/30 dark:border-teal-800/50 dark:text-teal-300'
        }`}>
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span>
            System recommendation: <strong>{recommendation === 'scrum' ? 'Scrum' : 'Kanban'}</strong>
            {' '}({recommendation === 'scrum' ? 'deadline > 1 month' : 'deadline < 3-4 weeks'})
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onMethodologyChange('scrum')}
          className={`relative p-3 rounded-lg border-2 text-left transition-all ${
            methodology === 'scrum'
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 shadow-sm'
              : 'border-border hover:border-emerald-300 dark:hover:border-emerald-700'
          }`}
        >
          {recommendation === 'scrum' && (
            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
          )}
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-sm">Scrum</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            Sprint-based, best for projects &gt;1 month with clear milestones
          </p>
        </button>
        <button
          type="button"
          onClick={() => onMethodologyChange('kanban')}
          className={`relative p-3 rounded-lg border-2 text-left transition-all ${
            methodology === 'kanban'
              ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/30 shadow-sm'
              : 'border-border hover:border-teal-300 dark:hover:border-teal-700'
          }`}
        >
          {recommendation === 'kanban' && (
            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
          )}
          <div className="flex items-center gap-2 mb-1">
            <LayoutGrid className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span className="font-semibold text-sm">Kanban</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            Continuous flow, best for shorter timelines &lt;3-4 weeks
          </p>
        </button>
      </div>
    </div>
  );
}

/** Project creation dialog with KPI weight configuration */
function ProjectCreationDialog({
  open,
  onOpenChange,
  currentUser,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser: UserType | null;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [methodology, setMethodology] = useState<SDLCMethodology | ''>('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [teamLeadId, setTeamLeadId] = useState('');

  // KPI Weight state
  const [kpiWeights, setKpiWeights] = useState<KPIWeights>({ quality: 0.4, speed: 0.35, discipline: 0.25 });
  const [bonusCap, setBonusCap] = useState<number>(10);
  const [kpiLocked, setKpiLocked] = useState<boolean>(true);
  const [weightError, setWeightError] = useState<string | null>(null);

  const isHRD = currentUser?.role === 'hrd';
  const karyawanUsers = mockUsers.filter(u => u.role === 'karyawan');

  const toggleMember = (id: string) => {
    setSelectedMembers(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  // Handle slider change for one weight dimension (auto-redistribute remaining)
  const handleWeightChange = useCallback((dimension: 'quality' | 'speed' | 'discipline', value: number[]) => {
    const newVal = value[0] / 100;
    setKpiWeights((prev) => {
      const otherKeys = (['quality', 'speed', 'discipline'] as const).filter((k) => k !== dimension);
      const otherSum = prev[otherKeys[0]] + prev[otherKeys[1]];
      const remaining = 1.0 - newVal;

      let newWeights: KPIWeights;
      if (otherSum > 0.001) {
        newWeights = {
          ...prev,
          [dimension]: newVal,
          [otherKeys[0]]: remaining * (prev[otherKeys[0]] / otherSum),
          [otherKeys[1]]: remaining * (prev[otherKeys[1]] / otherSum),
        };
      } else {
        newWeights = {
          ...prev,
          [dimension]: newVal,
          [otherKeys[0]]: remaining / 2,
          [otherKeys[1]]: remaining / 2,
        };
      }
      return {
        quality: Math.round(newWeights.quality * 1000) / 1000,
        speed: Math.round(newWeights.speed * 1000) / 1000,
        discipline: Math.round(newWeights.discipline * 1000) / 1000,
      };
    });
    setWeightError(null);
  }, []);

  const handleCreate = () => {
    // Validate weights sum
    const sum = kpiWeights.quality + kpiWeights.speed + kpiWeights.discipline;
    if (Math.abs(sum - 1.0) > 0.001) {
      setWeightError(`Total bobot harus = 100%. Saat ini: ${Math.round(sum * 100)}%`);
      return;
    }
    // In a real app, this would create the project with KPI weights
    onOpenChange(false);
    setName('');
    setDescription('');
    setDeadline('');
    setMethodology('');
    setSelectedMembers([]);
    setTeamLeadId('');
    setKpiWeights({ quality: 0.4, speed: 0.35, discipline: 0.25 });
    setBonusCap(10);
    setKpiLocked(true);
    setWeightError(null);
  };

  const weightSum = kpiWeights.quality + kpiWeights.speed + kpiWeights.discipline;
  const isWeightValid = Math.abs(weightSum - 1.0) < 0.001;

  // Preset weight configurations
  const presets: { name: string; desc: string; weights: KPIWeights }[] = [
    { name: 'Financial System', desc: 'Quality-heavy', weights: { quality: 0.5, speed: 0.3, discipline: 0.2 } },
    { name: 'Landing Page', desc: 'Speed-heavy', weights: { quality: 0.2, speed: 0.6, discipline: 0.2 } },
    { name: 'Internal Tool', desc: 'Balanced', weights: { quality: 0.35, speed: 0.35, discipline: 0.3 } },
    { name: 'Bug Fix Sprint', desc: 'Quality-critical', weights: { quality: 0.6, speed: 0.25, discipline: 0.15 } },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Buat Proyek Baru
          </DialogTitle>
          <DialogDescription>
            Set up proyek baru dengan SDLC methodology & konfigurasi bobot KPI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Project Name */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-name" className="text-sm font-medium">Nama Proyek</Label>
            <Input
              id="proj-name"
              placeholder="Masukkan nama proyek"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-desc" className="text-sm font-medium">Deskripsi</Label>
            <Input
              id="proj-desc"
              placeholder="Deskripsi singkat proyek"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* Deadline */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-deadline" className="text-sm font-medium">Deadline</Label>
            <Input
              id="proj-deadline"
              type="date"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
            />
          </div>

          {/* Methodology Selector */}
          <MethodologySelector
            deadline={deadline}
            methodology={methodology}
            onMethodologyChange={setMethodology}
          />

          <Separator />

          {/* Team Members */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Anggota Tim</Label>
            <div className="max-h-40 overflow-y-auto rounded-lg border border-border/60 p-2 space-y-1">
              {karyawanUsers.map(user => (
                <label
                  key={user.id}
                  className="flex items-center gap-2 p-1.5 rounded-md hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(user.id)}
                    onChange={() => toggleMember(user.id)}
                    className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <Avatar className="w-5 h-5">
                    <AvatarFallback className="text-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                      {user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{user.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{user.position}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Team Lead (HRD only) */}
          {isHRD && (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Team Lead</Label>
              <Select value={teamLeadId} onValueChange={setTeamLeadId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih team lead" />
                </SelectTrigger>
                <SelectContent>
                  {karyawanUsers.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center gap-2">
                        <span>{user.name}</span>
                        <span className="text-xs text-muted-foreground">({user.position})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Separator />

          {/* ========== KPI Weight Configuration ========== */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Target className="size-4 text-emerald-500" />
              <Label className="text-sm font-semibold">Konfigurasi Bobot KPI</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              Tentukan bobot penilaian KPI untuk proyek ini. Formula: <strong>Nilai KPI = (S_Q × W_Q) + (S_S × W_S) + (S_D × W_D) + P_Bonus</strong>
            </p>

            {/* Error message */}
            {weightError && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40">
                <AlertCircle className="size-3.5 text-red-500 shrink-0" />
                <span className="text-xs text-red-700 dark:text-red-400">{weightError}</span>
              </div>
            )}

            {/* Presets */}
            <div className="space-y-1.5">
              <Label className="text-[11px] text-muted-foreground">Preset Cepat</Label>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => (
                  <Button
                    key={preset.name}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-[10px] h-6 px-2 gap-1 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                    onClick={() => {
                      setKpiWeights(preset.weights);
                      setWeightError(null);
                    }}
                  >
                    {preset.name}
                    <span className="text-muted-foreground">({preset.desc})</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Weight sliders */}
            <div className="grid grid-cols-1 gap-3">
              {/* Quality */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <Target className="size-3" /> W_Quality
                  </Label>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {Math.round(kpiWeights.quality * 100)}%
                  </span>
                </div>
                <Slider
                  value={[Math.round(kpiWeights.quality * 100)]}
                  onValueChange={(v) => handleWeightChange('quality', v)}
                  min={0} max={100} step={5}
                  className="[&_[role=slider]]:bg-emerald-500 [&_[role=slider]]:border-emerald-600"
                />
              </div>

              {/* Speed */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-teal-700 dark:text-teal-400 flex items-center gap-1">
                    <Zap className="size-3" /> W_Speed
                  </Label>
                  <span className="text-sm font-bold text-teal-600 dark:text-teal-400">
                    {Math.round(kpiWeights.speed * 100)}%
                  </span>
                </div>
                <Slider
                  value={[Math.round(kpiWeights.speed * 100)]}
                  onValueChange={(v) => handleWeightChange('speed', v)}
                  min={0} max={100} step={5}
                  className="[&_[role=slider]]:bg-teal-500 [&_[role=slider]]:border-teal-600"
                />
              </div>

              {/* Discipline */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <CalendarCheck className="size-3" /> W_Discipline
                  </Label>
                  <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                    {Math.round(kpiWeights.discipline * 100)}%
                  </span>
                </div>
                <Slider
                  value={[Math.round(kpiWeights.discipline * 100)]}
                  onValueChange={(v) => handleWeightChange('discipline', v)}
                  min={0} max={100} step={5}
                  className="[&_[role=slider]]:bg-amber-500 [&_[role=slider]]:border-amber-600"
                />
              </div>
            </div>

            {/* Weight sum indicator bar */}
            <div className="flex items-center gap-2">
              <div className={`flex-1 h-2 rounded-full overflow-hidden ${
                isWeightValid ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                <div className="h-full flex">
                  <div className="bg-emerald-500" style={{ width: `${kpiWeights.quality * 100}%` }} />
                  <div className="bg-teal-500" style={{ width: `${kpiWeights.speed * 100}%` }} />
                  <div className="bg-amber-500" style={{ width: `${kpiWeights.discipline * 100}%` }} />
                </div>
              </div>
              <span className={`text-xs font-mono ${
                isWeightValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}>
                Σ = {Math.round(weightSum * 100)}%
              </span>
            </div>

            {/* Bonus Cap + Lock toggle */}
            <div className="flex flex-wrap gap-3 items-end">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Bonus Cap</Label>
                <Input
                  type="number"
                  min={0}
                  max={50}
                  value={bonusCap}
                  onChange={(e) => setBonusCap(Math.max(0, Math.min(50, parseInt(e.target.value) || 0)))}
                  className="w-20 h-7 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Kunci Bobot</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setKpiLocked(!kpiLocked)}
                  className={`gap-1 text-xs h-7 ${
                    kpiLocked
                      ? 'border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                      : 'border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                  }`}
                >
                  {kpiLocked ? <><Lock className="size-3" /> Kunci</> : <><Unlock className="size-3" /> Terbuka</>}
                </Button>
              </div>
            </div>

            {kpiLocked ? (
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40">
                <Lock className="size-3 text-emerald-500" />
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                  Bobot akan dikunci saat proyek dibuat — tidak bisa diubah setelah proyek aktif
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40">
                <AlertCircle className="size-3 text-amber-500" />
                <span className="text-[10px] text-amber-700 dark:text-amber-400">
                  Bobot terbuka — bisa diubah nanti di Dashboard HRD sebelum proyek aktif
                </span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button
            onClick={handleCreate}
            disabled={!name || !deadline || !methodology}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <Plus className="w-4 h-4" />Buat Proyek
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Ticket creation dialog with label selection */
function TicketCreationDialog({
  open,
  onOpenChange,
  project,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [type, setType] = useState<TicketType>('feature');
  const [selectedLabels, setSelectedLabels] = useState<TicketLabel[]>([]);

  const toggleLabel = (label: TicketLabel) => {
    setSelectedLabels(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );
  };

  const handleCreate = () => {
    onOpenChange(false);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setType('feature');
    setSelectedLabels([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Create Ticket
          </DialogTitle>
          <DialogDescription>Add a new ticket to {project.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-title" className="text-sm font-medium">Title</Label>
            <Input
              id="ticket-title"
              placeholder="Enter ticket title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-desc" className="text-sm font-medium">Description</Label>
            <Input
              id="ticket-desc"
              placeholder="Brief description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* Priority */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Priority</Label>
            <Select value={priority} onValueChange={v => setPriority(v as TicketPriority)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Type</Label>
            <Select value={type} onValueChange={v => setType(v as TicketType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="feature">Feature</SelectItem>
                <SelectItem value="bug">Bug</SelectItem>
                <SelectItem value="technical_debt">Technical Debt</SelectItem>
                <SelectItem value="change_request">Change Request</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Labels (checkboxes) */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Labels</Label>
            <div className="flex flex-wrap gap-2">
              {ALL_LABELS.map(label => {
                const labelCfg = LABEL_CONFIG[label];
                const isSelected = selectedLabels.includes(label);
                return (
                  <label
                    key={label}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all text-sm ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : 'border-border/60 hover:border-emerald-300 dark:hover:border-emerald-700'
                    }`}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleLabel(label)}
                      className="border-emerald-300 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                    />
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${labelCfg.className}`}>
                      {labelCfg.label}
                    </Badge>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleCreate}
            disabled={!title}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />Create Ticket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Board View (Scrum or Kanban)
// ============================================================

function BoardView({
  project,
  onBack,
}: {
  project: Project;
  onBack: () => void;
}) {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const currentUser = useAppStore(s => s.currentUser);

  // Get sprints for this project
  const sprints = useMemo(() =>
    mockSprints.filter(s => s.projectId === project.id),
    [project.id]
  );

  // Get tickets for this project
  const projectTickets = useMemo(() =>
    mockTickets.filter(t => t.projectId === project.id),
    [project.id]
  );

  // For Scrum: get active sprint tickets; For Kanban: get all project tickets
  const activeSprint = useMemo(() =>
    sprints.find(s => s.status === 'active'),
    [sprints]
  );

  const boardTickets = useMemo(() => {
    if (project.methodology === 'scrum') {
      if (!activeSprint) return projectTickets.filter(t => !t.sprintId);
      return projectTickets.filter(t => t.sprintId === activeSprint.id || !t.sprintId);
    }
    return projectTickets;
  }, [project.methodology, projectTickets, activeSprint]);

  // Calculate sprint completion
  const sprintCompletion = useMemo(() => {
    if (project.methodology !== 'scrum' || !activeSprint) return null;
    const sprintTickets = projectTickets.filter(t => t.sprintId === activeSprint.id);
    if (sprintTickets.length === 0) return 0;
    const done = sprintTickets.filter(t => t.status === 'done').length;
    return Math.round((done / sprintTickets.length) * 100);
  }, [project.methodology, projectTickets, activeSprint]);

  // WIP limit check for Kanban
  const readyForQaCount = useMemo(() =>
    boardTickets.filter(t => t.status === 'ready_for_qa').length,
    [boardTickets]
  );

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setTicketDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Back button + project header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 text-emerald-600 dark:text-emerald-400">
          <ChevronLeft className="w-4 h-4" />Back
        </Button>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-foreground">{project.name}</h2>
          <p className="text-xs text-muted-foreground">{project.description}</p>
        </div>
        <Badge variant="outline" className={`text-xs px-2 py-0.5 border ${METHODOLOGY_CONFIG[project.methodology].className}`}>
          {METHODOLOGY_CONFIG[project.methodology].label}
        </Badge>
        <Badge variant="outline" className={`text-xs px-2 py-0.5 border ${STATUS_CONFIG[project.status].className}`}>
          {STATUS_CONFIG[project.status].label}
        </Badge>
        <Button
          size="sm"
          onClick={() => setCreateTicketOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
        >
          <Plus className="w-3.5 h-3.5" />Ticket
        </Button>
      </div>

      {/* Sprint info bar (Scrum only) */}
      {project.methodology === 'scrum' && activeSprint && (
        <SprintInfoBar
          sprint={activeSprint}
          sprintCount={activeSprint.number}
          totalSprints={project.sprintCount || activeSprint.number}
        />
      )}

      {/* Sprint completion (Scrum only) */}
      {project.methodology === 'scrum' && sprintCompletion != null && (
        <div className="flex items-center gap-3 bg-white dark:bg-gray-900 rounded-lg border border-border/60 p-3">
          <span className="text-xs font-medium text-muted-foreground">Sprint Completion</span>
          <Progress value={sprintCompletion} className="flex-1 h-2.5" />
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{sprintCompletion}%</span>
        </div>
      )}

      {/* WIP Limit warning (Kanban only) */}
      {project.methodology === 'kanban' && project.wipLimit != null && (
        <WipLimitWarning currentCount={readyForQaCount} wipLimit={project.wipLimit} />
      )}

      {/* KPI Weights Section */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-border/60 p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-medium">KPI Weights</span>
          </div>
          <div className="flex items-center gap-2">
            {project.kpiWeightsLocked ? (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700">
                <Lock className="w-2.5 h-2.5 mr-0.5" />Bobot Dikunci
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700">
                <Unlock className="w-2.5 h-2.5 mr-0.5" />Bobot Belum Dikunci
              </Badge>
            )}
            {project.bonusCap > 0 && (
              <span className="text-[10px] text-muted-foreground">Cap: {project.bonusCap} pts</span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Quality</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{Math.round(project.kpiWeights.quality * 100)}%</span>
            </div>
            <Progress value={project.kpiWeights.quality * 100} className="h-2" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Speed</span>
              <span className="font-semibold text-teal-600 dark:text-teal-400">{Math.round(project.kpiWeights.speed * 100)}%</span>
            </div>
            <Progress value={project.kpiWeights.speed * 100} className="h-2" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Discipline</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">{Math.round(project.kpiWeights.discipline * 100)}%</span>
            </div>
            <Progress value={project.kpiWeights.discipline * 100} className="h-2" />
          </div>
        </div>
      </div>

      {/* Board columns */}
      <ScrollArea className="w-full">
        <div className="flex gap-3 pb-4 min-w-fit">
          {COLUMN_ORDER.map(status => (
            <BoardColumn
              key={status}
              status={status}
              tickets={boardTickets.filter(t => t.status === status)}
              onTicketClick={handleTicketClick}
              wipLimit={project.methodology === 'kanban' ? project.wipLimit : undefined}
            />
          ))}
        </div>
      </ScrollArea>

      {/* Team members bar */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-border/60 p-3">
        <div className="flex items-center gap-2 mb-2">
          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-medium">Team Members</span>
          <Badge variant="secondary" className="text-[10px]">{project.memberIds.length}</Badge>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {project.memberIds.map(memberId => {
            const member = mockUsers.find(u => u.id === memberId);
            if (!member) return null;
            const isLead = memberId === project.teamLeadId;
            return (
              <div key={memberId} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/30 dark:border-emerald-800/30">
                <Avatar className="w-5 h-5">
                  <AvatarFallback className="text-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {member.avatar}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium">{member.name}</span>
                {isLead && (
                  <Badge className="text-[9px] px-1 py-0 h-4 bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    Lead
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Ticket Detail Dialog */}
      <TicketDetailDialog
        ticket={selectedTicket}
        open={ticketDialogOpen}
        onOpenChange={setTicketDialogOpen}
        currentUser={currentUser}
      />

      {/* Ticket Creation Dialog */}
      <TicketCreationDialog
        open={createTicketOpen}
        onOpenChange={setCreateTicketOpen}
        project={project}
      />
    </div>
  );
}

// ============================================================
// Project List View
// ============================================================

function ProjectListView({
  onSelectProject,
  onCreateProject,
}: {
  onSelectProject: (p: Project) => void;
  onCreateProject: () => void;
}) {
  const [filterMethod, setFilterMethod] = useState<'all' | SDLCMethodology>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | ProjectStatus>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const currentUser = useAppStore(s => s.currentUser);
  const canCreate = currentUser?.role === 'hrd' || currentUser?.isTeamLead;

  const filteredProjects = useMemo(() => {
    let projects = [...mockProjects];
    if (filterMethod !== 'all') {
      projects = projects.filter(p => p.methodology === filterMethod);
    }
    if (filterStatus !== 'all') {
      projects = projects.filter(p => p.status === filterStatus);
    }
    return projects;
  }, [filterMethod, filterStatus]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Projects
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {mockProjects.length} projects • {mockProjects.filter(p => p.status === 'active').length} active
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center border border-border rounded-md overflow-hidden">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className={`h-8 px-2 rounded-none ${viewMode === 'grid' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className={`h-8 px-2 rounded-none ${viewMode === 'list' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List className="w-3.5 h-3.5" />
            </Button>
          </div>

          {canCreate && (
            <Button
              onClick={onCreateProject}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
            >
              <Plus className="w-4 h-4" />New Project
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={filterMethod} onValueChange={v => setFilterMethod(v as 'all' | SDLCMethodology)}>
          <SelectTrigger className="w-[130px] h-8 text-xs">
            <SelectValue placeholder="Methodology" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Methods</SelectItem>
            <SelectItem value="scrum">Scrum</SelectItem>
            <SelectItem value="kanban">Kanban</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={v => setFilterStatus(v as 'all' | ProjectStatus)}>
          <SelectTrigger className="w-[130px] h-8 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="planning">Planning</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="done">Done</SelectItem>
            <SelectItem value="on_hold">On Hold</SelectItem>
          </SelectContent>
        </Select>

        <Badge variant="secondary" className="text-[10px]">
          {filteredProjects.length} result{filteredProjects.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Project cards */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map(project => (
              <ProjectGridCard
                key={project.id}
                project={project}
                onClick={() => onSelectProject(project)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map(project => (
              <ProjectListCard
                key={project.id}
                project={project}
                onClick={() => onSelectProject(project)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {filteredProjects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <FolderKanban className="w-10 h-10 mb-2 opacity-30" />
          <p className="text-sm">No projects match the filters</p>
        </div>
      )}
    </div>
  );
}

/** Project card in grid view */
function ProjectGridCard({ project, onClick }: { project: Project; onClick: () => void }) {
  const daysLeft = daysUntil(project.deadline);
  const ticketCount = mockTickets.filter(t => t.projectId === project.id).length;
  const doneCount = mockTickets.filter(t => t.projectId === project.id && t.status === 'done').length;
  const completion = ticketCount > 0 ? Math.round((doneCount / ticketCount) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <Card className="h-full border-emerald-200/60 dark:border-emerald-800/40 hover:shadow-lg hover:border-emerald-300 dark:hover:border-emerald-700 transition-all">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm font-bold leading-tight line-clamp-2">{project.name}</CardTitle>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border shrink-0 ${METHODOLOGY_CONFIG[project.methodology].className}`}>
              {METHODOLOGY_CONFIG[project.methodology].label}
            </Badge>
          </div>
          <CardDescription className="text-xs line-clamp-2">{project.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          {/* Status + Deadline */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${STATUS_CONFIG[project.status].className}`}>
              {STATUS_CONFIG[project.status].label}
            </Badge>
            <span className={`text-[10px] flex items-center gap-1 ${daysLeft < 7 && daysLeft > 0 ? 'text-amber-600 dark:text-amber-400' : daysLeft <= 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
              <Calendar className="w-2.5 h-2.5" />
              {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? 'Due today' : 'Overdue'}
            </span>
          </div>

          {/* Team lead */}
          <div className="flex items-center gap-1.5">
            <Avatar className="w-4 h-4">
              <AvatarFallback className="text-[8px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                {mockUsers.find(u => u.id === project.teamLeadId)?.avatar || '?'}
              </AvatarFallback>
            </Avatar>
            <span className="text-[11px] text-muted-foreground">
              {project.teamLeadName}
              <span className="ml-1 text-amber-600 dark:text-amber-400">Lead</span>
            </span>
          </div>

          {/* Progress */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>{doneCount}/{ticketCount} tickets</span>
              <span>{completion}%</span>
            </div>
            <Progress value={completion} className="h-1.5" />
          </div>

          {/* Members */}
          <div className="flex items-center gap-1">
            <Users className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">{project.memberIds.length} members</span>
          </div>

          {/* KPI Weights summary */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] text-muted-foreground">
              Q:{Math.round(project.kpiWeights.quality * 100)}% S:{Math.round(project.kpiWeights.speed * 100)}% D:{Math.round(project.kpiWeights.discipline * 100)}%
            </span>
            {project.kpiWeightsLocked ? (
              <span className="text-[9px]" title="Bobot Dikunci">🔒</span>
            ) : (
              <span className="text-[9px]" title="Bobot Belum Dikunci">🔓</span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/** Project card in list view */
function ProjectListCard({ project, onClick }: { project: Project; onClick: () => void }) {
  const daysLeft = daysUntil(project.deadline);
  const ticketCount = mockTickets.filter(t => t.projectId === project.id).length;
  const doneCount = mockTickets.filter(t => t.projectId === project.id && t.status === 'done').length;
  const completion = ticketCount > 0 ? Math.round((doneCount / ticketCount) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      whileHover={{ x: 4 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <Card className="border-emerald-200/60 dark:border-emerald-800/40 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all">
        <CardContent className="flex items-center gap-4 p-4 flex-wrap">
          {/* Icon */}
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 shrink-0">
            <FolderKanban className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>

          {/* Name + desc */}
          <div className="flex-1 min-w-[200px]">
            <h3 className="text-sm font-bold leading-tight">{project.name}</h3>
            <p className="text-xs text-muted-foreground line-clamp-1">{project.description}</p>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${METHODOLOGY_CONFIG[project.methodology].className}`}>
              {METHODOLOGY_CONFIG[project.methodology].label}
            </Badge>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${STATUS_CONFIG[project.status].className}`}>
              {STATUS_CONFIG[project.status].label}
            </Badge>
            {/* KPI Weights summary */}
            <span className="text-[9px] text-muted-foreground">
              Q:{Math.round(project.kpiWeights.quality * 100)}% S:{Math.round(project.kpiWeights.speed * 100)}% D:{Math.round(project.kpiWeights.discipline * 100)}%
            </span>
            {project.kpiWeightsLocked ? (
              <span className="text-[9px]" title="Bobot Dikunci">🔒</span>
            ) : (
              <span className="text-[9px]" title="Bobot Belum Dikunci">🔓</span>
            )}
          </div>

          {/* Team lead */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Avatar className="w-5 h-5">
              <AvatarFallback className="text-[8px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                {mockUsers.find(u => u.id === project.teamLeadId)?.avatar || '?'}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{project.teamLeadName}</span>
          </div>

          {/* Progress */}
          <div className="w-24 shrink-0">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-0.5">
              <span>{doneCount}/{ticketCount}</span>
              <span>{completion}%</span>
            </div>
            <Progress value={completion} className="h-1.5" />
          </div>

          {/* Deadline */}
          <span className={`text-xs shrink-0 ${daysLeft < 7 && daysLeft > 0 ? 'text-amber-600 dark:text-amber-400' : daysLeft <= 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
            {daysLeft > 0 ? `${daysLeft}d` : daysLeft === 0 ? 'Today' : 'Overdue'}
          </span>

          <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================
// Main: ProjectsModule
// ============================================================

export function ProjectsModule() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const currentUser = useAppStore(s => s.currentUser);
  const canCreate = currentUser?.role === 'hrd' || currentUser?.isTeamLead;

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {selectedProject ? (
          <motion.div
            key={`board-${selectedProject.id}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <BoardView
              project={selectedProject}
              onBack={() => setSelectedProject(null)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <ProjectListView
              onSelectProject={setSelectedProject}
              onCreateProject={() => setCreateDialogOpen(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Creation Dialog */}
      <ProjectCreationDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        currentUser={currentUser}
      />
    </div>
  );
}
