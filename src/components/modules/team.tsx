'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import {
  mockProjects,
  mockUsers,
  mockTickets,
  mockKPI,
  mockDoubleJobs,
  mockHandovers,
  mockIdleRecords,
} from '@/lib/mock-data';
import type { User, Project, Ticket } from '@/lib/types';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import {
  Users,
  Crown,
  GitMerge,
  AlertTriangle,
  Shield,
  ArrowRight,
  CheckCircle,
  UserPlus,
  Zap,
  Ban,
  RefreshCw,
  Heart,
  Briefcase,
  Layers,
  Info,
  XCircle,
  Award,
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// ============================================================
// Extended mock data for co-assignees & blocked tickets
// ============================================================
const extendedTickets: Ticket[] = [
  ...mockTickets,
  {
    id: 't18',
    projectId: 'p1',
    sprintId: 's2',
    title: 'Implement AI recommendation engine',
    description: 'Machine learning product recommendations',
    status: 'blocked',
    priority: 'critical',
    type: 'feature',
    assigneeId: 'u3',
    assigneeName: 'Siti Nurhaliza',
    coAssigneeId: 'u2',
    coAssigneeName: 'Andi Pratama',
    cycleTimeStart: '2025-01-22T09:00',
    createdAt: '2025-01-22',
    updatedAt: '2025-01-24',
  },
  {
    id: 't19',
    projectId: 'p2',
    sprintId: 's4',
    title: 'Design payroll calculation module',
    description: 'Payroll logic for various salary components',
    status: 'blocked',
    priority: 'high',
    type: 'feature',
    assigneeId: 'u5',
    assigneeName: 'Dewi Lestari',
    cycleTimeStart: '2025-01-20T09:00',
    createdAt: '2025-01-20',
    updatedAt: '2025-01-24',
  },
  {
    id: 't20',
    projectId: 'p1',
    sprintId: 's2',
    title: 'Implement order tracking system',
    description: 'Real-time order status tracking for customers',
    status: 'in_progress',
    priority: 'high',
    type: 'feature',
    assigneeId: 'u2',
    assigneeName: 'Andi Pratama',
    coAssigneeId: 'u3',
    coAssigneeName: 'Siti Nurhaliza',
    cycleTimeStart: '2025-01-23T09:00',
    createdAt: '2025-01-23',
    updatedAt: '2025-01-24',
  },
  {
    id: 't21',
    projectId: 'p3',
    title: 'Fix push notification on iOS',
    description: 'Notifications not delivered on iOS 17+',
    status: 'in_progress',
    priority: 'medium',
    type: 'bug',
    assigneeId: 'u6',
    assigneeName: 'Fajar Rahman',
    coAssigneeId: 'u2',
    coAssigneeName: 'Andi Pratama',
    cycleTimeStart: '2025-01-23T10:00',
    createdAt: '2025-01-23',
    updatedAt: '2025-01-24',
  },
];

// ============================================================
// Color helpers
// ============================================================
const statusColorMap: Record<string, string> = {
  idle: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  busy: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  double_job: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
};

const statusLabelMap: Record<string, string> = {
  idle: 'Idle',
  busy: 'Busy',
  double_job: 'Double Job',
};

function getCapacityStatus(userId: string): { status: string; label: string; colorClass: string } {
  const idle = mockIdleRecords.find((r) => r.userId === userId);
  if (idle) {
    return {
      status: idle.status,
      label: statusLabelMap[idle.status] || idle.status,
      colorClass: statusColorMap[idle.status] || 'bg-slate-100 text-slate-700',
    };
  }
  const projectCount = mockProjects.filter(
    (p) => p.memberIds.includes(userId) && p.status !== 'done'
  ).length;
  if (projectCount === 0) return { status: 'idle', label: 'Idle', colorClass: statusColorMap.idle };
  if (projectCount >= 2)
    return { status: 'double_job', label: 'Double Job', colorClass: statusColorMap.double_job };
  return { status: 'busy', label: 'Busy', colorClass: statusColorMap.busy };
}

function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

function getProjectById(id: string): Project | undefined {
  return mockProjects.find((p) => p.id === id);
}

// ============================================================
// Main Component
// ============================================================
export function TeamModule() {
  const { currentUser } = useAppStore();
  const isKaryawan = currentUser?.role === 'karyawan';

  if (isKaryawan) {
    return <MyTeamView />;
  }

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
          <Users className="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-emerald-900 dark:text-emerald-100">
            Tim &amp; Kolaborasi
          </h2>
          <p className="text-sm text-muted-foreground">
            Mekanisme Kolaborasi Co-Assignee &amp; Penanganan Kebuntuan (Blocker)
          </p>
        </div>
      </div>

      {/* HRD/Admin Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 h-auto gap-1 bg-emerald-50/50 dark:bg-emerald-950/20 p-1">
          <TabsTrigger
            value="overview"
            className="text-xs sm:text-sm data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            <Users className="size-3.5 mr-1 hidden sm:inline" />
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="leads"
            className="text-xs sm:text-sm data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            <Crown className="size-3.5 mr-1 hidden sm:inline" />
            Team Lead
          </TabsTrigger>
          <TabsTrigger
            value="coassignee"
            className="text-xs sm:text-sm data-[state=active]:bg-teal-600 data-[state=active]:text-white"
          >
            <GitMerge className="size-3.5 mr-1 hidden sm:inline" />
            Co-Assignee
          </TabsTrigger>
          <TabsTrigger
            value="blocker"
            className="text-xs sm:text-sm data-[state=active]:bg-amber-600 data-[state=active]:text-white"
          >
            <AlertTriangle className="size-3.5 mr-1 hidden sm:inline" />
            Blocker
          </TabsTrigger>
          <TabsTrigger
            value="handover"
            className="text-xs sm:text-sm data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            <RefreshCw className="size-3.5 mr-1 hidden sm:inline" />
            Handover
          </TabsTrigger>
          <TabsTrigger
            value="kpi"
            className="text-xs sm:text-sm data-[state=active]:bg-teal-600 data-[state=active]:text-white"
          >
            <Award className="size-3.5 mr-1 hidden sm:inline" />
            KPI Fairness
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <TeamOverviewPanel />
        </TabsContent>
        <TabsContent value="leads" className="mt-4">
          <TeamLeadPanel />
        </TabsContent>
        <TabsContent value="coassignee" className="mt-4">
          <CoAssigneePanel />
        </TabsContent>
        <TabsContent value="blocker" className="mt-4">
          <BlockerPanel />
        </TabsContent>
        <TabsContent value="handover" className="mt-4">
          <HandoverPanel />
        </TabsContent>
        <TabsContent value="kpi" className="mt-4">
          <KPIFairnessPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============================================================
// 1. Team Overview Panel
// ============================================================
function TeamOverviewPanel() {
  const activeProjects = mockProjects.filter((p) => p.status !== 'done');

  // Distribution chart data
  const distributionData = mockProjects.map((p) => ({
    name: p.name.length > 20 ? p.name.substring(0, 20) + '…' : p.name,
    fullName: p.name,
    members: p.memberIds.length,
    status: p.status,
  }));

  // Capacity chart data
  const karyawanUsers = mockUsers.filter((u) => u.role === 'karyawan');
  const idleCount = karyawanUsers.filter((u) => getCapacityStatus(u.id).status === 'idle').length;
  const busyCount = karyawanUsers.filter((u) => getCapacityStatus(u.id).status === 'busy').length;
  const djCount = karyawanUsers.filter((u) => getCapacityStatus(u.id).status === 'double_job').length;

  const capacityData = [
    { name: 'Idle', value: idleCount, color: '#10b981' },
    { name: 'Busy', value: busyCount, color: '#f59e0b' },
    { name: 'Double Job', value: djCount, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">{activeProjects.length}</div>
            <div className="text-xs text-muted-foreground">Proyek Aktif</div>
          </CardContent>
        </Card>
        <Card className="border-teal-200 dark:border-teal-800">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-teal-600">
              {new Set(activeProjects.flatMap((p) => p.memberIds)).size}
            </div>
            <div className="text-xs text-muted-foreground">Anggota Aktif</div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">
              {mockUsers.filter((u) => u.isTeamLead).length}
            </div>
            <div className="text-xs text-muted-foreground">Team Lead</div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-amber-600">{djCount}</div>
            <div className="text-xs text-muted-foreground">Double Job</div>
          </CardContent>
        </Card>
      </div>

      {/* Projects with Teams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {mockProjects.map((project) => (
          <ProjectTeamCard key={project.id} project={project} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Assignment Distribution */}
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="size-4 text-emerald-600" />
              Distribusi Penugasan Proyek
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={distributionData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: number, _name: string, props: { payload?: { fullName?: string } }) => [
                    `${value} anggota`,
                    props?.payload?.fullName || '',
                  ]}
                  labelFormatter={() => ''}
                />
                <Bar dataKey="members" radius={[4, 4, 0, 0]}>
                  {distributionData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.status === 'done'
                          ? '#94a3b8'
                          : entry.status === 'active'
                          ? '#10b981'
                          : '#14b8a6'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Capacity Pie Chart */}
        <Card className="border-teal-200 dark:border-teal-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-4 text-teal-600" />
              Status Kapasitas Tim
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={capacityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {capacityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [`${value} orang`]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProjectTeamCard({ project }: { project: Project }) {
  const isDone = project.status === 'done';

  return (
    <Card
      className={`border ${
        isDone
          ? 'border-slate-200 dark:border-slate-700 opacity-70'
          : 'border-emerald-200 dark:border-emerald-800'
      }`}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          {project.name}
          <Badge
            variant="outline"
            className={`text-[10px] ${
              project.status === 'active'
                ? 'border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400'
                : project.status === 'done'
                ? 'border-slate-300 text-slate-500'
                : 'border-teal-300 text-teal-700 dark:border-teal-700 dark:text-teal-400'
            }`}
          >
            {project.status}
          </Badge>
          <Badge
            variant="outline"
            className={`text-[10px] ${
              project.methodology === 'scrum'
                ? 'border-emerald-300 text-emerald-600'
                : 'border-teal-300 text-teal-600'
            }`}
          >
            {project.methodology}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1.5 mt-2">
          {project.memberIds.map((mId) => {
            const member = getUserById(mId);
            if (!member) return null;
            const isLead = project.teamLeadId === mId;
            const capacity = getCapacityStatus(mId);
            return (
              <div
                key={mId}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs ${
                  isLead
                    ? 'bg-amber-50 dark:bg-amber-900/20 ring-1 ring-amber-200 dark:ring-amber-800'
                    : 'bg-slate-50 dark:bg-slate-800/50'
                }`}
              >
                <Avatar className="size-5">
                  <AvatarFallback className="text-[9px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                    {member.avatar}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium truncate max-w-[80px]">
                  {member.name.split(' ')[0]}
                </span>
                {isLead && <Crown className="size-3 text-amber-500" />}
                <Badge className={`text-[9px] px-1 py-0 ${capacity.colorClass}`}>
                  {capacity.label}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// 2. Team Lead Management Panel
// ============================================================
function TeamLeadPanel() {
  const [leads, setLeads] = useState(() => mockUsers.filter((u) => u.isTeamLead));

  const handleRemoveLead = (userId: string) => {
    setLeads((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleAppointLead = (userId: string) => {
    const user = getUserById(userId);
    if (user && !leads.find((l) => l.id === userId)) {
      setLeads((prev) => [...prev, { ...user, isTeamLead: true }]);
    }
  };

  const karyawanNonLeads = mockUsers.filter(
    (u) => u.role === 'karyawan' && !leads.find((l) => l.id === u.id)
  );

  return (
    <div className="space-y-6">
      {/* Explanation Panel */}
      <Alert className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
        <Crown className="size-4 text-amber-600" />
        <AlertDescription className="text-sm">
          <span className="font-semibold text-amber-800 dark:text-amber-300">
            Jabatan Ketua Tim adalah atribut SEMENTARA.
          </span>{' '}
          Ketua Tim ditunjuk per proyek dan berlaku selama proyek masih aktif. Saat status proyek ={' '}
          <Badge variant="outline" className="text-[10px] border-slate-300 text-slate-600">
            Done
          </Badge>
          , akses Team Lead akan{' '}
          <span className="font-semibold">dicabut otomatis</span> dan KPI dihitung berdasarkan
          kontribusi aktual.
        </AlertDescription>
      </Alert>

      {/* Current Team Leads */}
      <Card className="border-emerald-200 dark:border-emerald-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Crown className="size-5 text-amber-500" />
            Daftar Team Lead Aktif
          </CardTitle>
          <CardDescription>Team Lead yang sedang bertanggung jawab atas proyek aktif</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leads.map((lead) => {
              const leadProjects = mockProjects.filter(
                (p) => p.teamLeadId === lead.id && p.status !== 'done'
              );
              const doneProjects = mockProjects.filter(
                (p) => p.teamLeadId === lead.id && p.status === 'done'
              );
              const kpi = mockKPI.find((k) => k.userId === lead.id);

              return (
                <div
                  key={lead.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-50/60 to-emerald-50/30 dark:from-amber-950/10 dark:to-emerald-950/5 border border-amber-200/50 dark:border-amber-800/30"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className="size-10 ring-2 ring-amber-300 dark:ring-amber-700">
                      <AvatarFallback className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-semibold">
                        {lead.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm flex items-center gap-1.5">
                        {lead.name}
                        <Crown className="size-3.5 text-amber-500" />
                      </div>
                      <div className="text-xs text-muted-foreground">{lead.position}</div>
                      {kpi && (
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                          KPI: {kpi.totalScore} | Burnout: {kpi.burnoutIndex}%
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1 w-full sm:w-auto">
                    <div className="flex flex-wrap gap-1">
                      {leadProjects.map((p) => (
                        <Badge
                          key={p.id}
                          className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0"
                        >
                          {p.name.length > 25 ? p.name.substring(0, 25) + '…' : p.name}
                        </Badge>
                      ))}
                    </div>
                    {doneProjects.length > 0 && (
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
                        <CheckCircle className="size-3" />
                        {doneProjects.length} proyek selesai — akses TL dicabut
                      </div>
                    )}
                    <div className="flex gap-1.5 mt-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-[9px] h-6 text-amber-600 border-amber-200 hover:bg-amber-50"
                          >
                            <XCircle className="size-3 mr-0.5" />
                            Cabut
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Cabut Status Team Lead</DialogTitle>
                            <DialogDescription>
                              Apakah Anda yakin ingin mencabut status Team Lead dari {lead.name}?
                              Akses pengelolaan proyek akan dihapus.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => handleRemoveLead(lead.id)}
                              className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200"
                            >
                              Ya, Cabut
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Appoint New Lead */}
      <Card className="border-teal-200 dark:border-teal-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="size-5 text-teal-600" />
            Appoint Team Lead Baru
          </CardTitle>
          <CardDescription>Pilih karyawan untuk ditunjuk sebagai Team Lead</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {karyawanNonLeads.map((user) => {
              const userProjects = mockProjects.filter((p) => p.memberIds.includes(user.id));
              return (
                <div
                  key={user.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-700 transition-colors"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="text-xs bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">
                      {user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{userProjects.length} proyek</div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[10px] h-7 text-teal-600 border-teal-200 hover:bg-teal-50"
                    onClick={() => handleAppointLead(user.id)}
                  >
                    <Crown className="size-3 mr-0.5" />
                    Appoint
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// 3. Co-Assignee Panel
// ============================================================
function CoAssigneePanel() {
  const ticketsWithCoAssignee = extendedTickets.filter((t) => t.coAssigneeId);

  return (
    <div className="space-y-6">
      {/* Satu Jalur Komando Principle */}
      <Alert className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20">
        <Shield className="size-4 text-emerald-600" />
        <AlertDescription className="text-sm">
          <span className="font-semibold text-emerald-800 dark:text-emerald-300">
            Prinsip &quot;Satu Jalur Komando&quot;:
          </span>{' '}
          Hanya <span className="font-semibold">Team Lead</span> yang berwenang menunjuk Co-Assignee
          pada tiket. Hal ini memastikan kontrol beban kerja terpusat dan menghindari konflik
          penugasan.
        </AlertDescription>
      </Alert>

      {/* Tickets with Co-Assignees */}
      <Card className="border-teal-200 dark:border-teal-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GitMerge className="size-5 text-teal-600" />
            Tiket dengan Co-Assignee
          </CardTitle>
          <CardDescription>
            Hubungan kolaborasi antara PIC utama dan Co-Assignee
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {ticketsWithCoAssignee.map((ticket) => {
              const project = getProjectById(ticket.projectId);
              const mainAssignee = getUserById(ticket.assigneeId);
              const coAssignee = getUserById(ticket.coAssigneeId!);

              return (
                <div
                  key={ticket.id}
                  className="p-3 rounded-xl border border-teal-200/50 dark:border-teal-800/30 bg-gradient-to-r from-teal-50/30 to-emerald-50/20 dark:from-teal-950/10 dark:to-emerald-950/5"
                >
                  {/* Ticket Info */}
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-semibold text-sm">{ticket.title}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        {project?.name && (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-emerald-300 text-emerald-600"
                          >
                            {project.name.length > 30
                              ? project.name.substring(0, 30) + '…'
                              : project.name}
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="text-[10px] border-amber-300 text-amber-600"
                        >
                          {ticket.priority}
                        </Badge>
                        {ticket.status === 'blocked' && (
                          <Badge className="text-[10px] bg-red-100 text-red-700 border-0">
                            <Ban className="size-3 mr-0.5" /> Blocked
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Collaboration Relationship */}
                  <div className="flex items-center gap-2 mt-3 p-2 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/30">
                    {/* Main Assignee */}
                    <div className="flex items-center gap-2 flex-1">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                          {mainAssignee?.avatar || '??'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-xs font-semibold">{mainAssignee?.name}</div>
                        <div className="text-[10px] text-emerald-600 flex items-center gap-0.5">
                          <Award className="size-3" /> PIC — Full KPI
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <ArrowRight className="size-4 text-teal-500" />
                      <GitMerge className="size-4 text-teal-500" />
                    </div>

                    {/* Co-Assignee */}
                    <div className="flex items-center gap-2 flex-1 justify-end">
                      <div className="text-right">
                        <div className="text-xs font-semibold">{coAssignee?.name}</div>
                        <div className="text-[10px] text-teal-600 flex items-center gap-0.5 justify-end">
                          <Zap className="size-3" /> Co-Assignee — Bonus Poin
                        </div>
                      </div>
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">
                          {coAssignee?.avatar || '??'}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>

                  {/* KPI Distribution */}
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/30">
                      <div className="text-[10px] text-muted-foreground mb-0.5">
                        PIC (Quality of Delivery)
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Poin KPI Penuh
                      </div>
                      <div className="text-[10px] text-emerald-600">
                        Skor Quality + Delivery + Collaboration
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-teal-50/70 dark:bg-teal-900/20 border border-teal-200/50 dark:border-teal-800/30">
                      <div className="text-[10px] text-muted-foreground mb-0.5">
                        Co-Assignee (Bonus)
                      </div>
                      <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                        Bonus Collaboration/Support
                      </div>
                      <div className="text-[10px] text-teal-600">
                        Poin tambahan tanpa KPI utama
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// 4. Blocker Escalation Panel
// ============================================================
function BlockerPanel() {
  const blockedTickets = extendedTickets.filter((t) => t.status === 'blocked');

  return (
    <div className="space-y-6">
      {/* Controlled Workload Explanation */}
      <Alert className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
        <AlertTriangle className="size-4 text-amber-600" />
        <AlertDescription className="text-sm">
          <span className="font-semibold text-amber-800 dark:text-amber-300">
            Controlled Workload:
          </span>{' '}
          Ketika tiket terblokir, Developer melaporkan ke Team Lead (Blocker Remover). Team Lead
          dapat menunjuk Co-Assignee atau meng-escalate ke HRD. Beban kerja dikontrol agar tidak
          melampaui kapasitas.
        </AlertDescription>
      </Alert>

      {/* Blocked Tickets */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-red-700 dark:text-red-400">
            <Ban className="size-5" />
            Tiket Terblokir
          </CardTitle>
          <CardDescription>{blockedTickets.length} tiket memerlukan eskalasi</CardDescription>
        </CardHeader>
        <CardContent>
          {blockedTickets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="size-8 mx-auto mb-2 text-emerald-500" />
              <p>Tidak ada tiket terblokir</p>
            </div>
          ) : (
            <div className="space-y-3">
              {blockedTickets.map((ticket) => {
                const project = getProjectById(ticket.projectId);
                const assignee = getUserById(ticket.assigneeId);
                const teamLead = project ? getUserById(project.teamLeadId) : null;

                return (
                  <div
                    key={ticket.id}
                    className="p-3 rounded-xl border border-red-200/50 dark:border-red-800/30 bg-gradient-to-r from-red-50/30 to-amber-50/20 dark:from-red-950/10 dark:to-amber-950/5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      {/* Ticket Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm flex items-center gap-1.5">
                          <Ban className="size-3.5 text-red-500" />
                          {ticket.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {ticket.description}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          {project && (
                            <Badge
                              variant="outline"
                              className="text-[10px] border-emerald-300 text-emerald-600"
                            >
                              {project.name.length > 25
                                ? project.name.substring(0, 25) + '…'
                                : project.name}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className="text-[10px] border-red-300 text-red-600"
                          >
                            {ticket.priority}
                          </Badge>
                        </div>
                      </div>

                      {/* Escalation Path */}
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/30">
                        {/* Developer */}
                        <div className="text-center">
                          <Avatar className="size-7 mx-auto">
                            <AvatarFallback className="text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                              {assignee?.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-[10px] mt-0.5 truncate max-w-[60px]">
                            {assignee?.name?.split(' ')[0]}
                          </div>
                          <div className="text-[9px] text-amber-600">Developer</div>
                        </div>

                        <ArrowRight className="size-4 text-amber-500 flex-shrink-0" />

                        {/* Team Lead (Blocker Remover) */}
                        <div className="text-center">
                          <Avatar className="size-7 mx-auto ring-2 ring-amber-300 dark:ring-amber-700">
                            <AvatarFallback className="text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                              {teamLead?.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-[10px] mt-0.5 truncate max-w-[60px]">
                            {teamLead?.name?.split(' ')[0]}
                          </div>
                          <div className="text-[9px] text-amber-600 flex items-center gap-0.5 justify-center">
                            <Crown className="size-3" /> TL
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* TL Actions */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[10px] h-7 text-teal-600 border-teal-200 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                      >
                        <UserPlus className="size-3 mr-1" />
                        Assign Co-Assignee
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[10px] h-7 text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                      >
                        <AlertTriangle className="size-3 mr-1" />
                        Escalate ke HRD
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// 5. Handover Scenarios Panel
// ============================================================
function HandoverPanel() {
  return (
    <div className="space-y-6">
      {/* Internal Handover (Co-Assignee) */}
      <Card className="border-emerald-200 dark:border-emerald-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GitMerge className="size-5 text-emerald-600" />
            Handover Internal (Co-Assignee)
          </CardTitle>
          <CardDescription>
            Penyerahan tiket ke anggota tim proyek yang sama
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockHandovers
              .filter((h) => h.type === 'co_assignee')
              .map((handover) => {
                const fromUser = getUserById(handover.fromUserId);
                const toUser = getUserById(handover.toUserId);
                const project = getProjectById(handover.projectId);

                return (
                  <div
                    key={handover.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-200/50 dark:border-emerald-800/30"
                  >
                    {/* From */}
                    <div className="flex items-center gap-2">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300">
                          {fromUser?.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-xs font-semibold">{fromUser?.name}</div>
                        <div className="text-[10px] text-rose-600">
                          {handover.trigger === 'illness' ? 'Sakit/Izin' : handover.trigger}
                        </div>
                      </div>
                    </div>

                    {/* Arrow Flow */}
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className="text-[9px] border-emerald-300 text-emerald-600"
                      >
                        {project?.name?.substring(0, 20)}…
                      </Badge>
                      <ArrowRight className="size-4 text-emerald-500" />
                      <Badge className="text-[9px] bg-emerald-100 text-emerald-700 border-0">
                        Internal
                      </Badge>
                    </div>

                    {/* To */}
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="text-xs font-semibold">{toUser?.name}</div>
                        <div className="text-[10px] text-emerald-600 flex items-center gap-0.5">
                          <Zap className="size-3" /> Co-Assignee
                        </div>
                      </div>
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                          {toUser?.avatar}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    <div className="text-[10px] text-muted-foreground sm:ml-auto">
                      {handover.ticketTitle}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Visual Flow Diagram */}
          <Separator className="my-4" />
          <div className="flex items-center justify-center gap-2 py-4">
            <div className="flex flex-col items-center p-3 rounded-lg bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-800/30 min-w-[80px]">
              <Users className="size-5 text-rose-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Developer (Sakit)</span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-emerald-500" />
              <span className="text-[9px] text-emerald-600">TL Approves</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/30 min-w-[80px]">
              <Crown className="size-5 text-amber-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Team Lead</span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-emerald-500" />
              <span className="text-[9px] text-emerald-600">Assigns</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-teal-50 dark:bg-teal-900/10 border border-teal-200 dark:border-teal-800/30 min-w-[80px]">
              <GitMerge className="size-5 text-teal-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Co-Assignee</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* External Handover (Double Job) */}
      <Card className="border-amber-200 dark:border-amber-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="size-5 text-amber-600" />
            Handover Eksternal (Double Job)
          </CardTitle>
          <CardDescription>
            Penyerahan tiket ke anggota dari proyek berbeda via HRD
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockHandovers
              .filter((h) => h.type === 'double_job')
              .map((handover) => {
                const fromUser = getUserById(handover.fromUserId);
                const toUser = getUserById(handover.toUserId);
                const project = getProjectById(handover.projectId);

                return (
                  <div
                    key={handover.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl bg-amber-50/30 dark:bg-amber-950/10 border border-amber-200/50 dark:border-amber-800/30"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                          {fromUser?.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-xs font-semibold">{fromUser?.name}</div>
                        <div className="text-[10px] text-amber-600">{handover.trigger}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className="text-[9px] border-amber-300 text-amber-600"
                      >
                        {project?.name?.substring(0, 20)}…
                      </Badge>
                      <ArrowRight className="size-4 text-amber-500" />
                      <Badge className="text-[9px] bg-amber-100 text-amber-700 border-0">
                        via HRD
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <div>
                        <div className="text-xs font-semibold">{toUser?.name}</div>
                        <div className="text-[10px] text-amber-600 flex items-center gap-0.5">
                          <Briefcase className="size-3" /> Double Job
                        </div>
                      </div>
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                          {toUser?.avatar}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    <div className="text-[10px] text-muted-foreground sm:ml-auto">
                      {handover.ticketTitle}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Visual Flow Diagram */}
          <Separator className="my-4" />
          <div className="flex items-center justify-center gap-2 py-4 overflow-x-auto">
            <div className="flex flex-col items-center p-3 rounded-lg bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-800/30 min-w-[70px]">
              <Ban className="size-5 text-red-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Blocked Ticket</span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-amber-500" />
              <span className="text-[9px] text-amber-600">TL Reports</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 min-w-[70px]">
              <Crown className="size-5 text-amber-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Team Lead</span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-amber-500" />
              <span className="text-[9px] text-amber-600">Requests</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/30 min-w-[70px]">
              <Shield className="size-5 text-emerald-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">HRD</span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-emerald-500" />
              <span className="text-[9px] text-emerald-600">Approves</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-lg bg-teal-50 dark:bg-teal-900/10 border border-teal-200 dark:border-teal-800/30 min-w-[70px]">
              <Briefcase className="size-5 text-teal-500 mb-1" />
              <span className="text-[10px] font-semibold text-center">Double Job</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// 6. KPI Fairness Panel
// ============================================================
function KPIFairnessPanel() {
  return (
    <div className="space-y-6">
      {/* KPI Protection Banner */}
      <Alert className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20">
        <Shield className="size-4 text-emerald-600" />
        <AlertDescription className="text-sm">
          <span className="font-semibold text-emerald-800 dark:text-emerald-300">
            Perlindungan KPI — Karyawan Tidak Dirugikan:
          </span>{' '}
          Setiap penyerahan tiket (handover) dilakukan dengan jaminan keadilan KPI. Karyawan
          pengganti mendapat poin penuh, dan karyawan yang sakit tidak mendapat penalti.
        </AlertDescription>
      </Alert>

      {/* Fairness Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Co-Assignee / Double Job Replacement */}
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <GitMerge className="size-5 text-emerald-600" />
              Co-Assignee / Double Job Replacement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/30">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="size-4 text-emerald-600" />
                  <span className="font-semibold text-sm text-emerald-800 dark:text-emerald-300">
                    KPI PENUH + Bonus
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Karyawan pengganti (Co-Assignee atau Double Job) mendapat{' '}
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    FULL KPI points
                  </span>{' '}
                  untuk tiket yang dikerjakan, plus{' '}
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    Bonus Collaboration/Support points
                  </span>{' '}
                  sebagai insentif kolaborasi.
                </p>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/30">
                <Award className="size-5 text-emerald-600" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Quality of Delivery</span>
                    <Badge className="text-[10px] bg-emerald-100 text-emerald-700 border-0">
                      100%
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-1">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/30">
                <Zap className="size-5 text-teal-600" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Bonus Collaboration</span>
                    <Badge className="text-[10px] bg-teal-100 text-teal-700 border-0">
                      +5~8 pts
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-1">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: '70%' }} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sick Employee Protection */}
        <Card className="border-teal-200 dark:border-teal-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Heart className="size-5 text-teal-600" />
              Karyawan Sakit — Tanpa Penalti
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-teal-50/70 dark:bg-teal-900/20 border border-teal-200/50 dark:border-teal-800/30">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="size-4 text-teal-600" />
                  <span className="font-semibold text-sm text-teal-800 dark:text-teal-300">
                    Tidak Ada Penalti KPI
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Karyawan yang sakit atau berhalangan tidak mendapat pengurangan KPI. Tiket
                  ditandai sebagai{' '}
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    &quot;transferred due to illness&quot;
                  </span>{' '}
                  dan tidak mempengaruhi skor delivery.
                </p>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-white/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/30">
                <Shield className="size-5 text-teal-600" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">KPI Delivery Penalty</span>
                    <Badge className="text-[10px] bg-teal-100 text-teal-700 border-0">0%</Badge>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-1">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: '0%' }} />
                  </div>
                </div>
              </div>

              <div className="p-2 rounded-lg bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/30 dark:border-amber-800/20">
                <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                  <Info className="size-3.5" />
                  <span>
                    Tiket ditandai &quot;transferred due to illness&quot; — KPI tetap dihitung dari
                    kontribusi sebelum sakit
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Comparison */}
      <Card className="border-emerald-200 dark:border-emerald-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Award className="size-5 text-emerald-600" />
            Perbandingan Skema KPI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={[
                { scenario: 'PIC Normal', quality: 100, bonus: 0, penalty: 0 },
                { scenario: 'Co-Assignee', quality: 100, bonus: 30, penalty: 0 },
                { scenario: 'Double Job', quality: 100, bonus: 50, penalty: 0 },
                { scenario: 'Sakit (Tanpa)', quality: 60, bonus: 0, penalty: 40 },
                { scenario: 'Sakit (Dengan)', quality: 100, bonus: 0, penalty: 0 },
              ]}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <XAxis dataKey="scenario" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value: number, name: string) => [`${value}%`, name]} />
              <Legend />
              <Bar dataKey="quality" name="Quality KPI" fill="#10b981" radius={[2, 2, 0, 0]} stackId="a" />
              <Bar dataKey="bonus" name="Bonus" fill="#14b8a6" stackId="a" />
              <Bar dataKey="penalty" name="Penalty" fill="#ef4444" radius={[0, 0, 2, 2]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// 7. My Team View (Karyawan)
// ============================================================
function MyTeamView() {
  const { currentUser } = useAppStore();
  if (!currentUser) return null;

  const myProjects = mockProjects.filter((p) => p.memberIds.includes(currentUser.id));
  const isTeamLead = currentUser.isTeamLead;
  const myLeadProject = isTeamLead
    ? mockProjects.find((p) => p.teamLeadId === currentUser.id && p.status !== 'done')
    : null;

  const myCoAssigneeTickets = extendedTickets.filter(
    (t) => t.coAssigneeId === currentUser.id || (t.assigneeId === currentUser.id && t.coAssigneeId)
  );

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
          <Users className="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-emerald-900 dark:text-emerald-100">Tim Saya</h2>
          <p className="text-sm text-muted-foreground">Proyek dan anggota tim Anda</p>
        </div>
        {isTeamLead && (
          <Badge className="ml-auto bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">
            <Crown className="size-3 mr-1" />
            Team Lead
          </Badge>
        )}
      </div>

      {/* Team Lead Indicator */}
      {isTeamLead && myLeadProject && (
        <Alert className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
          <Crown className="size-4 text-amber-600" />
          <AlertDescription className="text-sm">
            Anda adalah <span className="font-semibold">Team Lead</span> proyek{' '}
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {myLeadProject.name}
            </span>
            . Anda berwenang menunjuk Co-Assignee dan mengelola blocker.
          </AlertDescription>
        </Alert>
      )}

      {/* My Projects & Teams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {myProjects.map((project) => {
          const isLeadOfThisProject = project.teamLeadId === currentUser.id;
          const teamLead = getUserById(project.teamLeadId);
          const isDone = project.status === 'done';

          return (
            <Card
              key={project.id}
              className={`border ${
                isDone
                  ? 'border-slate-200 dark:border-slate-700 opacity-70'
                  : 'border-emerald-200 dark:border-emerald-800'
              }`}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  {project.name}
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      project.status === 'active'
                        ? 'border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400'
                        : 'border-slate-300 text-slate-500'
                    }`}
                  >
                    {project.status}
                  </Badge>
                  {isLeadOfThisProject && (
                    <Badge className="text-[10px] bg-amber-100 text-amber-700 border-0">
                      <Crown className="size-3 mr-0.5" /> TL
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-xs">
                  TL: {teamLead?.name} | {project.methodology.toUpperCase()}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1.5">
                  {project.memberIds.map((mId) => {
                    const member = getUserById(mId);
                    if (!member) return null;
                    const isLead = project.teamLeadId === mId;
                    const capacity = getCapacityStatus(mId);
                    const memberTickets = extendedTickets.filter(
                      (t) => t.projectId === project.id && t.assigneeId === mId && t.status !== 'done'
                    );

                    return (
                      <div
                        key={mId}
                        className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                          isLead
                            ? 'bg-amber-50/50 dark:bg-amber-900/10 ring-1 ring-amber-200/50 dark:ring-amber-800/30'
                            : 'bg-slate-50/50 dark:bg-slate-800/20'
                        }`}
                      >
                        <Avatar className="size-6">
                          <AvatarFallback className="text-[9px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                            {member.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium flex items-center gap-1">
                            <span className="truncate">{member.name}</span>
                            {isLead && <Crown className="size-3 text-amber-500 flex-shrink-0" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{member.position}</div>
                        </div>
                        <Badge className={`text-[9px] px-1 py-0 ${capacity.colorClass}`}>
                          {capacity.label}
                        </Badge>
                        {memberTickets.length > 0 && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0">
                            {memberTickets.length} tugas
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* My Co-Assignee Assignments */}
      {myCoAssigneeTickets.length > 0 && (
        <Card className="border-teal-200 dark:border-teal-800">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitMerge className="size-5 text-teal-600" />
              Penugasan Co-Assignee Saya
            </CardTitle>
            <CardDescription>
              Tiket di mana Anda terlibat sebagai PIC atau Co-Assignee
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {myCoAssigneeTickets.map((ticket) => {
                const project = getProjectById(ticket.projectId);
                const isPIC = ticket.assigneeId === currentUser.id;
                const partner = isPIC
                  ? getUserById(ticket.coAssigneeId!)
                  : getUserById(ticket.assigneeId);

                return (
                  <div
                    key={ticket.id}
                    className="flex items-center gap-2 p-2 rounded-lg border border-teal-200/50 dark:border-teal-800/30 bg-teal-50/20 dark:bg-teal-950/5"
                  >
                    <Badge
                      className={`text-[10px] border-0 ${
                        isPIC ? 'bg-emerald-100 text-emerald-700' : 'bg-teal-100 text-teal-700'
                      }`}
                    >
                      {isPIC ? 'PIC' : 'Co-Assignee'}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{ticket.title}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {project?.name} ↔ {partner?.name}
                      </div>
                    </div>
                    {ticket.status === 'blocked' && (
                      <Badge className="text-[10px] bg-red-100 text-red-700 border-0">
                        <Ban className="size-3 mr-0.5" /> Blocked
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
