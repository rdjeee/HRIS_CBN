'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Data & Store
import {
  mockUsers,
  mockProjects,
  mockKPI,
  mockAttendance,
  mockBurnoutAlerts,
  mockDoubleJobs,
  mockIdleRecords,
  mockTickets,
  mockGeofences,
} from '@/lib/mock-data';
import { useAppStore } from '@/lib/store';
import type { UserRole, BurnoutAlert } from '@/lib/types';

// shadcn/ui
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

// Lucide icons
import {
  Users,
  UserCheck,
  FolderKanban,
  TrendingUp,
  AlertTriangle,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Settings,
  Shield,
  Zap,
  Activity,
  Briefcase,
  ListTodo,
  GitMerge,
  CalendarCheck,
  ArrowRight,
  Building2,
  Radio,
} from 'lucide-react';

// ============================================================
// Animation variants
// ============================================================

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 260, damping: 20 },
  },
};

// ============================================================
// Chart colors (emerald/teal palette)
// ============================================================

const CHART_COLORS = {
  excellent: '#10b981', // emerald-500
  normal: '#14b8a6',    // teal-500
  bad: '#f59e0b',       // amber-500
  danger: '#ef4444',    // red-500
};

const PIE_LABELS: Record<string, string> = {
  excellent: 'Sangat Baik',
  normal: 'Normal',
  bad: 'Terlambat',
  danger: 'Sangat Terlambat',
};

// ============================================================
// Helper: risk level badge colors
// ============================================================

function riskBadgeClass(level: BurnoutAlert['riskLevel']) {
  switch (level) {
    case 'high':
    case 'critical':
      return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
    case 'medium':
      return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
    case 'low':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
    default:
      return '';
  }
}

function riskDotColor(level: BurnoutAlert['riskLevel']) {
  switch (level) {
    case 'high':
    case 'critical':
      return 'bg-red-500';
    case 'medium':
      return 'bg-amber-500';
    case 'low':
      return 'bg-emerald-500';
    default:
      return 'bg-gray-500';
  }
}

// ============================================================
// Stat Card sub-component
// ============================================================

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
  colorClass?: string;
  index?: number;
}

function StatCard({ title, value, subtitle, icon: Icon, trend, colorClass, index = 0 }: StatCardProps) {
  return (
    <motion.div variants={cardVariants} custom={index}>
      <Card className="relative overflow-hidden border-emerald-200/60 dark:border-emerald-800/40 hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardDescription className="text-sm font-medium">{title}</CardDescription>
          <div className={`flex items-center justify-center size-9 rounded-lg ${colorClass ?? 'bg-emerald-100 dark:bg-emerald-900/40'}`}>
            <Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight">{value}</span>
            {trend === 'up' && (
              <TrendingUp className="size-4 text-emerald-500" />
            )}
            {trend === 'down' && (
              <TrendingUp className="size-4 text-red-500 rotate-180" />
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================
// HRD Dashboard
// ============================================================

function HRDDashboard() {
  // --- Computed stats ---
  const totalKaryawan = mockUsers.filter((u) => u.role === 'karyawan').length;

  const todayStr = '2025-01-13'; // mock "today"
  const checkedInToday = mockAttendance.filter((a) => a.date === todayStr).length;

  const activeProjects = mockProjects.filter((p) => p.status === 'active').length;

  const avgKPI = useMemo(() => {
    if (mockKPI.length === 0) return 0;
    const sum = mockKPI.reduce((acc, k) => acc + k.totalScore, 0);
    return (sum / mockKPI.length).toFixed(1);
  }, []);

  // --- Attendance pie chart data ---
  const attendancePieData = useMemo(() => {
    const todayRecords = mockAttendance.filter((a) => a.date === todayStr);
    const counts: Record<string, number> = { excellent: 0, normal: 0, bad: 0, danger: 0 };
    todayRecords.forEach((a) => {
      counts[a.category] = (counts[a.category] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: PIE_LABELS[key] ?? key,
        value,
        key,
      }));
  }, []);

  // --- Team capacity ---
  const teamCapacity = useMemo(() => {
    const idle = mockIdleRecords.filter((r) => r.status === 'idle').length;
    const busy = mockIdleRecords.filter((r) => r.status === 'busy').length;
    const doubleJob = mockIdleRecords.filter((r) => r.status === 'double_job').length;
    return [
      { name: 'Idle', value: idle, fill: '#f59e0b' },
      { name: 'Busy', value: busy, fill: '#10b981' },
      { name: 'Double Job', value: doubleJob, fill: '#14b8a6' },
    ];
  }, []);

  // --- Recent activity ---
  const recentActivity = useMemo(() => {
    const activities: { icon: React.ReactNode; text: string; time: string }[] = [];

    // Check-ins today
    mockAttendance
      .filter((a) => a.date === todayStr)
      .forEach((a) => {
        const user = mockUsers.find((u) => u.id === a.userId);
        activities.push({
          icon: <MapPin className="size-3.5 text-emerald-500" />,
          text: `${user?.name ?? a.userId} check-in (${a.workMode.toUpperCase()})`,
          time: a.checkIn,
        });
      });

    // Completed tickets
    mockTickets
      .filter((t) => t.status === 'done')
      .slice(0, 3)
      .forEach((t) => {
        activities.push({
          icon: <CheckCircle2 className="size-3.5 text-teal-500" />,
          text: `${t.assigneeName} menyelesaikan "${t.title}"`,
          time: t.updatedAt,
        });
      });

    return activities.slice(0, 8);
  }, []);

  return (
    <div className="space-y-6">
      {/* ===== Overview Stats ===== */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          title="Total Karyawan"
          value={totalKaryawan}
          subtitle="Semua karyawan terdaftar"
          icon={Users}
          trend="neutral"
          index={0}
        />
        <StatCard
          title="Karyawan Aktif"
          value={checkedInToday}
          subtitle={`Check-in hari ini (${todayStr})`}
          icon={UserCheck}
          trend="up"
          colorClass="bg-teal-100 dark:bg-teal-900/40"
          index={1}
        />
        <StatCard
          title="Proyek Aktif"
          value={activeProjects}
          subtitle="Proyek berjalan saat ini"
          icon={FolderKanban}
          trend="up"
          index={2}
        />
        <StatCard
          title="Rata-rata KPI"
          value={avgKPI}
          subtitle="Skor rata-rata semua karyawan"
          icon={TrendingUp}
          trend="up"
          colorClass="bg-emerald-100 dark:bg-emerald-900/40"
          index={3}
        />
      </motion.div>

      {/* ===== Burnout Alert + Attendance Summary ===== */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Burnout Alert Panel */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-5 text-amber-500" />
                <CardTitle className="text-base">Burnout Alert</CardTitle>
              </div>
              <CardDescription>Peringatan kelelahan karyawan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockBurnoutAlerts.map((alert) => (
                <div
                  key={alert.userId}
                  className="flex items-start gap-3 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-950/10"
                >
                  <div className={`mt-0.5 size-2.5 rounded-full shrink-0 ${riskDotColor(alert.riskLevel)}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium truncate">{alert.userName}</span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${riskBadgeClass(alert.riskLevel)}`}
                      >
                        {alert.riskLevel.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Overtime: {alert.overtimeRatio}x &middot; Double Job: {alert.doubleJobCount}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                      💡 {alert.recommendedAction}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Attendance Summary Pie Chart */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="size-5 text-teal-500" />
                <CardTitle className="text-base">Ringkasan Kehadiran Hari Ini</CardTitle>
              </div>
              <CardDescription>Distribusi kategori kehadiran</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attendancePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                      stroke="none"
                    >
                      {attendancePieData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={CHART_COLORS[entry.key as keyof typeof CHART_COLORS] ?? '#6b7280'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {attendancePieData.map((entry) => (
                  <div key={entry.key} className="flex items-center gap-1.5">
                    <div
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[entry.key as keyof typeof CHART_COLORS] }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {entry.name} ({entry.value})
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* ===== Recent Activity + Team Capacity ===== */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Recent Activity */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Activity className="size-5 text-emerald-500" />
                <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
              </div>
              <CardDescription>Check-in & penyelesaian tugas terkini</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {recentActivity.map((act, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-1.5 px-2 rounded-md hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-colors"
                  >
                    <div className="shrink-0">{act.icon}</div>
                    <span className="text-sm flex-1 truncate">{act.text}</span>
                    <span className="text-[11px] text-muted-foreground shrink-0">{act.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Team Capacity */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="size-5 text-teal-500" />
                <CardTitle className="text-base">Kapasitas Tim</CardTitle>
              </div>
              <CardDescription>Distribusi status ketersediaan anggota</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamCapacity} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={80}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {teamCapacity.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="size-2.5 rounded-full bg-amber-500" />
                  <span className="text-xs text-muted-foreground">Idle</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-muted-foreground">Busy</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-2.5 rounded-full bg-teal-500" />
                  <span className="text-xs text-muted-foreground">Double Job</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ============================================================
// Karyawan Dashboard
// ============================================================

function KaryawanDashboard() {
  const { currentUser } = useAppStore();
  const userId = currentUser?.id ?? '';

  // --- My KPI ---
  const myKPI = useMemo(() => mockKPI.find((k) => k.userId === userId), [userId]);

  // --- My Projects ---
  const myProjects = useMemo(
    () => mockProjects.filter((p) => p.memberIds.includes(userId)),
    [userId]
  );

  // --- My Tasks (in_progress + todo) ---
  const myTasks = useMemo(
    () =>
      mockTickets.filter(
        (t) => t.assigneeId === userId && (t.status === 'in_progress' || t.status === 'todo')
      ),
    [userId]
  );

  // --- Today's attendance ---
  const todayAttendance = useMemo(
    () => mockAttendance.find((a) => a.userId === userId && a.date === '2025-01-13'),
    [userId]
  );

  // --- Active double jobs ---
  const myDoubleJobs = useMemo(
    () => mockDoubleJobs.filter((dj) => dj.employeeId === userId && dj.status === 'active'),
    [userId]
  );

  // KPI score color
  const kpiScore = myKPI?.totalScore ?? 0;
  const kpiColor =
    kpiScore >= 90
      ? 'text-emerald-600 dark:text-emerald-400'
      : kpiScore >= 80
        ? 'text-teal-600 dark:text-teal-400'
        : kpiScore >= 70
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400';

  const kpiBarColor =
    kpiScore >= 90
      ? '[&>div]:bg-emerald-500'
      : kpiScore >= 80
        ? '[&>div]:bg-teal-500'
        : kpiScore >= 70
          ? '[&>div]:bg-amber-500'
          : '[&>div]:bg-red-500';

  // Task priority badge
  function priorityBadge(priority: string) {
    const cls: Record<string, string> = {
      critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      high: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      medium: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
      low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    };
    return cls[priority] ?? '';
  }

  function statusBadge(status: string) {
    const cls: Record<string, string> = {
      in_progress: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
      todo: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return cls[status] ?? '';
  }

  return (
    <div className="space-y-6">
      {/* ===== My KPI + Attendance Status ===== */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* My KPI Score */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="size-5 text-emerald-500" />
                <CardTitle className="text-base">Skor KPI Saya</CardTitle>
              </div>
              <CardDescription>Periode {myKPI?.period ?? '-'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {myKPI ? (
                <>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-bold ${kpiColor}`}>{myKPI.totalScore}</span>
                    <span className="text-sm text-muted-foreground">/ 100</span>
                    <TrendingUp className="size-4 text-emerald-500 ml-auto" />
                  </div>
                  <Progress value={myKPI.totalScore} className={`h-3 ${kpiBarColor}`} />
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Kualitas</span><span className="font-medium text-foreground">{myKPI.qualityScore}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Pengiriman</span><span className="font-medium text-foreground">{myKPI.deliveryScore}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Kolaborasi</span><span className="font-medium text-foreground">{myKPI.collaborationScore}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Kehadiran</span><span className="font-medium text-foreground">{myKPI.attendanceScore}</span>
                      </div>
                    </div>
                  </div>
                  {myKPI.burnoutIndex > 40 && (
                    <div className="flex items-center gap-2 p-2 rounded-md bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
                      <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
                      <span className="text-xs text-amber-700 dark:text-amber-400">Burnout Index: {myKPI.burnoutIndex}%</span>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Belum ada data KPI</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Attendance Status */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarCheck className="size-5 text-teal-500" />
                <CardTitle className="text-base">Status Kehadiran Hari Ini</CardTitle>
              </div>
              <CardDescription>13 Januari 2025</CardDescription>
            </CardHeader>
            <CardContent>
              {todayAttendance ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-full flex items-center justify-center ${
                      todayAttendance.category === 'excellent'
                        ? 'bg-emerald-100 dark:bg-emerald-900/40'
                        : todayAttendance.category === 'normal'
                          ? 'bg-teal-100 dark:bg-teal-900/40'
                          : todayAttendance.category === 'bad'
                            ? 'bg-amber-100 dark:bg-amber-900/40'
                            : 'bg-red-100 dark:bg-red-900/40'
                    }`}>
                      {todayAttendance.category === 'excellent' || todayAttendance.category === 'normal' ? (
                        <CheckCircle2 className={`size-5 ${
                          todayAttendance.category === 'excellent'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-teal-600 dark:text-teal-400'
                        }`} />
                      ) : (
                        <XCircle className="size-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          todayAttendance.category === 'excellent'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : todayAttendance.category === 'normal'
                              ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                              : todayAttendance.category === 'bad'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {PIE_LABELS[todayAttendance.category]}
                      </Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Check-in</span>
                      <span className="font-medium text-foreground">{todayAttendance.checkIn}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Mode</span>
                      <span className="font-medium text-foreground">{todayAttendance.workMode.toUpperCase()}</span>
                    </div>
                    {todayAttendance.isWithinGeofence !== undefined && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Geofence</span>
                        <span className={`font-medium ${todayAttendance.isWithinGeofence ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {todayAttendance.isWithinGeofence ? '✓ Di dalam' : '✗ Di luar'}
                        </span>
                      </div>
                    )}
                    {todayAttendance.lateReason && (
                      <div className="col-span-2 text-muted-foreground">
                        <span>Alasan: </span>
                        <span className="font-medium text-foreground">{todayAttendance.lateReason}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Clock className="size-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Belum check-in hari ini</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* ===== My Projects + My Tasks ===== */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* My Projects */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Briefcase className="size-5 text-emerald-500" />
                <CardTitle className="text-base">Proyek Saya</CardTitle>
              </div>
              <CardDescription>{myProjects.length} proyek aktif</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {myProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/5 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-colors"
                  >
                    <div className="flex items-center justify-center size-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 shrink-0 mt-0.5">
                      <FolderKanban className="size-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{proj.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400">
                          {proj.methodology.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${
                          proj.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                        }`}>
                          {proj.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Deadline: {proj.deadline} &middot; {proj.memberIds.length} anggota
                      </p>
                    </div>
                  </div>
                ))}
                {myProjects.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Tidak ada proyek</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* My Tasks */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ListTodo className="size-5 text-teal-500" />
                <CardTitle className="text-base">Tugas Saya</CardTitle>
              </div>
              <CardDescription>{myTasks.length} tugas aktif (In Progress + Todo)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {myTasks.map((task) => {
                  const proj = mockProjects.find((p) => p.id === task.projectId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-50/40 dark:hover:bg-emerald-900/10 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{task.title}</p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusBadge(task.status)}`}>
                            {task.status === 'in_progress' ? 'In Progress' : 'Todo'}
                          </Badge>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${priorityBadge(task.priority)}`}>
                            {task.priority}
                          </Badge>
                          {proj && (
                            <span className="text-[10px] text-muted-foreground">{proj.name}</span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="size-3.5 text-muted-foreground/50 shrink-0 mt-1" />
                    </div>
                  );
                })}
                {myTasks.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Tidak ada tugas aktif</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* ===== Double Job Status ===== */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40">
            <CardHeader>
              <div className="flex items-center gap-2">
                <GitMerge className="size-5 text-teal-500" />
                <CardTitle className="text-base">Status Double Job</CardTitle>
              </div>
              <CardDescription>
                {myDoubleJobs.length > 0 ? `${myDoubleJobs.length} double job aktif` : 'Tidak ada double job aktif'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {myDoubleJobs.length > 0 ? (
                <div className="space-y-3">
                  {myDoubleJobs.map((dj) => (
                    <div
                      key={dj.id}
                      className="flex items-center gap-4 p-3 rounded-lg border border-teal-100 dark:border-teal-900/30 bg-teal-50/20 dark:bg-teal-950/5"
                    >
                      <div className="flex items-center justify-center size-10 rounded-lg bg-teal-100 dark:bg-teal-900/40 shrink-0">
                        <GitMerge className="size-5 text-teal-600 dark:text-teal-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">
                          {dj.sourceProjectName}
                          <ArrowRight className="inline size-3 mx-1.5 text-muted-foreground" />
                          {dj.targetProjectName}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Bonus KPI: +{dj.kpiBonusPoints} poin &middot; Sejak: {dj.createdAt}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        AKTIF
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <GitMerge className="size-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">Tidak ada double job saat ini</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ============================================================
// Super Admin Dashboard
// ============================================================

function SuperAdminDashboard() {
  const { setActiveModule } = useAppStore();

  const totalUsers = mockUsers.length;
  const totalProjects = mockProjects.length;
  const totalGeofences = mockGeofences.length;
  const activeGeofences = mockGeofences.filter((g) => g.isActive);

  return (
    <div className="space-y-6">
      {/* ===== System Overview Stats ===== */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          title="Total Pengguna"
          value={totalUsers}
          subtitle="Semua pengguna terdaftar"
          icon={Users}
          index={0}
        />
        <StatCard
          title="Total Proyek"
          value={totalProjects}
          subtitle="Semua proyek dalam sistem"
          icon={FolderKanban}
          colorClass="bg-teal-100 dark:bg-teal-900/40"
          index={1}
        />
        <StatCard
          title="Konfigurasi Geofence"
          value={totalGeofences}
          subtitle="Lokasi geofence terdaftar"
          icon={Radio}
          index={2}
        />
        <StatCard
          title="Sistem Aktif"
          value="✓"
          subtitle="Semua layanan berjalan normal"
          icon={Zap}
          colorClass="bg-emerald-100 dark:bg-emerald-900/40"
          trend="up"
          index={3}
        />
      </motion.div>

      {/* ===== Geofence Status + Quick Settings ===== */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Geofence Status */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="size-5 text-emerald-500" />
                <CardTitle className="text-base">Status Geofence</CardTitle>
              </div>
              <CardDescription>Lokasi geofence aktif perusahaan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeGeofences.map((gf) => (
                <div
                  key={gf.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/5"
                >
                  <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 shrink-0">
                    <Building2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{gf.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {gf.latitude.toFixed(4)}, {gf.longitude.toFixed(4)} &middot; Radius: {gf.radiusMeters}m
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 shrink-0">
                    AKTIF
                  </Badge>
                </div>
              ))}
              {activeGeofences.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Tidak ada geofence aktif</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Settings Access */}
        <motion.div variants={cardVariants}>
          <Card className="border-emerald-200/60 dark:border-emerald-800/40 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="size-5 text-teal-500" />
                <CardTitle className="text-base">Akses Cepat Admin</CardTitle>
              </div>
              <CardDescription>Navigasi cepat ke pengaturan sistem</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => setActiveModule('settings')}
                className="w-full justify-start gap-3 bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-700 dark:hover:bg-emerald-600"
              >
                <Settings className="size-4" />
                Pengaturan Sistem
                <ArrowRight className="size-3.5 ml-auto" />
              </Button>
              <Button
                onClick={() => setActiveModule('attendance')}
                variant="outline"
                className="w-full justify-start gap-3 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              >
                <MapPin className="size-4" />
                Manajemen Geofence
                <ArrowRight className="size-3.5 ml-auto" />
              </Button>
              <Button
                onClick={() => setActiveModule('team')}
                variant="outline"
                className="w-full justify-start gap-3 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              >
                <Users className="size-4" />
                Manajemen Pengguna
                <ArrowRight className="size-3.5 ml-auto" />
              </Button>
              <div className="pt-3 mt-3 border-t border-emerald-100 dark:border-emerald-900/30">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Sistem berjalan normal &middot; Semua layanan aktif</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ============================================================
// Main DashboardModule
// ============================================================

export function DashboardModule() {
  const { currentUser } = useAppStore();
  const role = currentUser?.role ?? 'karyawan';

  switch (role) {
    case 'hrd':
      return <HRDDashboard />;
    case 'karyawan':
      return <KaryawanDashboard />;
    case 'super_admin':
      return <SuperAdminDashboard />;
    default:
      return <KaryawanDashboard />;
  }
}
