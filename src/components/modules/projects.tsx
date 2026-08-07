'use client';

import { useState, useMemo } from 'react';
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
import { useAppStore } from '@/lib/store';
import { mockProjects, mockSprints, mockTickets, mockUsers } from '@/lib/mock-data';
import type {
  Project, Sprint, Ticket, TicketStatus, TicketPriority,
  TicketType, SDLCMethodology, ProjectStatus, User as UserType,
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
      </div>

      {/* Title */}
      <p className="text-sm font-medium leading-tight text-foreground">{ticket.title}</p>

      {/* Assignee + cycle time */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Avatar className="w-5 h-5 shrink-0">
            <AvatarFallback className="text-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              {mockUsers.find(u => u.id === ticket.assigneeId)?.avatar || '?'}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground truncate">{ticket.assigneeName}</span>
        </div>
        {ticket.cycleTimeStart && ticket.cycleTimeHours != null && (
          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 shrink-0">
            <Clock className="w-2.5 h-2.5" />
            {formatCycleTime(ticket.cycleTimeHours)}
          </span>
        )}
      </div>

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
          {/* Status & Priority & Type */}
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
          </div>

          <Separator />

          {/* Assignee */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Assignee</Label>
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {mockUsers.find(u => u.id === ticket.assigneeId)?.avatar || '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{ticket.assigneeName}</span>
              </div>
            </div>
            {ticket.coAssigneeName && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Co-Assignee</Label>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-[10px] bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                      {mockUsers.find(u => u.id === ticket.coAssigneeId)?.avatar || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{ticket.coAssigneeName}</span>
                </div>
              </div>
            )}
          </div>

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

          {/* Cycle Time */}
          {ticket.cycleTimeHours != null && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Cycle Time</Label>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-medium">{formatCycleTime(ticket.cycleTimeHours)}</span>
                {ticket.cycleTimeStart && (
                  <span className="text-xs text-muted-foreground">
                    (started {formatDate(ticket.cycleTimeStart)})
                  </span>
                )}
              </div>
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

/** Project creation dialog */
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

  const isHRD = currentUser?.role === 'hrd';
  const karyawanUsers = mockUsers.filter(u => u.role === 'karyawan');

  const toggleMember = (id: string) => {
    setSelectedMembers(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleCreate = () => {
    // In a real app, this would create the project
    onOpenChange(false);
    setName('');
    setDescription('');
    setDeadline('');
    setMethodology('');
    setSelectedMembers([]);
    setTeamLeadId('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Create New Project
          </DialogTitle>
          <DialogDescription>Set up a new project with SDLC methodology selection</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Project Name */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-name" className="text-sm font-medium">Project Name</Label>
            <Input
              id="proj-name"
              placeholder="Enter project name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-desc" className="text-sm font-medium">Description</Label>
            <Input
              id="proj-desc"
              placeholder="Brief project description"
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
            <Label className="text-sm font-medium">Team Members</Label>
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
                  <SelectValue placeholder="Select team lead" />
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
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleCreate}
            disabled={!name || !deadline || !methodology}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />Create Project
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
