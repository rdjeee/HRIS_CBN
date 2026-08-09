'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import {
  mockProjects,
  mockTickets,
  mockUsers,
  mockHandovers,
  mockIdleRecords,
  mockKPI,
} from '@/lib/mock-data';
import type { HandoverType, HandoverTrigger, Ticket } from '@/lib/types';

// shadcn/ui
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

// lucide-react
import {
  ShieldAlert,
  ArrowRightLeft,
  AlertTriangle,
  Shield,
  Clock,
  UserX,
  UserCheck,
  Zap,
  RotateCcw,
  Ban,
  Heart,
  ChevronRight,
  FileText,
  Send,
  XCircle,
  CheckCircle2,
  Layers,
  TestTube2,
  GitPullRequest,
  ArrowRight,
} from 'lucide-react';

// ============================================================
// Helpers
// ============================================================

const handoverTypeLabels: Record<HandoverType, string> = {
  co_assignee: 'Co-Assignee',
  double_job: 'Double Job',
  force_reassign: 'Force Reassign',
};

const handoverTypeColors: Record<HandoverType, string> = {
  co_assignee: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  double_job: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
  force_reassign: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
};

const triggerLabels: Record<HandoverTrigger, string> = {
  illness: 'Sakit',
  emergency: 'Darurat',
  blocker: 'Blocker',
  long_absence: 'Absen Panjang',
  resignation: 'Resignasi',
  qa_overload: 'QA Overload',
};

const triggerColors: Record<HandoverTrigger, string> = {
  illness: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  emergency: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  blocker: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  long_absence: 'bg-slate-100 text-slate-700 dark:bg-slate-800/40 dark:text-slate-300',
  resignation: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  qa_overload: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ============================================================
// Sub-Components
// ============================================================

/** 1. Instant Handover (Substitusi Instan) Panel */
function InstantHandoverPanel() {
  return (
    <Card className="border-emerald-200 dark:border-emerald-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <Zap className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-emerald-900 dark:text-emerald-100">
              Substitusi Instan
            </CardTitle>
            <CardDescription>Instant Handover — Sprint tetap berjalan</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Principle */}
        <Alert className="border-emerald-300 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30">
          <Shield className="size-4 text-emerald-600 dark:text-emerald-400" />
          <AlertDescription className="text-sm">
            <span className="font-semibold text-emerald-800 dark:text-emerald-200">
              Prinsip Timebox:
            </span>{' '}
            Sprint tidak akan dihentikan atau ditunda. Handover dilakukan secara instan tanpa
            menunggu proses birokrasi.
          </AlertDescription>
        </Alert>

        {/* Procedure */}
        <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-3 dark:border-teal-800/40 dark:bg-teal-950/20">
          <p className="text-sm font-medium text-teal-800 dark:text-teal-200">
            📋 Prosedur: Bebas birokrasi
          </p>
          <p className="mt-1 text-xs text-teal-700 dark:text-teal-300">
            Tidak wajib lampiran surat dokter. Cukup konfirmasi dari karyawan atau persetujuan Team
            Lead.
          </p>
        </div>

        {/* Two Scenarios */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Skenario 1 - Internal */}
          <div className="rounded-lg border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-emerald-100/30 p-4 dark:from-emerald-950/30 dark:to-emerald-900/10 dark:border-emerald-800/40">
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">Skenario 1</Badge>
              <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                Internal
              </span>
            </div>
            <div className="flex items-start gap-2 mt-2">
              <ArrowRightLeft className="size-4 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  Co-Assignee dari Tim Sama
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                  Ketua Tim langsung menunjuk Co-Assignee dari anggota tim yang sama. Proses instan,
                  tidak perlu eskalasi.
                </p>
              </div>
            </div>
          </div>

          {/* Skenario 2 - External */}
          <div className="rounded-lg border border-teal-200 bg-gradient-to-br from-teal-50/80 to-teal-100/30 p-4 dark:from-teal-950/30 dark:to-teal-900/10 dark:border-teal-800/40">
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-teal-600 text-white hover:bg-teal-700">Skenario 2</Badge>
              <span className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                External
              </span>
            </div>
            <div className="flex items-start gap-2 mt-2">
              <ArrowRightLeft className="size-4 text-teal-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-teal-800 dark:text-teal-200">
                  Double Job dari Tim Lain
                </p>
                <p className="text-xs text-teal-700 dark:text-teal-300 mt-1">
                  Ketua Tim mengeskalasi ke HRD. Karyawan dari tim lain di-assign sebagai Double Job
                  untuk menyelesaikan tiket.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** 2. Emergency Handover (Force Reassign) Panel */
function EmergencyHandoverPanel({
  isTeamLead,
}: {
  isTeamLead: boolean;
}) {
  const [selectedAbsent, setSelectedAbsent] = useState<string | null>(null);
  const [reassignTo, setReassignTo] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Find employees with no in-progress tickets (potential absent)
  const absentEmployees = useMemo(() => {
    const inProgressByAssignee: Record<string, Ticket[]> = {};
    mockTickets
      .filter((t) => t.status === 'in_progress')
      .forEach((t) => {
        if (!inProgressByAssignee[t.assigneeId]) inProgressByAssignee[t.assigneeId] = [];
        inProgressByAssignee[t.assigneeId].push(t);
      });

    return mockUsers
      .filter((u) => u.role === 'karyawan' && inProgressByAssignee[u.id])
      .map((u) => ({
        user: u,
        tickets: inProgressByAssignee[u.id],
      }));
  }, []);

  // Pending tickets of selected absent employee
  const pendingTickets = useMemo(() => {
    if (!selectedAbsent) return [];
    return mockTickets.filter(
      (t) => t.assigneeId === selectedAbsent && t.status !== 'done' && t.status !== 'in_review'
    );
  }, [selectedAbsent]);

  // Idle developers for reassignment
  const idleDevs = useMemo(() => {
    return mockIdleRecords
      .filter((r) => r.status === 'idle')
      .map((r) => mockUsers.find((u) => u.id === r.userId))
      .filter(Boolean) as typeof mockUsers;
  }, []);

  const selectedAbsentUser = mockUsers.find((u) => u.id === selectedAbsent);
  const selectedReplacement = mockUsers.find((u) => u.id === reassignTo);

  return (
    <Card className="border-amber-200 dark:border-amber-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-amber-100 dark:bg-amber-900/40">
            <ShieldAlert className="size-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-amber-900 dark:text-amber-100">
              Force Reassign (Tarik Paksa)
            </CardTitle>
            <CardDescription>Emergency Handover — Absen panjang / Resignasi</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Authority info */}
        <Alert className="border-amber-300 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/30">
          <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-sm">
            <span className="font-semibold text-amber-800 dark:text-amber-200">
              Wewenang Team Lead:
            </span>{' '}
            Tarik Paksa (Force Reassign) — Team Lead dapat memindahkan semua tiket karyawan yang
            absen ke developer lain tanpa persetujuan karyawan absen.
          </AlertDescription>
        </Alert>

        {!isTeamLead ? (
          <p className="text-sm text-muted-foreground italic">
            Fitur ini hanya tersedia untuk Team Lead.
          </p>
        ) : (
          <>
            {/* Select absent employee */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Karyawan Absen / Resignasi</Label>
              <Select
                value={selectedAbsent ?? ''}
                onValueChange={(v) => {
                  setSelectedAbsent(v);
                  setReassignTo('');
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih karyawan yang abs(enti)..." />
                </SelectTrigger>
                <SelectContent>
                  {absentEmployees.map(({ user }) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} — {user.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Pending tickets */}
            {selectedAbsent && pendingTickets.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Tiket Pending ({pendingTickets.length})
                </Label>
                <ScrollArea className="max-h-40">
                  <div className="space-y-2 pr-2">
                    {pendingTickets.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50/50 p-2 text-xs dark:border-slate-700 dark:bg-slate-900/30"
                      >
                        <Badge
                          variant="outline"
                          className={
                            t.priority === 'critical'
                              ? 'border-red-300 text-red-600'
                              : t.priority === 'high'
                                ? 'border-orange-300 text-orange-600'
                                : 'border-slate-300 text-slate-600'
                          }
                        >
                          {t.priority}
                        </Badge>
                        <span className="flex-1 truncate">{t.title}</span>
                        <Badge variant="secondary" className="text-[10px]">
                          {t.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Select replacement */}
            {selectedAbsent && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Reassign ke (Developer Idle)</Label>
                {idleDevs.length > 0 ? (
                  <Select value={reassignTo} onValueChange={setReassignTo}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih developer pengganti..." />
                    </SelectTrigger>
                    <SelectContent>
                      {idleDevs.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} — {u.position}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="size-3" />
                    Tidak ada developer idle tersedia. Eskalasi ke HRD.
                  </p>
                )}
              </div>
            )}

            {/* Force Reassign Button */}
            {selectedAbsent && reassignTo && (
              <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                    <RotateCcw className="size-4 mr-2" />
                    Tarik Paksa — Force Reassign
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                      <ShieldAlert className="size-5" />
                      Konfirmasi Force Reassign
                    </DialogTitle>
                    <DialogDescription>
                      Tindakan ini akan memindahkan semua tiket dari karyawan absen ke developer
                      pengganti.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    {/* Impact assessment */}
                    <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-800/40 dark:bg-amber-950/20">
                      <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-2">
                        Dampak:
                      </p>
                      <ul className="space-y-1 text-xs text-amber-700 dark:text-amber-300">
                        <li className="flex items-center gap-1.5">
                          <ChevronRight className="size-3" />
                          {pendingTickets.length} tiket akan dipindahkan
                        </li>
                        <li className="flex items-center gap-1.5">
                          <ChevronRight className="size-3" />
                          Dari: <span className="font-medium">{selectedAbsentUser?.name}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <ChevronRight className="size-3" />
                          Ke: <span className="font-medium">{selectedReplacement?.name}</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <ChevronRight className="size-3" />
                          KPI {selectedAbsentUser?.name} tidak terdampang (diproteksi untuk sakit)
                        </li>
                      </ul>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-slate-200 dark:bg-slate-700 text-xs">
                          {selectedAbsentUser?.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <ArrowRightLeft className="size-4 text-amber-500" />
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-emerald-200 dark:bg-emerald-800 text-xs">
                          {selectedReplacement?.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">
                        <span className="font-medium">{selectedAbsentUser?.name}</span>
                        {' → '}
                        <span className="font-medium">{selectedReplacement?.name}</span>
                      </span>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                      Batal
                    </Button>
                    <Button
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                      onClick={() => setConfirmOpen(false)}
                    >
                      <RotateCcw className="size-4 mr-2" />
                      Konfirmasi Force Reassign
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** 3. WIP Limit Panel */
function WIPLimitPanel() {
  const kanbanProjects = useMemo(
    () => mockProjects.filter((p) => p.methodology === 'kanban' && p.status === 'active'),
    []
  );

  const wipData = useMemo(() => {
    return kanbanProjects.map((p) => {
      const readyForQA = mockTickets.filter(
        (t) => t.projectId === p.id && t.status === 'ready_for_qa'
      ).length;
      const wipLimit = p.wipLimit ?? 3;
      const isExceeded = readyForQA >= wipLimit;
      const isWarning = readyForQA >= wipLimit * 0.75;
      return { project: p, readyForQA, wipLimit, isExceeded, isWarning };
    });
  }, [kanbanProjects]);

  return (
    <Card className="border-teal-200 dark:border-teal-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Layers className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-teal-900 dark:text-teal-100">
              WIP Limit Monitor
            </CardTitle>
            <CardDescription>Work In Progress — Kolom Ready for QA</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {wipData.length === 0 ? (
          <p className="text-sm text-muted-foreground">Tidak ada proyek Kanban aktif.</p>
        ) : (
          wipData.map(({ project, readyForQA, wipLimit, isExceeded, isWarning }) => (
            <div
              key={project.id}
              className={`rounded-lg border p-4 ${
                isExceeded
                  ? 'border-red-300 bg-red-50/40 dark:border-red-800/40 dark:bg-red-950/20'
                  : isWarning
                    ? 'border-amber-300 bg-amber-50/40 dark:border-amber-800/40 dark:bg-amber-950/20'
                    : 'border-teal-200 bg-teal-50/30 dark:border-teal-800/30 dark:bg-teal-950/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{project.name}</span>
                  {isExceeded && (
                    <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                      <AlertTriangle className="size-3 mr-1" />
                      Limit Terlampaui
                    </Badge>
                  )}
                  {!isExceeded && isWarning && (
                    <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                      Mendekati Limit
                    </Badge>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={
                    isExceeded
                      ? 'border-red-300 text-red-600'
                      : 'border-teal-300 text-teal-600'
                  }
                >
                  {readyForQA} / {wipLimit}
                </Badge>
              </div>

              {/* Progress bar */}
              <Progress
                value={Math.min((readyForQA / wipLimit) * 100, 100)}
                className={`h-2 ${
                  isExceeded
                    ? '[&>div]:bg-red-500'
                    : isWarning
                      ? '[&>div]:bg-amber-500'
                      : '[&>div]:bg-teal-500'
                }`}
              />

              {isExceeded && (
                <div className="mt-3 space-y-1">
                  <p className="text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1">
                    <Ban className="size-3" />
                    Developer tidak bisa menarik tiket baru dari To Do
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                    <ChevronRight className="size-3" />
                    Bantu Peer Testing atau selesaikan Utang Teknis
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

/** 4. Handover History */
function HandoverHistoryPanel() {
  return (
    <Card className="border-emerald-200 dark:border-emerald-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <ArrowRightLeft className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-emerald-900 dark:text-emerald-100">
              Riwayat Handover
            </CardTitle>
            <CardDescription>Catatan penyerahan tiket antar karyawan</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {mockHandovers.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada riwayat handover.</p>
        ) : (
          <ScrollArea className="max-h-80">
            <div className="space-y-3 pr-2">
              {mockHandovers.map((h) => {
                const fromUser = mockUsers.find((u) => u.id === h.fromUserId);
                const toUser = mockUsers.find((u) => u.id === h.toUserId);
                return (
                  <div
                    key={h.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium truncate">{h.ticketTitle}</p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(h.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px] bg-slate-200 dark:bg-slate-700">
                          {fromUser?.avatar ?? '?'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{h.fromUserName}</span>
                      <ArrowRightLeft className="size-3 text-emerald-500" />
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px] bg-emerald-200 dark:bg-emerald-800">
                          {toUser?.avatar ?? '?'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{h.toUserName}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={`text-[10px] ${handoverTypeColors[h.type]}`}>
                        {handoverTypeLabels[h.type]}
                      </Badge>
                      <Badge className={`text-[10px] ${triggerColors[h.trigger]}`}>
                        {triggerLabels[h.trigger]}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

/** 5. Sickness Protection Panel */
function SicknessProtectionPanel() {
  const illnessHandovers = mockHandovers.filter((h) => h.trigger === 'illness');

  // Check KPI protection for employees who had illness handovers
  const protectedEmployees = useMemo(() => {
    return illnessHandovers.map((h) => {
      const kpi = mockKPI.find((k) => k.userId === h.fromUserId);
      const user = mockUsers.find((u) => u.id === h.fromUserId);
      return { handover: h, kpi, user };
    });
  }, []);

  return (
    <Card className="border-rose-200 dark:border-rose-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-rose-100 dark:bg-rose-900/40">
            <Heart className="size-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-rose-900 dark:text-rose-100">
              Proteksi Sakit (KPI Shield)
            </CardTitle>
            <CardDescription>Karyawan sakit tidak mendapatkan penalti KPI</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Principle */}
        <Alert className="border-rose-300 bg-rose-50/60 dark:border-rose-700 dark:bg-rose-950/30">
          <Shield className="size-4 text-rose-600 dark:text-rose-400" />
          <AlertDescription className="text-sm">
            <span className="font-semibold text-rose-800 dark:text-rose-200">
              KPI Protection:
            </span>{' '}
            Karyawan yang sakit tidak mendapatkan penalti pemotongan poin KPI. Tiket yang
            di-handover karena sakit ditandai sebagai &quot;transferred due to illness&quot;.
          </AlertDescription>
        </Alert>

        {protectedEmployees.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada handover karena sakit.
          </p>
        ) : (
          <div className="space-y-3">
            {protectedEmployees.map(({ handover, kpi, user }) => (
              <div
                key={handover.id}
                className="rounded-lg border border-rose-200 bg-rose-50/30 p-3 dark:border-rose-800/30 dark:bg-rose-950/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-[10px] bg-rose-200 dark:bg-rose-800">
                        {user?.avatar ?? '?'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{handover.fromUserName}</span>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-[10px]">
                    <Shield className="size-3 mr-1" />
                    KPI Diproteksi
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-1">
                  Tiket: <span className="font-medium">{handover.ticketTitle}</span>
                </p>
                <p className="text-xs text-muted-foreground mb-2 italic">
                  transferred due to illness
                </p>
                {kpi && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-600 dark:text-slate-400">
                      KPI: <span className="font-semibold text-emerald-600">{kpi.totalScore}</span>
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      Completion: <span className="font-semibold">{kpi.completionRate}%</span>
                    </span>
                    <Badge
                      variant="outline"
                      className="border-emerald-300 text-emerald-600 text-[10px]"
                    >
                      <CheckCircle2 className="size-3 mr-1" />
                      No Penalty
                    </Badge>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** 6. New Handover Form (Team Lead) */
function NewHandoverForm() {
  const [selectedTicket, setSelectedTicket] = useState('');
  const [reason, setReason] = useState<HandoverTrigger | ''>('');
  const [replacementId, setReplacementId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Tickets that can be handed over (not done, not in_review)
  const handoverableTickets = useMemo(
    () =>
      mockTickets.filter(
        (t) => t.status !== 'done' && t.status !== 'in_review'
      ),
    []
  );

  const selectedTicketData = mockTickets.find((t) => t.id === selectedTicket);

  // Auto-determine type based on replacement's team membership
  const { handoverType, scenarioLabel } = useMemo(() => {
    if (!selectedTicketData || !replacementId) {
      return { handoverType: null, scenarioLabel: '' };
    }
    const project = mockProjects.find((p) => p.id === selectedTicketData.projectId);
    if (project?.memberIds.includes(replacementId)) {
      return { handoverType: 'co_assignee' as HandoverType, scenarioLabel: 'Internal (Co-Assignee)' };
    }
    return { handoverType: 'double_job' as HandoverType, scenarioLabel: 'External (Double Job)' };
  }, [selectedTicketData, replacementId]);

  // Available replacement employees (not the current assignee)
  const replacementOptions = useMemo(() => {
    if (!selectedTicketData) return [];
    return mockUsers
      .filter(
        (u) =>
          u.role === 'karyawan' &&
          u.id !== selectedTicketData.assigneeId
      )
      .map((u) => {
        const project = mockProjects.find((p) => p.id === selectedTicketData.projectId);
        const isInternal = project?.memberIds.includes(u.id);
        return { user: u, isInternal };
      });
  }, [selectedTicketData]);

  const canSubmit = selectedTicket && reason && replacementId;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSelectedTicket('');
      setReason('');
      setReplacementId('');
      setNotes('');
    }, 2000);
  };

  return (
    <Card className="border-teal-200 dark:border-teal-800/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Send className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-teal-900 dark:text-teal-100">
              Form Handover Baru
            </CardTitle>
            <CardDescription>Buat penyerahan tiket — Team Lead</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <CheckCircle2 className="size-10 text-emerald-500" />
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
              Handover berhasil diajukan!
            </p>
            <p className="text-xs text-muted-foreground">
              Menunggu persetujuan...
            </p>
          </div>
        ) : (
          <>
            {/* Select ticket */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tiket yang Di-handover</Label>
              <Select value={selectedTicket} onValueChange={(v) => { setSelectedTicket(v); setReplacementId(''); }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih tiket..." />
                </SelectTrigger>
                <SelectContent>
                  {handoverableTickets.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title} ({t.assigneeName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTicketData && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Assignee: <span className="font-medium">{selectedTicketData.assigneeName}</span></span>
                  <Badge variant="outline" className="text-[10px]">{selectedTicketData.status.replace('_', ' ')}</Badge>
                </div>
              )}
            </div>

            {/* Select reason */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Alasan Handover</Label>
              <Select value={reason} onValueChange={(v) => setReason(v as HandoverTrigger)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih alasan..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="illness">
                    <span className="flex items-center gap-1.5">
                      <Heart className="size-3 text-rose-500" /> Sakit
                    </span>
                  </SelectItem>
                  <SelectItem value="emergency">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="size-3 text-orange-500" /> Darurat
                    </span>
                  </SelectItem>
                  <SelectItem value="blocker">
                    <span className="flex items-center gap-1.5">
                      <Ban className="size-3 text-amber-500" /> Blocker
                    </span>
                  </SelectItem>
                  <SelectItem value="long_absence">
                    <span className="flex items-center gap-1.5">
                      <UserX className="size-3 text-slate-500" /> Absen Panjang
                    </span>
                  </SelectItem>
                  <SelectItem value="qa_overload">
                    <span className="flex items-center gap-1.5">
                      <TestTube2 className="size-3 text-amber-500" /> QA Overload
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Auto-determined type indicator */}
            {handoverType && (
              <div className={`rounded-md border p-3 ${
                handoverType === 'co_assignee'
                  ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/20'
                  : 'border-teal-300 bg-teal-50/50 dark:border-teal-700 dark:bg-teal-950/20'
              }`}>
                <p className="text-xs font-medium flex items-center gap-1.5">
                  <Zap className="size-3" />
                  Sistem menentukan: <Badge className={`text-[10px] ml-1 ${handoverType === 'co_assignee' ? 'bg-emerald-600' : 'bg-teal-600'} text-white`}>{scenarioLabel}</Badge>
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {handoverType === 'co_assignee'
                    ? 'Pengganti dari tim yang sama — proses instan oleh Ketua Tim'
                    : 'Pengganti dari tim lain — eskalasi ke HRD untuk Double Job'}
                </p>
              </div>
            )}

            {/* Select replacement */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Karyawan Pengganti</Label>
              {replacementOptions.length > 0 ? (
                <Select value={replacementId} onValueChange={setReplacementId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih pengganti..." />
                  </SelectTrigger>
                  <SelectContent>
                    {replacementOptions.map(({ user, isInternal }) => (
                      <SelectItem key={user.id} value={user.id}>
                        <span className="flex items-center gap-1.5">
                          {user.name}
                          <Badge
                            className={`text-[9px] px-1 ${
                              isInternal
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300'
                            }`}
                          >
                            {isInternal ? 'Internal' : 'External'}
                          </Badge>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-xs text-muted-foreground">Pilih tiket terlebih dahulu.</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Catatan (opsional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan tambahan untuk handover..."
                className="min-h-[60px]"
              />
            </div>

            <Separator />

            {/* Submit */}
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              <Send className="size-4 mr-2" />
              Ajukan Handover
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================
// Main Module
// ============================================================

export function ExceptionsModule() {
  const { currentUser } = useAppStore();
  const role = currentUser?.role ?? 'karyawan';
  const isTeamLead = currentUser?.isTeamLead ?? false;
  const isHRD = role === 'hrd';

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
          <ShieldAlert className="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-emerald-900 dark:text-emerald-100">
            Manajemen Skenario Pengecualian & Mitigasi Risiko
          </h2>
          <p className="text-sm text-muted-foreground">
            Handover tiket, proteksi KPI, dan WIP limit management
          </p>
        </div>
      </div>

      {/* Top row: Instant Handover + Emergency Handover */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InstantHandoverPanel />
        <EmergencyHandoverPanel isTeamLead={isTeamLead || isHRD} />
      </div>

      {/* Middle row: WIP Limit + Sickness Protection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WIPLimitPanel />
        <SicknessProtectionPanel />
      </div>

      {/* Bottom row: Handover History + New Handover Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HandoverHistoryPanel />
        {(isTeamLead || isHRD) && <NewHandoverForm />}
        {!isTeamLead && !isHRD && (
          <Card className="border-slate-200 dark:border-slate-700">
            <CardContent className="flex flex-col items-center justify-center py-8 gap-2">
              <UserCheck className="size-8 text-slate-400" />
              <p className="text-sm text-muted-foreground text-center">
                Form Handover hanya tersedia untuk Team Lead dan HRD.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* QA Overload Handover Scenario */}
      <Card className="border-amber-200 dark:border-amber-800/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-9 rounded-lg bg-amber-100 dark:bg-amber-900/40">
              <TestTube2 className="size-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <CardTitle className="text-lg text-amber-900 dark:text-amber-100">
                Skenario QA Overload Handover
              </CardTitle>
              <CardDescription>QA Sakit/Overload → Double Job QA</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Scenario Flow */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50/60 to-amber-100/20 dark:from-amber-950/20 dark:to-amber-900/5 dark:border-amber-800/30">
            <div className="flex items-center gap-2">
              <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 text-xs">
                <Heart className="size-3 mr-0.5" />
                QA Sakit
              </Badge>
              <span className="text-sm text-muted-foreground">atau</span>
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-xs">
                <AlertTriangle className="size-3 mr-0.5" />
                QA Overload
              </Badge>
            </div>
            <ArrowRight className="size-5 text-amber-500 hidden sm:block" />
            <div className="flex items-center gap-2">
              <ArrowRight className="size-4 text-amber-500 sm:hidden" />
              <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300 text-xs">
                <Zap className="size-3 mr-0.5" />
                Double Job QA
              </Badge>
            </div>
          </div>

          {/* Explanation */}
          <Alert className="border-amber-300 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/30">
            <TestTube2 className="size-4 text-amber-600 dark:text-amber-400" />
            <AlertDescription className="text-sm">
              <span className="font-semibold text-amber-800 dark:text-amber-200">
                QA Overload Trigger:
              </span>{' '}
              HRD menarik QA dari proyek B yang sedang Idle untuk membantu sebagai Double Job QA di proyek A. Mekanisme ini memastikan Sprint tetap dapat ditutup tepat waktu meskipun tim QA kelelahan.
            </AlertDescription>
          </Alert>

          {/* Existing QA Overload handovers */}
          {(() => {
            const qaOverloadHandovers = mockHandovers.filter(h => h.trigger === 'qa_overload');
            if (qaOverloadHandovers.length === 0) return null;
            return (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Riwayat Handover QA Overload:</p>
                {qaOverloadHandovers.map(h => {
                  const fromUser = mockUsers.find(u => u.id === h.fromUserId);
                  const toUser = mockUsers.find(u => u.id === h.toUserId);
                  return (
                    <div key={h.id} className="flex items-center gap-2 p-2 rounded-lg border border-amber-200/50 dark:border-amber-800/30 bg-amber-50/20 dark:bg-amber-950/5 text-xs">
                      <Avatar className="size-5">
                        <AvatarFallback className="text-[8px] bg-amber-100 dark:bg-amber-900/40">{fromUser?.avatar}</AvatarFallback>
                      </Avatar>
                      <span>{h.fromUserName}</span>
                      <ArrowRightLeft className="size-3 text-amber-500" />
                      <Avatar className="size-5">
                        <AvatarFallback className="text-[8px] bg-emerald-100 dark:bg-emerald-900/40">{toUser?.avatar}</AvatarFallback>
                      </Avatar>
                      <span>{h.toUserName}</span>
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-[10px]">QA Overload</Badge>
                      <span className="text-muted-foreground">{formatDate(h.createdAt)}</span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Pull System Enforcement */}
      <Card className="border-teal-200 dark:border-teal-800/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <GitPullRequest className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg text-teal-900 dark:text-teal-100">
              Pull System Enforcement
            </CardTitle>
            <CardDescription>Tiket tidak otomatis menjadi milik pembuat</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Key Principle */}
          <Alert className="border-teal-300 bg-teal-50/60 dark:border-teal-700 dark:bg-teal-950/30">
            <GitPullRequest className="size-4 text-teal-600 dark:text-teal-400" />
            <AlertDescription className="text-sm">
              <span className="font-semibold text-teal-800 dark:text-teal-200">
                Prinsip Pull System:
              </span>{' '}
              Meskipun Developer A membuat tiket baru di To Do List, tiket tersebut tidak otomatis menjadi miliknya. Tiket masuk ke antrean To Do List umum dan baru resmi diampu saat ada Developer yang menariknya (Pull).
            </AlertDescription>
          </Alert>

          {/* Flow Explanation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-teal-200 bg-teal-50/30 p-3 dark:border-teal-800/30 dark:bg-teal-950/10">
              <div className="flex items-center gap-1.5 mb-2">
                <Badge className="bg-teal-600 text-white text-[10px]">1</Badge>
                <span className="text-xs font-semibold text-teal-800 dark:text-teal-200">Developer Buat Tiket</span>
              </div>
              <p className="text-xs text-teal-700 dark:text-teal-300">
                Developer membuat sub-tugas teknis. Tiket masuk ke To Do List umum.
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/30 p-3 dark:border-emerald-800/30 dark:bg-emerald-950/10">
              <div className="flex items-center gap-1.5 mb-2">
                <Badge className="bg-emerald-600 text-white text-[10px]">2</Badge>
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">Developer Pull Tiket</span>
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Developer lain atau yang sama menarik tiket dari antrean. Tiket resmi diampu.
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/30 p-3 dark:border-amber-800/30 dark:bg-amber-950/10">
              <div className="flex items-center gap-1.5 mb-2">
                <Badge className="bg-amber-600 text-white text-[10px]">3</Badge>
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">WIP Limit Dijaga</span>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Developer tidak bisa Pull jika WIP limit tercapai. Bantu Peer Testing atau Utang Teknis.
              </p>
            </div>
          </div>

          {/* Key Points */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/30 p-3 dark:border-slate-700 dark:bg-slate-900/20 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Poin Penting:</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex items-start gap-1.5">
                <ChevronRight className="size-3 mt-0.5 shrink-0 text-teal-500" />
                <span>Tidak ada <span className="font-semibold">auto-assign</span> — tiket baru selalu masuk antrean umum</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight className="size-3 mt-0.5 shrink-0 text-teal-500" />
                <span>Pull mencegah <span className="font-semibold">cherry-picking</span> dan memastikan distribusi beban kerja adil</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ChevronRight className="size-3 mt-0.5 shrink-0 text-teal-500" />
                <span>WIP limit dijalankan secara ketat — tidak ada pengecualian</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
