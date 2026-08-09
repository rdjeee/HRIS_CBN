'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import {
  mockDoubleJobs,
  mockIdleRecords,
  mockProjects,
  mockTickets,
  mockUsers,
  mockKPI,
} from '@/lib/mock-data';
import type { DoubleJob, DoubleJobStatus, DoubleJobType } from '@/lib/types';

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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

import {
  GitMerge,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  Shield,
  ArrowRight,
  Plus,
  Zap,
  FileText,
  Loader2,
  UserCheck,
  Briefcase,
  TrendingUp,
  TestTube2,
  Code2,
  Flame,
} from 'lucide-react';

// ============================================================
// Helper: Status badge for Double Job
// ============================================================
// ============================================================
// Helper: Type badge for Double Job
// ============================================================
function DoubleJobTypeBadge({ type }: { type: DoubleJobType }) {
  if (type === 'developer') {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
        <Code2 className="size-3 mr-0.5" />
        Developer
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 border-amber-200 dark:border-amber-800">
      <TestTube2 className="size-3 mr-0.5" />
      QA
    </Badge>
  );
}

function DoubleJobStatusBadge({ status }: { status: DoubleJobStatus }) {
  const config: Record<DoubleJobStatus, { label: string; className: string }> = {
    requested: { label: 'Diminta', className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
    approved: { label: 'Disetujui', className: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300 border-teal-200 dark:border-teal-800' },
    active: { label: 'Aktif', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
    completed: { label: 'Selesai', className: 'bg-slate-100 text-slate-800 dark:bg-slate-800/30 dark:text-slate-300 border-slate-200 dark:border-slate-700' },
    rejected: { label: 'Ditolak', className: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
  };
  const c = config[status];
  return <Badge variant="outline" className={c.className}>{c.label}</Badge>;
}

// ============================================================
// Helper: Idle status badge
// ============================================================
function IdleStatusBadge({ status }: { status: 'idle' | 'busy' | 'double_job' }) {
  const config = {
    idle: { label: 'Idle', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
    busy: { label: 'Busy', className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
    double_job: { label: 'Double Job', className: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
  };
  const c = config[status];
  return <Badge variant="outline" className={c.className}>{c.label}</Badge>;
}

// ============================================================
// Helper: format date
// ============================================================
function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

// ============================================================
// Main Component
// ============================================================
export function DoubleJobModule() {
  const { currentUser } = useAppStore();
  const role = currentUser?.role || 'karyawan';
  const isHRD = role === 'hrd';
  const isKaryawan = role === 'karyawan';

  // Local state for double jobs (to allow approve/reject)
  const [doubleJobs, setDoubleJobs] = useState<DoubleJob[]>(mockDoubleJobs);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedTargetProjectId, setSelectedTargetProjectId] = useState('');
  const [selectedDJType, setSelectedDJType] = useState<DoubleJobType>('developer');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [processingAction, setProcessingAction] = useState<string | null>(null);

  // Derived data
  const activeDoubleJobs = useMemo(() => doubleJobs.filter(dj => dj.status === 'active'), [doubleJobs]);
  const pendingRequests = useMemo(() => doubleJobs.filter(dj => dj.status === 'requested'), [doubleJobs]);
  const totalKPIBonus = useMemo(() => doubleJobs.filter(dj => dj.status === 'active').reduce((sum, dj) => sum + dj.kpiBonusPoints, 0), [doubleJobs]);

  // Idle employees for request selection
  const idleEmployees = useMemo(() => {
    return mockIdleRecords
      .filter(ir => ir.status === 'idle')
      .map(ir => mockUsers.find(u => u.id === ir.userId))
      .filter(Boolean);
  }, []);

  // Active projects for target selection
  const activeProjects = useMemo(() => mockProjects.filter(p => p.status === 'active'), []);

  // Technical debt tickets
  const techDebtTickets = useMemo(() => mockTickets.filter(t => t.type === 'technical_debt'), []);

  // My double job assignments (for karyawan view)
  const myDoubleJobs = useMemo(() => {
    if (!currentUser) return [];
    return doubleJobs.filter(dj => dj.employeeId === currentUser.id);
  }, [doubleJobs, currentUser]);

  const myKPIBonus = useMemo(() => myDoubleJobs.filter(dj => dj.status === 'active').reduce((sum, dj) => sum + dj.kpiBonusPoints, 0), [myDoubleJobs]);

  // Find user's idle record
  const myIdleRecord = useMemo(() => {
    if (!currentUser) return null;
    return mockIdleRecords.find(ir => ir.userId === currentUser.id) || null;
  }, [currentUser]);

  // Handle approve
  const handleApprove = (djId: string) => {
    setProcessingAction(djId);
    setTimeout(() => {
      setDoubleJobs(prev => prev.map(dj =>
        dj.id === djId ? { ...dj, status: 'active' as DoubleJobStatus, approvedById: currentUser?.id, approvedByName: currentUser?.name } : dj
      ));
      setProcessingAction(null);
    }, 800);
  };

  // Handle reject
  const handleReject = (djId: string) => {
    setProcessingAction(djId);
    setTimeout(() => {
      setDoubleJobs(prev => prev.map(dj =>
        dj.id === djId ? { ...dj, status: 'rejected' as DoubleJobStatus } : dj
      ));
      setProcessingAction(null);
    }, 800);
  };

  // Calculate KPI bonus for new request
  const calculateKPIBonus = (employeeId: string, targetProjectId: string) => {
    const project = mockProjects.find(p => p.id === targetProjectId);
    const kpi = mockKPI.find(k => k.userId === employeeId);
    // Bonus based on project urgency and employee performance
    let bonus = 5; // base
    if (project) {
      const daysToDeadline = Math.max(0, Math.ceil((new Date(project.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
      if (daysToDeadline < 14) bonus += 3; // urgent
      if (daysToDeadline < 7) bonus += 2; // very urgent
    }
    if (kpi && kpi.totalScore >= 90) bonus += 2; // high performer
    return bonus;
  };

  // Get source project for employee
  const getSourceProject = (employeeId: string) => {
    const user = mockUsers.find(u => u.id === employeeId);
    if (user?.isTeamLead && user.leadProjectId) {
      return mockProjects.find(p => p.id === user.leadProjectId);
    }
    // Find first project the employee belongs to
    return mockProjects.find(p => p.memberIds.includes(employeeId));
  };

  // Handle request submission
  const handleRequestSubmit = () => {
    if (!selectedEmployeeId || !selectedTargetProjectId) return;
    const employee = mockUsers.find(u => u.id === selectedEmployeeId);
    const targetProject = mockProjects.find(p => p.id === selectedTargetProjectId);
    const sourceProject = getSourceProject(selectedEmployeeId);
    if (!employee || !targetProject || !sourceProject) return;

    const kpiBonus = calculateKPIBonus(selectedEmployeeId, selectedTargetProjectId);
    const newDJ: DoubleJob = {
      id: `dj${Date.now()}`,
      employeeId: employee.id,
      employeeName: employee.name,
      sourceProjectId: sourceProject.id,
      sourceProjectName: sourceProject.name,
      targetProjectId: targetProject.id,
      targetProjectName: targetProject.name,
      status: 'requested',
      type: selectedDJType,
      kpiBonusPoints: kpiBonus,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setDoubleJobs(prev => [...prev, newDJ]);
    setConfirmDialogOpen(false);
    setRequestDialogOpen(false);
    setSelectedEmployeeId('');
    setSelectedTargetProjectId('');
    setSelectedDJType('developer');
  };

  // ============================================================
  // RENDER: HRD View
  // ============================================================
  if (isHRD) {
    return (
      <div className="space-y-6 p-1">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                  <GitMerge className="size-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Double Job Aktif</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">{activeDoubleJobs.length}</p>
              <p className="text-xs text-muted-foreground mt-1">karyawan dengan penugasan ganda</p>
            </CardContent>
          </Card>

          <Card className="border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50/50 to-orange-50/30 dark:from-amber-950/20 dark:to-orange-950/10">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-10 rounded-lg bg-amber-100 dark:bg-amber-900/40">
                  <Clock className="size-5 text-amber-600 dark:text-amber-400" />
                </div>
                <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300">Permintaan Pending</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-amber-900 dark:text-amber-100">{pendingRequests.length}</p>
              <p className="text-xs text-muted-foreground mt-1">menunggu persetujuan</p>
            </CardContent>
          </Card>

          <Card className="border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50/50 to-cyan-50/30 dark:from-teal-950/20 dark:to-cyan-950/10">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-10 rounded-lg bg-teal-100 dark:bg-teal-900/40">
                  <Award className="size-5 text-teal-600 dark:text-teal-400" />
                </div>
                <CardTitle className="text-sm font-medium text-teal-700 dark:text-teal-300">Total KPI Bonus</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-teal-900 dark:text-teal-100">{totalKPIBonus}</p>
              <p className="text-xs text-muted-foreground mt-1">poin bonus terdistribusi</p>
            </CardContent>
          </Card>
        </div>

        {/* Double Job Records List */}
        <Card className="border-emerald-200/50 dark:border-emerald-800/50">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
                  <GitMerge className="size-5" />
                  Daftar Double Job
                </CardTitle>
                <CardDescription>Semua catatan penugasan ganda karyawan</CardDescription>
              </div>
              <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Plus className="size-4 mr-1" />
                    Ajukan Double Job
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-emerald-900 dark:text-emerald-100">
                      <GitMerge className="size-5" />
                      Ajukan Double Job Baru
                    </DialogTitle>
                    <DialogDescription>Pilih karyawan idle dan proyek target untuk penugasan ganda</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="space-y-2">
                      <Label className="text-emerald-700 dark:text-emerald-300">Karyawan (Idle)</Label>
                      <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pilih karyawan idle..." />
                        </SelectTrigger>
                        <SelectContent>
                          {idleEmployees.map(emp => emp && (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.name} — {emp.position}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {idleEmployees.length === 0 && (
                        <p className="text-xs text-muted-foreground italic">Tidak ada karyawan idle saat ini</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-emerald-700 dark:text-emerald-300">Tipe Double Job</Label>
                      <Select value={selectedDJType} onValueChange={(v) => setSelectedDJType(v as DoubleJobType)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pilih tipe..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="developer">
                            <span className="flex items-center gap-1.5">
                              <Code2 className="size-3 text-emerald-500" /> Developer
                            </span>
                          </SelectItem>
                          <SelectItem value="qa">
                            <span className="flex items-center gap-1.5">
                              <TestTube2 className="size-3 text-amber-500" /> QA — Support QA agar Sprint tetap dapat ditutup tepat waktu
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-emerald-700 dark:text-emerald-300">Proyek Target</Label>
                      <Select value={selectedTargetProjectId} onValueChange={setSelectedTargetProjectId}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pilih proyek yang butuh bantuan..." />
                        </SelectTrigger>
                        <SelectContent>
                          {activeProjects.map(proj => (
                            <SelectItem key={proj.id} value={proj.id}>
                              {proj.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {selectedEmployeeId && selectedTargetProjectId && (
                      <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">Penilaian Dampak</p>
                        {(() => {
                          const emp = mockUsers.find(u => u.id === selectedEmployeeId);
                          const src = getSourceProject(selectedEmployeeId);
                          const tgt = mockProjects.find(p => p.id === selectedTargetProjectId);
                          const bonus = calculateKPIBonus(selectedEmployeeId, selectedTargetProjectId);
                          const kpi = mockKPI.find(k => k.userId === selectedEmployeeId);
                          return (
                            <>
                              <p className="text-xs text-muted-foreground">Karyawan: <span className="font-medium text-foreground">{emp?.name}</span></p>
                              <p className="text-xs text-muted-foreground">Proyek Asal: <span className="font-medium text-foreground">{src?.name || '—'}</span></p>
                              <p className="text-xs text-muted-foreground">Proyek Target: <span className="font-medium text-foreground">{tgt?.name || '—'}</span></p>
                              <p className="text-xs text-muted-foreground">KPI Saat Ini: <span className="font-medium text-foreground">{kpi?.totalScore || '—'}</span></p>
                              <Separator className="my-2" />
                              <div className="flex items-center gap-2">
                                <Award className="size-4 text-teal-600 dark:text-teal-400" />
                                <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">KPI Bonus: +{bonus} poin</p>
                              </div>
                              {kpi && kpi.burnoutIndex > 40 && (
                                <div className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                                  <AlertTriangle className="size-3" />
                                  Burnout Index tinggi ({kpi.burnoutIndex}) — pertimbangkan penundaan
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => { setRequestDialogOpen(false); setSelectedEmployeeId(''); setSelectedTargetProjectId(''); }}>Batal</Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={!selectedEmployeeId || !selectedTargetProjectId}
                      onClick={() => setConfirmDialogOpen(true)}
                    >
                      Ajukan
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Confirmation Dialog */}
              <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-emerald-900 dark:text-emerald-100">
                      <Shield className="size-5" />
                      Konfirmasi Double Job
                    </DialogTitle>
                    <DialogDescription>Persetujuan teknis diperlukan sebelum penarikan karyawan</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    <Alert className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
                      <AlertTriangle className="size-4 text-amber-600" />
                      <AlertTitle className="text-amber-800 dark:text-amber-200 text-sm">Perhatian</AlertTitle>
                      <AlertDescription className="text-xs text-amber-700 dark:text-amber-300">
                        Koordinasi dan persetujuan teknis dari Ketua Tim proyek asal diperlukan sebelum penarikan terjadi. Target sprint proyek asal tidak boleh terganggu.
                      </AlertDescription>
                    </Alert>
                    {selectedEmployeeId && selectedTargetProjectId && (() => {
                      const emp = mockUsers.find(u => u.id === selectedEmployeeId);
                      const src = getSourceProject(selectedEmployeeId);
                      const tgt = mockProjects.find(p => p.id === selectedTargetProjectId);
                      const bonus = calculateKPIBonus(selectedEmployeeId, selectedTargetProjectId);
                      return (
                        <div className="p-3 rounded-lg bg-muted space-y-1.5">
                          <p className="text-sm"><span className="text-muted-foreground">Karyawan:</span> <span className="font-medium">{emp?.name}</span></p>
                          <p className="text-sm flex items-center gap-1">
                            <span className="text-muted-foreground">Asal:</span>
                            <span className="font-medium">{src?.name}</span>
                            <ArrowRight className="size-3 text-muted-foreground" />
                            <span className="text-muted-foreground">Target:</span>
                            <span className="font-medium">{tgt?.name}</span>
                          </p>
                          <p className="text-sm"><span className="text-muted-foreground">KPI Bonus:</span> <span className="font-semibold text-teal-600 dark:text-teal-400">+{bonus} poin</span></p>
                        </div>
                      );
                    })()}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setConfirmDialogOpen(false)}>Batal</Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleRequestSubmit}>
                      <CheckCircle className="size-4 mr-1" />
                      Konfirmasi & Ajukan
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {doubleJobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <GitMerge className="size-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Belum ada catatan Double Job</p>
              </div>
            ) : (
              <div className="space-y-3">
                {doubleJobs.map(dj => {
                  const employee = mockUsers.find(u => u.id === dj.employeeId);
                  return (
                    <div
                      key={dj.id}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors bg-white dark:bg-slate-900/50"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10 border border-emerald-200 dark:border-emerald-800">
                            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
                              {employee?.avatar || dj.employeeName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{dj.employeeName}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              {dj.sourceProjectName}
                              <ArrowRight className="size-3" />
                              {dj.targetProjectName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <DoubleJobStatusBadge status={dj.status} />
                          <DoubleJobTypeBadge type={dj.type} />
                          <Badge variant="outline" className="bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-300 border-teal-200 dark:border-teal-800 text-xs">
                            <Award className="size-3 mr-1" />
                            +{dj.kpiBonusPoints} KPI
                          </Badge>
                          {dj.approvedByName && (
                            <Badge variant="outline" className="text-xs bg-slate-50 dark:bg-slate-800/50">
                              <UserCheck className="size-3 mr-1" />
                              {dj.approvedByName}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{formatDate(dj.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approval Workflow */}
        <Card className="border-amber-200/50 dark:border-amber-800/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
              <Clock className="size-5" />
              Alur Persetujuan
            </CardTitle>
            <CardDescription>Permintaan Double Job yang menunggu persetujuan</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="size-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Tidak ada permintaan pending</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map(dj => {
                  const sourceProject = mockProjects.find(p => p.id === dj.sourceProjectId);
                  const teamLead = sourceProject ? mockUsers.find(u => u.id === sourceProject.teamLeadId) : null;
                  const employee = mockUsers.find(u => u.id === dj.employeeId);
                  return (
                    <div key={dj.id} className="p-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <Avatar className="size-8 border border-amber-200 dark:border-amber-800">
                              <AvatarFallback className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-medium">
                                {employee?.avatar || dj.employeeName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <p className="font-medium text-sm">{dj.employeeName}</p>
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            {dj.sourceProjectName}
                            <ArrowRight className="size-3" />
                            {dj.targetProjectName}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Award className="size-3 text-teal-600" />
                            KPI Bonus: +{dj.kpiBonusPoints} poin
                          </p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                              disabled={processingAction === dj.id}
                              onClick={() => handleApprove(dj.id)}
                            >
                              {processingAction === dj.id ? <Loader2 className="size-3 mr-1 animate-spin" /> : <CheckCircle className="size-3 mr-1" />}
                              Setujui
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
                              disabled={processingAction === dj.id}
                              onClick={() => handleReject(dj.id)}
                            >
                              {processingAction === dj.id ? <Loader2 className="size-3 mr-1 animate-spin" /> : <XCircle className="size-3 mr-1" />}
                              Tolak
                            </Button>
                          </div>
                          {teamLead && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Shield className="size-3 text-amber-600" />
                              Konfirmasi Ketua Tim: <span className="font-medium">{teamLead.name}</span> (Proyek Asal)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <Separator className="my-4" />
            <Alert className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/10">
              <Shield className="size-4 text-emerald-600" />
              <AlertTitle className="text-emerald-800 dark:text-emerald-200 text-sm">Mekanisme Proteksi</AlertTitle>
              <AlertDescription className="text-xs text-emerald-700 dark:text-emerald-300">
                Koordinasi dan persetujuan teknis dari Ketua Tim proyek asal diperlukan sebelum penarikan terjadi. Target sprint proyek asal tidak boleh terganggu.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Two-column: Idle Monitor + Tech Debt Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Idle Employee Monitor */}
          <Card className="border-emerald-200/50 dark:border-emerald-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-900 dark:text-emerald-100">
                <Users className="size-5" />
                Monitor Karyawan Idle
              </CardTitle>
              <CardDescription>Karyawan dengan status ketersediaan saat ini</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {mockIdleRecords.map(ir => {
                  const user = mockUsers.find(u => u.id === ir.userId);
                  if (!user) return null;
                  return (
                    <div key={ir.userId} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="size-8 border border-emerald-200 dark:border-emerald-800">
                            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                              {user.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.position}</p>
                          </div>
                        </div>
                        <IdleStatusBadge status={ir.status} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {ir.availableSince && (
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" />
                            Idle sejak {formatDateTime(ir.availableSince)}
                          </span>
                        )}
                        {ir.currentProjectIds.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Briefcase className="size-3" />
                            {ir.currentProjectIds.length} proyek
                          </span>
                        )}
                        {ir.status === 'idle' && (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 text-[10px]">
                            <Zap className="size-2.5 mr-0.5" />
                            Kapasitas Tersedia
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Technical Debt Queue */}
          <Card className="border-teal-200/50 dark:border-teal-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-teal-900 dark:text-teal-100">
                <FileText className="size-5" />
                Antrian Utang Teknis
              </CardTitle>
              <CardDescription>Tiket technical debt yang dapat dikerjakan karyawan idle</CardDescription>
            </CardHeader>
            <CardContent>
              {techDebtTickets.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <FileText className="size-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Tidak ada utang teknis</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {techDebtTickets.map(ticket => {
                    const project = mockProjects.find(p => p.id === ticket.projectId);
                    return (
                      <div key={ticket.id} className="p-3 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/10">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="outline" className="bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-300 border-slate-200 dark:border-slate-700 text-[10px] px-1.5">
                                TD
                              </Badge>
                              <p className="text-sm font-medium">{ticket.title}</p>
                            </div>
                            <p className="text-xs text-muted-foreground">{ticket.description}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              {project && <span className="flex items-center gap-1"><Briefcase className="size-3" />{project.name}</span>}
                              <span className="flex items-center gap-1">
                                <Users className="size-3" />
                                {ticket.assigneeName}
                              </span>
                            </div>
                          </div>
                          <Badge variant="outline" className="bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-300 border-teal-200 dark:border-teal-800 text-xs shrink-0">
                            <Award className="size-3 mr-0.5" />
                            +3 KPI
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <Separator className="my-3" />
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Zap className="size-3 text-teal-600" />
                <span>Karyawan idle dapat dikerjakan ke utang teknis untuk poin KPI tambahan</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Protection Mechanism Info */}
        <Alert className="border-emerald-300 dark:border-emerald-700 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20">
          <Shield className="size-5 text-emerald-600 dark:text-emerald-400" />
          <AlertTitle className="text-emerald-900 dark:text-emerald-100 font-semibold">Mekanisme Proteksi Penarikan Karyawan</AlertTitle>
          <AlertDescription className="text-emerald-800 dark:text-emerald-200 space-y-1">
            <p>Sebelum penarikan terjadi, harus ada koordinasi dan persetujuan teknis dari Ketua Tim proyek asal. Hal ini memastikan bahwa:</p>
            <ul className="list-disc list-inside space-y-0.5 ml-2">
              <li>Target sprint proyek asal tidak terganggu</li>
              <li>Beban kerja tim asal terukur dan dapat diimbangi</li>
              <li>Penarikan hanya dilakukan untuk kapasitas yang memang tersedia</li>
              <li>KPI bonus diberikan sebagai kompensasi pengakuan kontribusi tambahan</li>
            </ul>
          </AlertDescription>
        </Alert>

        {/* QA Overload Detection */}
        <Card className="border-amber-200 dark:border-amber-800/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
              <Flame className="size-5" />
              Deteksi QA Overload
            </CardTitle>
            <CardDescription>Peringatan ketika tim QA mendekati atau melampaui WIP limit</CardDescription>
          </CardHeader>
          <CardContent>
            {(() => {
              const activeProjectsWithQA = mockProjects
                .filter(p => p.status === 'active')
                .map(p => {
                  const readyForQA = mockTickets.filter(t => t.projectId === p.id && t.status === 'ready_for_qa').length;
                  const wipLimit = p.wipLimit ?? 3;
                  const isOverloaded = readyForQA >= wipLimit;
                  const isWarning = readyForQA >= wipLimit * 0.75;
                  return { project: p, readyForQA, wipLimit, isOverloaded, isWarning };
                })
                .filter(p => p.isOverloaded || p.isWarning);

              if (activeProjectsWithQA.length === 0) {
                return (
                  <div className="text-center py-4 text-muted-foreground">
                    <CheckCircle className="size-6 mx-auto mb-1 text-emerald-500" />
                    <p className="text-sm">Semua proyek dalam kapasitas QA normal</p>
                  </div>
                );
              }

              return (
                <div className="space-y-3">
                  {activeProjectsWithQA.map(({ project, readyForQA, wipLimit, isOverloaded, isWarning }) => (
                    <div
                      key={project.id}
                      className={`p-3 rounded-lg border ${
                        isOverloaded
                          ? 'border-red-300 bg-red-50/40 dark:border-red-800/40 dark:bg-red-950/20'
                          : 'border-amber-300 bg-amber-50/40 dark:border-amber-800/40 dark:bg-amber-950/20'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{project.name}</span>
                        <Badge variant="outline" className={isOverloaded ? 'border-red-300 text-red-600 text-[10px]' : 'border-amber-300 text-amber-600 text-[10px]'}>
                          {readyForQA} / {wipLimit}
                        </Badge>
                      </div>
                      {isOverloaded ? (
                        <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                          <Flame className="size-3" />
                          Tim QA kelelahan — Pertimbangkan Double Job QA
                        </p>
                      ) : (
                        <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="size-3" />
                          Mendekati WIP limit — Pantau beban QA
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================================
  // RENDER: Karyawan View
  // ============================================================
  return (
    <div className="space-y-6 p-1">
      {/* My Double Job Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                <GitMerge className="size-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Double Job Saya</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">
              {myDoubleJobs.filter(dj => dj.status === 'active').length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">penugasan ganda aktif</p>
          </CardContent>
        </Card>

        <Card className="border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50/50 to-cyan-50/30 dark:from-teal-950/20 dark:to-cyan-950/10">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-10 rounded-lg bg-teal-100 dark:bg-teal-900/40">
                <Award className="size-5 text-teal-600 dark:text-teal-400" />
              </div>
              <CardTitle className="text-sm font-medium text-teal-700 dark:text-teal-300">KPI Bonus Saya</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-teal-900 dark:text-teal-100">+{myKPIBonus}</p>
            <p className="text-xs text-muted-foreground mt-1">poin bonus dari double job</p>
          </CardContent>
        </Card>
      </div>

      {/* My Double Job Assignments */}
      <Card className="border-emerald-200/50 dark:border-emerald-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-900 dark:text-emerald-100">
            <GitMerge className="size-5" />
            Penugasan Double Job Saya
          </CardTitle>
          <CardDescription>Detail penugasan ganda yang sedang berlaku</CardDescription>
        </CardHeader>
        <CardContent>
          {myDoubleJobs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <GitMerge className="size-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Anda tidak memiliki penugasan Double Job saat ini</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myDoubleJobs.map(dj => (
                <div
                  key={dj.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <DoubleJobStatusBadge status={dj.status} />
                        <DoubleJobTypeBadge type={dj.type} />
                        <span className="text-xs text-muted-foreground">{formatDate(dj.createdAt)}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Proyek Asal:</span>
                          <span className="font-medium">{dj.sourceProjectName}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <ArrowRight className="size-3 text-emerald-600" />
                          <span className="text-muted-foreground">Proyek Target:</span>
                          <span className="font-medium">{dj.targetProjectName}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-300 border-teal-200 dark:border-teal-800">
                        <Award className="size-3 mr-1" />
                        +{dj.kpiBonusPoints} KPI Bonus
                      </Badge>
                      {dj.approvedByName && (
                        <Badge variant="outline" className="text-xs bg-slate-50 dark:bg-slate-800/50">
                          <UserCheck className="size-3 mr-1" />
                          {dj.approvedByName}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My KPI Bonus Detail */}
      {myKPIBonus > 0 && (
        <Card className="border-teal-200/50 dark:border-teal-800/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-teal-900 dark:text-teal-100">
              <TrendingUp className="size-5" />
              Detail KPI Bonus
            </CardTitle>
            <CardDescription>Kompensasi KPI dari kontribusi Double Job</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myDoubleJobs.filter(dj => dj.status === 'active').map(dj => (
                <div key={dj.id} className="flex items-center justify-between p-3 rounded-lg bg-teal-50/30 dark:bg-teal-950/10 border border-teal-100 dark:border-teal-900/30">
                  <div className="flex items-center gap-2">
                    <GitMerge className="size-4 text-teal-600 dark:text-teal-400" />
                    <div>
                      <p className="text-sm font-medium">{dj.targetProjectName}</p>
                      <p className="text-xs text-muted-foreground">Sejak {formatDate(dj.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-teal-700 dark:text-teal-300">+{dj.kpiBonusPoints}</p>
                    <p className="text-[10px] text-muted-foreground">poin KPI</p>
                  </div>
                </div>
              ))}
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total KPI Bonus</span>
                <span className="text-xl font-bold text-teal-700 dark:text-teal-300">+{myKPIBonus} poin</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* My Availability Status */}
      {myIdleRecord && (
        <Card className="border-emerald-200/50 dark:border-emerald-800/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-900 dark:text-emerald-100">
              <Users className="size-5" />
              Status Ketersediaan Saya
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <IdleStatusBadge status={myIdleRecord.status} />
              {myIdleRecord.availableSince && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" />
                  Sejak {formatDateTime(myIdleRecord.availableSince)}
                </span>
              )}
              {myIdleRecord.currentProjectIds.length > 0 && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Briefcase className="size-3" />
                  {myIdleRecord.currentProjectIds.length} proyek aktif
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Protection Mechanism Info for Karyawan */}
      <Alert className="border-emerald-300 dark:border-emerald-700 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20">
        <Shield className="size-5 text-emerald-600 dark:text-emerald-400" />
        <AlertTitle className="text-emerald-900 dark:text-emerald-100 font-semibold">Proteksi Karyawan</AlertTitle>
        <AlertDescription className="text-emerald-800 dark:text-emerald-200">
          Sebelum penarikan terjadi, harus ada koordinasi dan persetujuan teknis dari Ketua Tim proyek asal. Target sprint proyek asal tidak boleh terganggu. KPI bonus diberikan sebagai kompensasi atas kontribusi tambahan Anda.
        </AlertDescription>
      </Alert>
    </div>
  );
}
