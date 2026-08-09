'use client';

import { useState, useMemo } from 'react';
import { mockKPI, mockUsers, mockBurnoutAlerts, mockProjects, mockAttendance, idleKPIWeights, defaultKPIWeights } from '@/lib/mock-data';
import { useAppStore } from '@/lib/store';
import type { KPIRecord, User, Project, KPIWeights, AttendanceCategory } from '@/lib/types';
import { ATTENDANCE_KPI_DELTA } from '@/lib/types';

// shadcn/ui
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui/tooltip';

// recharts
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  Legend,
  ComposedChart,
  Line,
} from 'recharts';

// lucide-react
import { motion } from 'framer-motion';
import {
  BarChart3,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Award,
  Heart,
  Shield,
  Info,
  ChevronRight,
  Flame,
  Target,
  Users,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Calculator,
  Brain,
  FileText,
  Scale,
  Zap,
  ShieldCheck,
  Eye,
  GripVertical,
  Plus,
  UserX,
  Coffee,
} from 'lucide-react';

// ============================================================
// Helpers
// ============================================================

function getScoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 80) return 'text-teal-600 dark:text-teal-400';
  if (score >= 70) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreBg(score: number): string {
  if (score >= 90) return 'bg-emerald-100 dark:bg-emerald-900/30';
  if (score >= 80) return 'bg-teal-100 dark:bg-teal-900/30';
  if (score >= 70) return 'bg-amber-100 dark:bg-amber-900/30';
  return 'bg-red-100 dark:bg-red-900/30';
}

function getBurnoutColor(index: number): string {
  if (index >= 70) return 'text-red-600';
  if (index >= 50) return 'text-amber-600';
  if (index >= 30) return 'text-teal-600';
  return 'text-emerald-600';
}

function getBurnoutLabel(index: number): string {
  if (index >= 70) return 'Kritis';
  if (index >= 50) return 'Tinggi';
  if (index >= 30) return 'Moderat';
  return 'Rendah';
}

function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

// Compute aggregate attendance delta for a user from attendance records
function computeAttendanceDelta(userId: string): number {
  return mockAttendance
    .filter((a) => a.userId === userId)
    .reduce((sum, r) => sum + ATTENDANCE_KPI_DELTA[r.category], 0);
}

// Format delta with sign prefix
function formatDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  return `${delta}`;
}

// Get color class for attendance delta
function getDeltaColor(delta: number): string {
  if (delta > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (delta === 0) return 'text-muted-foreground';
  if (delta >= -10) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

// Get badge class for attendance delta
function getDeltaBadgeClass(delta: number): string {
  if (delta > 0) return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400';
  if (delta === 0) return 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400';
  if (delta >= -10) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
  return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
}

function computeWeightedKPI(
  qualityScore: number,
  speedScore: number,
  attendanceDelta: number,
  weights: KPIWeights,
  bonus: number,
  bonusCap: number
): {
  weightedQuality: number;
  weightedSpeed: number;
  weightedDiscipline: number;
  cappedBonus: number;
  totalWeighted: number;
} {
  const wq = qualityScore * weights.quality;
  const ws = speedScore * weights.speed;
  // Discipline is now a direct delta modifier, not multiplied by weight
  const wd = attendanceDelta;
  const cappedBonus = Math.min(bonus, bonusCap);
  return {
    weightedQuality: Math.round(wq * 100) / 100,
    weightedSpeed: Math.round(ws * 100) / 100,
    weightedDiscipline: wd,
    cappedBonus,
    totalWeighted: Math.round((wq + ws + wd + cappedBonus) * 100) / 100,
  };
}

// ============================================================
// 1. KPI Weighted Formula Display
// ============================================================

function KPIFormulaDisplay() {
  return (
    <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <CardTitle className="text-lg text-emerald-800 dark:text-emerald-300">
            Rumus KPI Weighted
          </CardTitle>
        </div>
        <CardDescription>
          Formula penilaian KPI berbasis bobot per proyek
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Formula */}
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-gray-900 p-4 text-center">
          <p className="text-sm font-medium text-muted-foreground mb-2">Formula Utama</p>
          <p className="text-base sm:text-lg font-mono font-bold text-emerald-700 dark:text-emerald-300 leading-relaxed">
            Nilai KPI = (S<sub>Quality</sub> &times; W<sub>Quality</sub>) + (S<sub>Speed</sub> &times; W<sub>Speed</sub>) + &Delta;<sub>Attendance</sub> + P<sub>Bonus</sub>
          </p>
        </div>

        {/* Weight Constraint */}
        <div className="rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-gray-900 p-4 text-center">
          <p className="text-sm font-medium text-muted-foreground mb-2">Constraint Bobot</p>
          <p className="text-base font-mono font-semibold text-teal-700 dark:text-teal-300">
            W<sub>Quality</sub> + W<sub>Speed</sub> + W<sub>Discipline</sub> = 1.0
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            W<sub>Discipline</sub> bersifat informasional &mdash; &Delta;<sub>Attendance</sub> langsung memodifikasi KPI tanpa dikali bobot
          </p>
        </div>

        {/* Attendance Delta Table */}
        <div className="rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-gray-900 p-4">
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">&Delta;<sub>Attendance</sub> &mdash; Dampak Kategori Absensi terhadap KPI</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="p-2 rounded-md bg-emerald-50 dark:bg-emerald-950/30">
              <p className="text-xs text-muted-foreground">Excellent</p>
              <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400">+5</p>
              <p className="text-[10px] text-muted-foreground">Bonus kecil</p>
            </div>
            <div className="p-2 rounded-md bg-gray-50 dark:bg-gray-900/30">
              <p className="text-xs text-muted-foreground">Normal</p>
              <p className="font-mono font-bold text-gray-500">0</p>
              <p className="text-[10px] text-muted-foreground">Tidak ada perubahan</p>
            </div>
            <div className="p-2 rounded-md bg-amber-50 dark:bg-amber-950/30">
              <p className="text-xs text-muted-foreground">Bad</p>
              <p className="font-mono font-bold text-amber-600 dark:text-amber-400">-10</p>
              <p className="text-[10px] text-muted-foreground">Pengurangan point</p>
            </div>
            <div className="p-2 rounded-md bg-red-50 dark:bg-red-950/30">
              <p className="text-xs text-muted-foreground">Danger</p>
              <p className="font-mono font-bold text-red-600 dark:text-red-400">-20</p>
              <p className="text-[10px] text-muted-foreground">Pengurangan besar</p>
            </div>
          </div>
        </div>

        {/* Variable Definitions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-md border bg-white dark:bg-gray-900 p-3 space-y-2">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Score Variables</p>
            <div className="space-y-1 text-sm">
              <p><span className="font-mono font-medium">S<sub>Quality</sub></span> &mdash; Skor Quality of Delivery (0-100)</p>
              <p><span className="font-mono font-medium">S<sub>Speed</sub></span> &mdash; Skor Kecepatan Delivery (0-100)</p>
              <p><span className="font-mono font-medium">&Delta;<sub>Attendance</sub></span> &mdash; Delta Kehadiran (dihitung dari kategori absensi)</p>
            </div>
          </div>
          <div className="rounded-md border bg-white dark:bg-gray-900 p-3 space-y-2">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Weight & Bonus</p>
            <div className="space-y-1 text-sm">
              <p><span className="font-mono font-medium">W<sub>x</sub></span> &mdash; Bobot dimensi (locked per proyek)</p>
              <p><span className="font-mono font-medium">P<sub>Bonus</sub></span> &mdash; Double Job &amp; Co-Assignee bonus</p>
              <p><span className="font-mono font-medium">P<sub>Bonus</sub></span> &le; bonusCap proyek</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// 2. Project-Level Weight Locking Dashboard (HRD View)
// ============================================================

function WeightLockingDashboard() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <CardTitle className="text-lg">KPI Weight Locking per Proyek</CardTitle>
          </div>
          <CardDescription>
            Konfigurasi bobot KPI ditentukan saat inisiasi proyek dan dikunci (immutable) selama proyek berjalan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proyek</TableHead>
                <TableHead className="text-center">Quality %</TableHead>
                <TableHead className="text-center">Speed %</TableHead>
                <TableHead className="text-center">Discipline %</TableHead>
                <TableHead className="text-center">Bonus Cap</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Lock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockProjects.map((project) => {
                const isLocked = project.kpiWeightsLocked;
                const isPlanning = project.status === 'planning';
                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{project.name}</span>
                        <span className="text-xs text-muted-foreground capitalize">{project.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800">
                        {Math.round(project.kpiWeights.quality * 100)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800">
                        {Math.round(project.kpiWeights.speed * 100)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800">
                        {Math.round(project.kpiWeights.discipline * 100)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-mono text-sm">+{project.bonusCap}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {isLocked ? (
                        <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100">
                          Immutable
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200">
                          Editable
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center justify-center">
                              {isLocked ? (
                                <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Unlock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            {isLocked
                              ? '🔒 Dikunci - Tidak dapat diubah selama proyek berjalan'
                              : '🔓 Terbuka - Proyek masih dalam fase planning, bobot dapat diubah'}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* No Mid-Project Re-weighting Rule Alert */}
      <Alert className="border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30">
        <Shield className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800 dark:text-amber-300">
          <span className="font-semibold">Aturan &quot;No Mid-Project Re-weighting&quot;:</span>{' '}
          Bobot KPI dikunci saat proyek berstatus &quot;active&quot;. Perubahan bobot hanya diperbolehkan
          saat proyek masih dalam fase <Badge variant="outline" className="text-xs mx-1">planning</Badge>.
          Ini menjamin <em>kepastian kontrak kerja</em> bagi seluruh anggota tim &mdash; kriteria penilaian
          tidak akan berubah di tengah jalan.
        </AlertDescription>
      </Alert>
    </div>
  );
}

// ============================================================
// 3. Weighted KPI Calculation per Project
// ============================================================

function WeightedKPICalculation() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(mockProjects[0].id);

  const selectedProject = mockProjects.find((p) => p.id === selectedProjectId)!;

  const employeeWeightedData = useMemo(() => {
    return mockKPI
      .filter((k) => selectedProject.memberIds.includes(k.userId))
      .map((kpi) => {
        const user = getUserById(kpi.userId);
        const weighted = computeWeightedKPI(
          kpi.qualityScore,
          kpi.deliveryScore,
          kpi.attendanceDelta,
          selectedProject.kpiWeights,
          kpi.doubleJobBonus,
          selectedProject.bonusCap
        );
        return {
          ...kpi,
          user,
          ...weighted,
        };
      });
  }, [selectedProjectId]);

  const avgWeighted = employeeWeightedData.length > 0
    ? Math.round(
        (employeeWeightedData.reduce((sum, e) => sum + e.totalWeighted, 0) /
          employeeWeightedData.length) *
          100
      ) / 100
    : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <CardTitle className="text-lg">Weighted KPI Calculation per Proyek</CardTitle>
        </div>
        <CardDescription>
          Lihat perhitungan KPI berbobot berdasarkan konfigurasi proyek
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Project Selector */}
        <div className="flex flex-wrap gap-2">
          {mockProjects.map((p) => (
            <Button
              key={p.id}
              variant={selectedProjectId === p.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedProjectId(p.id)}
              className={
                selectedProjectId === p.id
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
              }
            >
              {p.name}
            </Button>
          ))}
        </div>

        {/* Selected Project Weight Summary */}
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="font-semibold text-emerald-800 dark:text-emerald-300">{selectedProject.name}</span>
            <Badge variant="outline" className="text-xs capitalize">{selectedProject.status}</Badge>
            {selectedProject.kpiWeightsLocked && (
              <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs">
                <Lock className="h-3 w-3 mr-1" /> Locked
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Quality</p>
              <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{Math.round(selectedProject.kpiWeights.quality * 100)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Speed</p>
              <p className="font-mono font-bold text-teal-700 dark:text-teal-400">{Math.round(selectedProject.kpiWeights.speed * 100)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Discipline</p>
              <p className="font-mono font-bold text-cyan-700 dark:text-cyan-400">{Math.round(selectedProject.kpiWeights.discipline * 100)}%</p>
            </div>
          </div>
          <div className="mt-2 text-center">
            <span className="text-xs text-muted-foreground">Bonus Cap: </span>
            <span className="font-mono text-sm font-medium">+{selectedProject.bonusCap} pts</span>
          </div>
        </div>

        {/* Employee Table */}
        {employeeWeightedData.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Karyawan</TableHead>
                <TableHead className="text-center">Q (Raw)</TableHead>
                <TableHead className="text-center">S (Raw)</TableHead>
                <TableHead className="text-center">&Delta; Absen</TableHead>
                <TableHead className="text-center">Q&times;W</TableHead>
                <TableHead className="text-center">S&times;W</TableHead>
                <TableHead className="text-center">&Delta;<sub>Att</sub></TableHead>
                <TableHead className="text-center">P<sub>Bonus</sub></TableHead>
                <TableHead className="text-center font-bold">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeWeightedData.map((emp) => (
                <TableRow key={emp.userId}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-xs bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                          {emp.user?.avatar || emp.userId}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{emp.user?.name || emp.userId}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm">{emp.qualityScore}</TableCell>
                  <TableCell className="text-center font-mono text-sm">{emp.deliveryScore}</TableCell>
                  <TableCell className="text-center font-mono text-sm">
                    <span className={getDeltaColor(emp.attendanceDelta)}>{formatDelta(emp.attendanceDelta)}</span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm text-emerald-600 dark:text-emerald-400">{emp.weightedQuality}</TableCell>
                  <TableCell className="text-center font-mono text-sm text-teal-600 dark:text-teal-400">{emp.weightedSpeed}</TableCell>
                  <TableCell className="text-center font-mono text-sm">
                    <span className={getDeltaColor(emp.weightedDiscipline)}>{formatDelta(emp.weightedDiscipline)}</span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm text-amber-600 dark:text-amber-400">+{emp.cappedBonus}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={`${getScoreBg(emp.totalWeighted)} ${getScoreColor(emp.totalWeighted)} font-mono font-bold`}>
                      {emp.totalWeighted}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            Tidak ada data KPI untuk anggota proyek ini
          </p>
        )}

        {/* Average */}
        {employeeWeightedData.length > 0 && (
          <div className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/20 p-3 text-center">
            <span className="text-sm text-muted-foreground">Rata-rata Weighted KPI Tim: </span>
            <span className={`font-mono font-bold text-lg ${getScoreColor(avgWeighted)}`}>
              {avgWeighted}
            </span>
          </div>
        )}

        {/* Worked Example */}
        <div className="rounded-lg border border-dashed border-emerald-300 dark:border-emerald-700 bg-white dark:bg-gray-900 p-4">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
            📐 Contoh Perhitungan:
          </p>
          <p className="text-xs text-muted-foreground mb-1">
            Jika Quality={Math.round(selectedProject.kpiWeights.quality * 100)}%, Speed={Math.round(selectedProject.kpiWeights.speed * 100)}% dan skor Q=92, S=88, &Delta;Att=+5:
          </p>
          <p className="text-sm font-mono text-emerald-700 dark:text-emerald-300">
            = (92 &times; {selectedProject.kpiWeights.quality}) + (88 &times; {selectedProject.kpiWeights.speed}) + 5
          </p>
          <p className="text-sm font-mono text-emerald-700 dark:text-emerald-300">
            = {(92 * selectedProject.kpiWeights.quality).toFixed(1)} + {(88 * selectedProject.kpiWeights.speed).toFixed(1)} + 5 = {((92 * selectedProject.kpiWeights.quality) + (88 * selectedProject.kpiWeights.speed) + 5).toFixed(1)}
          </p>
          <p className="text-[10px] text-muted-foreground mt-2">
            <strong>&Delta;Att</strong> dihitung dari kategori absensi: Excellent=+5, Normal=0, Bad=-10, Danger=-20
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// 4. Psychological Safety Explanation
// ============================================================

function PsychologicalSafety() {
  return (
    <Card className="border-teal-200 dark:border-teal-800">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          <CardTitle className="text-lg text-teal-800 dark:text-teal-300">
            Psychological Safety &amp; Kepastian Kontrak Kerja
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Kepastian Kontrak Kerja */}
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-semibold text-emerald-800 dark:text-emerald-300">Kepastian Kontrak Kerja</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Developer bekerja dengan tenang karena <strong>kriteria penilaian tidak akan berubah di tengah proyek</strong>.
              Bobot KPI dikunci saat proyek dimulai, sehingga setiap anggota tim memiliki kepastian
              tentang bagaimana kinerja mereka akan dievaluasi.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Kriteria tetap dari Sprint 1 sampai Sprint terakhir
              </span>
            </div>
          </div>

          {/* No Moving Goalposts */}
          <div className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <h4 className="font-semibold text-teal-800 dark:text-teal-300">No Moving Goalposts</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Prinsip <em>&quot;No Moving Goalposts&quot;</em> menjamin bahwa target dan kriteria
              penilaian KPI tidak bergeser selama proyek berjalan. HRD tidak dapat mengubah bobot
              dimensi setelah proyek aktif &mdash; mencegah perasaan &quot;aturan berubah terus&quot;.
            </p>
            <Badge className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 hover:bg-teal-100">
              <Shield className="h-3 w-3 mr-1" /> No Moving Goalposts
            </Badge>
          </div>
        </div>

        {/* Key Benefits */}
        <div className="rounded-lg border bg-white dark:bg-gray-900 p-4">
          <p className="text-sm font-semibold mb-3 text-emerald-700 dark:text-emerald-400">Manfaat Psikologis bagi Tim:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Fokus on Execution</p>
                <p className="text-xs text-muted-foreground">Bukan fokus pada &quot;aturan apa yang berubah&quot;</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Trust in System</p>
                <p className="text-xs text-muted-foreground">Kepercayaan bahwa sistem adil &amp; konsisten</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Reduced Anxiety</p>
                <p className="text-xs text-muted-foreground">Tidak ada kecemasan &quot;standar tiba-tiba naik&quot;</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// 5. Project-Specific Context Examples
// ============================================================

function ProjectContextExamples() {
  const examples = [
    {
      title: 'Proyek A — Financial System',
      description: 'Sistem keuangan menuntut akurasi tinggi. Bug = kerugian finansial.',
      qualityWeight: 60,
      speedWeight: 25,
      disciplineWeight: 15,
      reasoning: 'Quality dominan karena kesalahan code di sistem financial berpotensi menimbulkan kerugian besar. Testing dan code review sangat kritis.',
      icon: <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />,
      color: 'emerald',
      locked: true,
    },
    {
      title: 'Proyek B — Landing Page Prototype',
      description: 'Prototype kampanye cepat. Time-to-market lebih penting dari perfect code.',
      qualityWeight: 20,
      speedWeight: 60,
      disciplineWeight: 20,
      reasoning: 'Speed dominan karena landing page kampanye punya deadline ketat dan harus live sebelum event. Code quality bisa diimprove iteratif.',
      icon: <Zap className="h-5 w-5 text-teal-600 dark:text-teal-400" />,
      color: 'teal',
      locked: true,
    },
    {
      title: 'Proyek C — Internal HRIS',
      description: 'Sistem internal butuh keseimbangan antara kecepatan fitur dan keandalan.',
      qualityWeight: 40,
      speedWeight: 35,
      disciplineWeight: 25,
      reasoning: 'Bobot seimbang karena HRIS internal membutuhkan fitur baru (speed) tapi juga harus stabil untuk operasional harian (quality).',
      icon: <Scale className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />,
      color: 'cyan',
      locked: true,
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <CardTitle className="text-lg">Project-Specific Context Examples</CardTitle>
        </div>
        <CardDescription>
          Setiap proyek memiliki konteks berbeda &mdash; bobot KPI disesuaikan dengan sifat proyek
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {examples.map((ex, idx) => {
            const borderColor = ex.color === 'emerald'
              ? 'border-emerald-300 dark:border-emerald-700'
              : ex.color === 'teal'
              ? 'border-teal-300 dark:border-teal-700'
              : 'border-cyan-300 dark:border-cyan-700';
            const bgColor = ex.color === 'emerald'
              ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
              : ex.color === 'teal'
              ? 'bg-teal-50/50 dark:bg-teal-950/20'
              : 'bg-cyan-50/50 dark:bg-cyan-950/20';

            return (
              <div key={idx} className={`rounded-lg border ${borderColor} ${bgColor} p-4 space-y-3`}>
                <div className="flex items-center gap-2">
                  {ex.icon}
                  <h4 className="font-semibold text-sm">{ex.title}</h4>
                </div>
                <p className="text-xs text-muted-foreground">{ex.description}</p>

                {/* Weight Distribution */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Quality</span>
                    <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">{ex.qualityWeight}%</span>
                  </div>
                  <Progress value={ex.qualityWeight} className="h-2 [&>div]:bg-emerald-500" />

                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Speed</span>
                    <span className="font-mono font-medium text-teal-600 dark:text-teal-400">{ex.speedWeight}%</span>
                  </div>
                  <Progress value={ex.speedWeight} className="h-2 [&>div]:bg-teal-500" />

                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Discipline</span>
                    <span className="font-mono font-medium text-cyan-600 dark:text-cyan-400">{ex.disciplineWeight}%</span>
                  </div>
                  <Progress value={ex.disciplineWeight} className="h-2 [&>div]:bg-cyan-500" />
                </div>

                <Separator />

                <p className="text-xs text-muted-foreground italic">&quot;{ex.reasoning}&quot;</p>

                {ex.locked && (
                  <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs hover:bg-emerald-100">
                    <Lock className="h-3 w-3 mr-1" /> Locked
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// 6. Direktur View
// ============================================================

function DirekturView() {
  // Compute average weighted KPI per project
  const projectAverages = useMemo(() => {
    return mockProjects
      .filter((p) => p.status !== 'done')
      .map((project) => {
        const members = mockKPI.filter((k) => project.memberIds.includes(k.userId));
        const avgTotal = members.length > 0
          ? Math.round((members.reduce((sum, k) => sum + k.totalScore, 0) / members.length) * 10) / 10
          : 0;

        const weightedScores = members.map((k) =>
          computeWeightedKPI(k.qualityScore, k.deliveryScore, k.attendanceDelta, project.kpiWeights, k.doubleJobBonus, project.bonusCap)
        );
        const avgWeighted = weightedScores.length > 0
          ? Math.round((weightedScores.reduce((sum, w) => sum + w.totalWeighted, 0) / weightedScores.length) * 10) / 10
          : 0;

        return {
          projectId: project.id,
          projectName: project.name,
          methodology: project.methodology,
          memberCount: project.memberIds.length,
          avgTotal,
          avgWeighted,
          weights: project.kpiWeights,
          locked: project.kpiWeightsLocked,
        };
      });
  }, []);

  const overallAvg = projectAverages.length > 0
    ? Math.round((projectAverages.reduce((sum, p) => sum + p.avgWeighted, 0) / projectAverages.length) * 10) / 10
    : 0;

  // Chart data for comparison
  const chartData = projectAverages.map((p) => ({
    name: p.projectName.length > 18 ? p.projectName.slice(0, 18) + '...' : p.projectName,
    'Unweighted Avg': p.avgTotal,
    'Weighted Avg': p.avgWeighted,
  }));

  // Distribution data
  const distributionData = [
    { range: '90-100', count: mockKPI.filter((k) => k.totalScore >= 90).length, fill: '#10b981' },
    { range: '80-89', count: mockKPI.filter((k) => k.totalScore >= 80 && k.totalScore < 90).length, fill: '#14b8a6' },
    { range: '70-79', count: mockKPI.filter((k) => k.totalScore >= 70 && k.totalScore < 80).length, fill: '#f59e0b' },
    { range: '<70', count: mockKPI.filter((k) => k.totalScore < 70).length, fill: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* High-Level Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4 text-center">
            <Eye className="h-5 w-5 mx-auto mb-2 text-emerald-600 dark:text-emerald-400" />
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{projectAverages.length}</p>
            <p className="text-xs text-muted-foreground">Active Projects</p>
          </CardContent>
        </Card>
        <Card className="border-teal-200 dark:border-teal-800">
          <CardContent className="p-4 text-center">
            <Users className="h-5 w-5 mx-auto mb-2 text-teal-600 dark:text-teal-400" />
            <p className="text-2xl font-bold text-teal-700 dark:text-teal-400">
              {mockProjects.filter((p) => p.status !== 'done').reduce((s, p) => s + p.memberIds.length, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Members</p>
          </CardContent>
        </Card>
        <Card className="border-cyan-200 dark:border-cyan-800">
          <CardContent className="p-4 text-center">
            <Target className="h-5 w-5 mx-auto mb-2 text-cyan-600 dark:text-cyan-400" />
            <p className={`text-2xl font-bold ${getScoreColor(overallAvg)}`}>{overallAvg}</p>
            <p className="text-xs text-muted-foreground">Overall Weighted Avg</p>
          </CardContent>
        </Card>
        <Card className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 text-center">
            <Lock className="h-5 w-5 mx-auto mb-2 text-amber-600 dark:text-amber-400" />
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">
              {mockProjects.filter((p) => p.kpiWeightsLocked).length}/{mockProjects.length}
            </p>
            <p className="text-xs text-muted-foreground">Projects Locked</p>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Chart: Unweighted vs Weighted */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            Perbandingan KPI: Unweighted vs Weighted
          </CardTitle>
          <CardDescription>
            Rata-rata KPI per proyek dengan dan tanpa bobot
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={60} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 11 }} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="Unweighted Avg" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="Weighted Avg" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Project KPI Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Detail Weighted KPI per Proyek</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proyek</TableHead>
                <TableHead className="text-center">Metode</TableHead>
                <TableHead className="text-center">Anggota</TableHead>
                <TableHead className="text-center">Quality%</TableHead>
                <TableHead className="text-center">Speed%</TableHead>
                <TableHead className="text-center">Discipline%</TableHead>
                <TableHead className="text-center">Avg Unweighted</TableHead>
                <TableHead className="text-center">Avg Weighted</TableHead>
                <TableHead className="text-center">Lock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projectAverages.map((p) => (
                <TableRow key={p.projectId}>
                  <TableCell className="font-medium text-sm">{p.projectName}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-xs capitalize">{p.methodology}</Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm">{p.memberCount}</TableCell>
                  <TableCell className="text-center font-mono text-sm text-emerald-600 dark:text-emerald-400">
                    {Math.round(p.weights.quality * 100)}%
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm text-teal-600 dark:text-teal-400">
                    {Math.round(p.weights.speed * 100)}%
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm text-cyan-600 dark:text-cyan-400">
                    {Math.round(p.weights.discipline * 100)}%
                  </TableCell>
                  <TableCell className="text-center font-mono text-sm">{p.avgTotal}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={`${getScoreBg(p.avgWeighted)} ${getScoreColor(p.avgWeighted)} font-mono font-bold`}>
                      {p.avgWeighted}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {p.locked ? (
                      <Lock className="h-4 w-4 mx-auto text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Unlock className="h-4 w-4 mx-auto text-amber-600 dark:text-amber-400" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Score Distribution */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Distribusi Skor KPI</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData}>
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {distributionData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// HRD Full View
// ============================================================

function HRDView() {
  const [selectedKPI, setSelectedKPI] = useState<KPIRecord | null>(null);

  const radarData = useMemo(() => {
    if (!selectedKPI) return [];
    return [
      { dimension: 'Quality', value: selectedKPI.qualityScore, fullMark: 100 },
      { dimension: 'Speed', value: selectedKPI.deliveryScore, fullMark: 100 },
      { dimension: 'Kolaborasi', value: selectedKPI.collaborationScore, fullMark: 100 },
      { dimension: 'Kehadiran', value: selectedKPI.attendanceScore, fullMark: 100 },
    ];
  }, [selectedKPI]);

  const distributionData = [
    { range: '90-100', count: mockKPI.filter((k) => k.totalScore >= 90).length, fill: '#10b981' },
    { range: '80-89', count: mockKPI.filter((k) => k.totalScore >= 80 && k.totalScore < 90).length, fill: '#14b8a6' },
    { range: '70-79', count: mockKPI.filter((k) => k.totalScore >= 70 && k.totalScore < 80).length, fill: '#f59e0b' },
    { range: '<70', count: mockKPI.filter((k) => k.totalScore < 70).length, fill: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Rata-rata KPI', value: (mockKPI.reduce((s, k) => s + k.totalScore, 0) / mockKPI.length).toFixed(1), icon: <BarChart3 className="h-5 w-5 text-emerald-600" /> },
          { label: 'Karyawan Diukur', value: mockKPI.length, icon: <Users className="h-5 w-5 text-teal-600" /> },
          { label: 'Burnout Risk', value: mockBurnoutAlerts.filter((b) => b.riskLevel === 'high' || b.riskLevel === 'medium').length, icon: <Flame className="h-5 w-5 text-amber-600" /> },
          { label: 'Double Job Bonus', value: mockKPI.filter((k) => k.doubleJobBonus > 0).length, icon: <Award className="h-5 w-5 text-cyan-600" /> },
        ].map((stat, idx) => (
          <Card key={idx}>
            <CardContent className="p-4 flex items-center gap-3">
              {stat.icon}
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Burnout Alerts */}
      {mockBurnoutAlerts.filter((b) => b.riskLevel !== 'low').length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <CardTitle className="text-sm">Burnout Alert</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockBurnoutAlerts
                .filter((b) => b.riskLevel !== 'low')
                .map((alert) => (
                  <div key={alert.userId} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          alert.riskLevel === 'high'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }
                      >
                        {alert.riskLevel}
                      </Badge>
                      <span>{alert.userName}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{alert.recommendedAction}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Employee List */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">KPI Karyawan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {mockKPI.map((kpi) => {
              const user = getUserById(kpi.userId);
              return (
                <Dialog key={kpi.id}>
                  <DialogTrigger asChild>
                    <button
                      className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors text-left"
                      onClick={() => setSelectedKPI(kpi)}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                            {user?.avatar || kpi.userId}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{user?.name || kpi.userId}</p>
                          <p className="text-xs text-muted-foreground">{user?.position}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={`${getScoreBg(kpi.totalScore)} ${getScoreColor(kpi.totalScore)} font-mono`}>
                          {kpi.totalScore}
                        </Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>KPI Detail — {user?.name}</DialogTitle>
                      <DialogDescription>Periode: {kpi.period}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      {/* Radar Chart */}
                      <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart data={[
                            { dimension: 'Quality', value: kpi.qualityScore, fullMark: 100 },
                            { dimension: 'Speed', value: kpi.deliveryScore, fullMark: 100 },
                            { dimension: 'Kolaborasi', value: kpi.collaborationScore, fullMark: 100 },
                            { dimension: 'Kehadiran', value: kpi.attendanceScore, fullMark: 100 },
                          ]}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                            <Radar name="Score" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                      {/* Detail Scores */}
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">Quality</span><span className="font-mono font-medium">{kpi.qualityScore}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Speed</span><span className="font-mono font-medium">{kpi.deliveryScore}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Kolaborasi</span><span className="font-mono font-medium">{kpi.collaborationScore}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Kehadiran (skor)</span><span className="font-mono font-medium">{kpi.attendanceScore}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">&Delta; Attendance</span><span className={`font-mono font-bold ${getDeltaColor(kpi.attendanceDelta)}`}>{formatDelta(kpi.attendanceDelta)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Double Job Bonus</span><span className="font-mono font-medium text-amber-600">+{kpi.doubleJobBonus}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className={`font-mono font-bold ${getScoreColor(kpi.totalScore)}`}>{kpi.totalScore}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Completion Rate</span><span className="font-mono font-medium">{kpi.completionRate}%</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Burnout Index</span><span className={`font-mono font-medium ${getBurnoutColor(kpi.burnoutIndex)}`}>{kpi.burnoutIndex} ({getBurnoutLabel(kpi.burnoutIndex)})</span></div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Distribution Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Distribusi Skor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData}>
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {distributionData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Idle Employee KPI — Karyawan tanpa proyek
// ============================================================

function IdleEmployeeKPI() {
  // Find karyawan without any project assignment
  const karyawanUsers = mockUsers.filter((u) => u.role === 'karyawan');
  const idleEmployees = karyawanUsers.filter((u) => {
    const hasProject = mockProjects.some((p) => p.memberIds.includes(u.id) && p.status !== 'done');
    return !hasProject;
  });

  return (
    <Card className="border-amber-200/60 dark:border-amber-800/40">
      <CardHeader>
        <div className="flex items-center gap-2">
          <UserX className="h-5 w-5 text-amber-500" />
          <CardTitle className="text-base">KPI Karyawan Tanpa Proyek (Idle)</CardTitle>
        </div>
        <CardDescription>
          Karyawan yang tidak terassign ke proyek aktif tetap mendapat KPI berbasis Discipline (kehadiran)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Explanation */}
        <div className="p-3 rounded-lg border border-amber-200/60 dark:border-amber-800/30 bg-amber-50/30 dark:bg-amber-950/10 space-y-2">
          <div className="flex items-start gap-2">
            <Info className="size-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
              <p className="font-semibold">Mengapa KPI Tetap Dihitung?</p>
              <p>
                Kehadiran (attendance) adalah <strong>metrik personal</strong> yang tidak bergantung pada proyek.
                Karyawan yang absen &quot;Excellent&quot; mendapat bonus kecil (+5), &quot;Normal&quot; tidak ada perubahan (0),
                &quot;Bad&quot; mendapat pengurangan (-10), dan &quot;Danger&quot; pengurangan besar (-20).
              </p>
            </div>
          </div>
        </div>

        {/* Formula comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg border border-emerald-200/60 dark:border-emerald-800/30 bg-emerald-50/20 dark:bg-emerald-950/5">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">Dengan Proyek (Project-Level Weights)</p>
            <p className="text-[11px] text-muted-foreground font-mono">
              KPI = (S_Q × W_Q) + (S_S × W_S) + Δ_Attendance + P_Bonus
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Bobot Q dan S ditentukan per proyek. Δ_Attendance langsung memodifikasi KPI.
            </p>
          </div>
          <div className="p-3 rounded-lg border border-amber-200/60 dark:border-amber-800/30 bg-amber-50/20 dark:bg-amber-950/5">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">Tanpa Proyek (Idle)</p>
            <p className="text-[11px] text-muted-foreground font-mono">
              KPI = Δ_Attendance
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Quality &amp; Speed = 0 karena tidak ada deliverable. Hanya Δ_Attendance yang dihitung.
            </p>
          </div>
        </div>

        {/* Idle weights detail */}
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-background border">
          <div className="space-y-1 flex-1">
            <p className="text-xs font-medium">Idle KPI Weights</p>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-gray-100 text-gray-500 dark:bg-gray-900/30 dark:text-gray-500">
                Q: {Math.round(idleKPIWeights.quality * 100)}%
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-gray-100 text-gray-500 dark:bg-gray-900/30 dark:text-gray-500">
                S: {Math.round(idleKPIWeights.speed * 100)}%
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                D: {Math.round(idleKPIWeights.discipline * 100)}%
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium">Default Weights</p>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
                Q: {Math.round(defaultKPIWeights.quality * 100)}%
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-teal-50 text-teal-700 dark:bg-teal-900/20 dark:text-teal-400">
                S: {Math.round(defaultKPIWeights.speed * 100)}%
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                D: {Math.round(defaultKPIWeights.discipline * 100)}%
              </Badge>
            </div>
          </div>
        </div>

        {/* Example calculation table */}
        <div className="space-y-2">
          <p className="text-xs font-medium">Contoh Perhitungan Delta Attendance:</p>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-[10px]">Kategori Absen</TableHead>
                  <TableHead className="text-[10px] text-center">&Delta; per Event</TableHead>
                  <TableHead className="text-[10px] text-center">KPI Idle</TableHead>
                  <TableHead className="text-[10px]">Keterangan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { cat: 'Excellent', delta: +5, note: '✅ Hadir lebih awal — bonus kecil +5' },
                  { cat: 'Normal', delta: 0, note: '➖ Hadir tepat waktu — tidak ada perubahan' },
                  { cat: 'Bad', delta: -10, note: '⚠️ Terlambat 30-60 menit — pengurangan -10' },
                  { cat: 'Danger', delta: -20, note: '❌ Terlambat >60 menit — pengurangan besar -20' },
                ].map((row) => (
                  <TableRow key={row.cat}>
                    <TableCell className="text-xs font-medium">{row.cat}</TableCell>
                    <TableCell className="text-xs text-center">
                      <Badge className={`font-mono font-bold ${getDeltaBadgeClass(row.delta)}`}>
                        {formatDelta(row.delta)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-center">
                      <Badge className={`font-mono font-bold ${getDeltaBadgeClass(row.delta)}`}>
                        {formatDelta(row.delta)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] text-muted-foreground">{row.note}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Idle employees list */}
        {idleEmployees.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium">Karyawan Idle Saat Ini:</p>
            <div className="space-y-1.5">
              {idleEmployees.map((emp) => {
                const empKPI = mockKPI.find((k) => k.userId === emp.id);
                const idleDelta = empKPI ? empKPI.attendanceDelta : 0;
                return (
                  <div
                    key={emp.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg border border-amber-100 dark:border-amber-900/30 bg-amber-50/20 dark:bg-amber-950/5"
                  >
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                        {emp.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{emp.name}</p>
                      <p className="text-[10px] text-muted-foreground">{emp.position} • Tidak ada proyek aktif</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${getDeltaColor(idleDelta)}`}>{formatDelta(idleDelta)}</p>
                      <p className="text-[10px] text-muted-foreground">&Delta; Attendance</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {idleEmployees.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-2">
            Semua karyawan saat ini terassign ke proyek aktif.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================
// Karyawan (Employee) View
// ============================================================

function KaryawanView() {
  const { currentUser } = useAppStore();
  const myKPI = mockKPI.find((k) => k.userId === currentUser?.id);

  if (!myKPI) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Award className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-semibold">Data KPI Belum Tersedia</p>
          <p className="text-sm text-muted-foreground mt-1">
            Data KPI untuk periode ini belum direkam.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Find projects this employee is part of (active, not done)
  const myProjects = mockProjects.filter((p) => p.memberIds.includes(currentUser?.id || '') && p.status !== 'done');
  const isIdle = myProjects.length === 0;

  const radarData = [
    { dimension: 'Quality', value: myKPI.qualityScore, fullMark: 100 },
    { dimension: 'Speed', value: myKPI.deliveryScore, fullMark: 100 },
    { dimension: 'Kolaborasi', value: myKPI.collaborationScore, fullMark: 100 },
    { dimension: 'Kehadiran', value: myKPI.attendanceScore, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      {/* Personal KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4 text-center">
            <p className={`text-3xl font-bold ${getScoreColor(myKPI.totalScore)}`}>{myKPI.totalScore}</p>
            <p className="text-xs text-muted-foreground mt-1">Total KPI Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{myKPI.completionRate}%</p>
            <p className="text-xs text-muted-foreground mt-1">Completion Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className={`text-3xl font-bold ${getBurnoutColor(myKPI.burnoutIndex)}`}>{myKPI.burnoutIndex}</p>
            <p className="text-xs text-muted-foreground mt-1">Burnout Index</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">+{myKPI.doubleJobBonus}</p>
            <p className="text-xs text-muted-foreground mt-1">Double Job Bonus</p>
          </CardContent>
        </Card>
      </div>

      {/* Radar Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Profil KPI</CardTitle>
          <CardDescription>Periode: {myKPI.period}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Score" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Detail Skor</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: 'Quality of Delivery', value: myKPI.qualityScore, color: 'bg-emerald-500' },
            { label: 'Kecepatan Delivery', value: myKPI.deliveryScore, color: 'bg-teal-500' },
            { label: 'Kolaborasi', value: myKPI.collaborationScore, color: 'bg-cyan-500' },
            { label: 'Kehadiran (skor visual)', value: myKPI.attendanceScore, color: 'bg-amber-500' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">{item.label}</span>
                <span className={`font-mono font-medium ${getScoreColor(item.value)}`}>{item.value}</span>
              </div>
              <Progress value={item.value} className={`h-2 [&>div]:${item.color}`} />
            </div>
          ))}
          {/* Attendance Delta Display */}
          <div className="mt-2 p-3 rounded-lg border border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/30 dark:bg-amber-950/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">&Delta; Attendance (Dampak ke KPI)</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {myKPI.attendanceDelta > 0
                    ? 'Kehadiran Excellent memberikan bonus kecil'
                    : myKPI.attendanceDelta === 0
                      ? 'Kehadiran Normal — tidak ada perubahan KPI'
                      : myKPI.attendanceDelta >= -10
                        ? 'Kehadiran Bad mengurangi point KPI'
                        : 'Kehadiran Danger mengurangi point KPI secara signifikan'
                  }
                </p>
              </div>
              <Badge className={`font-mono font-bold text-lg ${getDeltaBadgeClass(myKPI.attendanceDelta)}`}>
                {formatDelta(myKPI.attendanceDelta)}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weighted KPI per project */}
      {myProjects.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-base">Weighted KPI per Proyek</CardTitle>
            </div>
            <CardDescription>
              Perhitungan KPI Anda berdasarkan bobot masing-masing proyek
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {myProjects.map((project) => {
              const weighted = computeWeightedKPI(
                myKPI.qualityScore,
                myKPI.deliveryScore,
                myKPI.attendanceDelta,
                project.kpiWeights,
                myKPI.doubleJobBonus,
                project.bonusCap
              );
              return (
                <div
                  key={project.id}
                  className="rounded-lg border p-3 space-y-2 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/10 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{project.name}</span>
                      {project.kpiWeightsLocked && (
                        <Lock className="h-3 w-3 text-emerald-500" />
                      )}
                    </div>
                    <Badge className={`${getScoreBg(weighted.totalWeighted)} ${getScoreColor(weighted.totalWeighted)} font-mono font-bold`}>
                      {weighted.totalWeighted}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span>Q×{project.kpiWeights.quality}=<strong className="text-emerald-600">{weighted.weightedQuality}</strong></span>
                    <span>S×{project.kpiWeights.speed}=<strong className="text-teal-600">{weighted.weightedSpeed}</strong></span>
                    <span>&Delta;Att=<strong className={getDeltaColor(weighted.weightedDiscipline)}>{formatDelta(weighted.weightedDiscipline)}</strong></span>
                    {weighted.cappedBonus > 0 && (
                      <span>Bonus=<strong className="text-amber-600">+{weighted.cappedBonus}</strong></span>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Idle Employee KPI — when no active project */}
      {isIdle && (
        <Card className="border-amber-200/60 dark:border-amber-800/40">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Coffee className="h-4 w-4 text-amber-500" />
              <CardTitle className="text-base">KPI Anda (Status Idle)</CardTitle>
            </div>
            <CardDescription>
              Anda tidak terassign ke proyek aktif — KPI dihitung berbasis &Delta; Attendance saja
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-2.5 rounded-lg border border-amber-200/60 dark:border-amber-800/30 bg-amber-50/30 dark:bg-amber-950/10">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                <strong>KPI Idle = &Delta;_Attendance</strong> — Karena tidak ada proyek, Quality dan Speed tidak diukur.
                Kehadiran Anda langsung memodifikasi KPI: Excellent +5, Normal 0, Bad -10, Danger -20.
              </p>
            </div>
            <div className="rounded-lg border p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Idle KPI</span>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                    Q:0 S:0 &Delta;Att
                  </Badge>
                </div>
                <Badge className={`font-mono font-bold ${getDeltaBadgeClass(myKPI.attendanceDelta)}`}>
                  {formatDelta(myKPI.attendanceDelta)}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>Q×0=<strong className="text-gray-400">0</strong></span>
                <span>S×0=<strong className="text-gray-400">0</strong></span>
                <span>&Delta;Att=<strong className={getDeltaColor(myKPI.attendanceDelta)}>{formatDelta(myKPI.attendanceDelta)}</strong></span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                {myKPI.attendanceDelta > 0
                  ? '✅ Kehadiran Excellent — Anda mendapat bonus KPI!'
                  : myKPI.attendanceDelta === 0
                    ? '➖ Kehadiran Normal — Tidak ada perubahan KPI.'
                    : myKPI.attendanceDelta >= -10
                      ? '⚠️ Kehadiran Bad — KPI Anda dikurangi. Perbaiki kehadiran!'
                      : '❌ Kehadiran Danger — KPI Anda dikurangi besar. Segera perbaiki kehadiran!'
                }
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ============================================================
// Main KPI Module
// ============================================================

export default function KPIModule() {
  const { currentUser } = useAppStore();
  const role = currentUser?.role || 'karyawan';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-emerald-100 dark:bg-emerald-900/40 p-2">
          <BarChart3 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-emerald-800 dark:text-emerald-300">Penilaian KPI Weighted</h2>
          <p className="text-sm text-muted-foreground">
            Sistem penilaian berbasis bobot per proyek dengan weight locking
          </p>
        </div>
      </div>

      {/* KPI Weighted Formula — always shown */}
      <KPIFormulaDisplay />

      {/* Psychological Safety — always shown */}
      <PsychologicalSafety />

      {/* Role-specific tabs */}
      {role === 'direktur' ? (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview Direktur</TabsTrigger>
            <TabsTrigger value="weight-lock">Weight Locking</TabsTrigger>
            <TabsTrigger value="calculation">Weighted Calculation</TabsTrigger>
            <TabsTrigger value="idle-kpi">Idle KPI</TabsTrigger>
            <TabsTrigger value="examples">Context Examples</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <DirekturView />
          </TabsContent>
          <TabsContent value="weight-lock">
            <WeightLockingDashboard />
          </TabsContent>
          <TabsContent value="calculation">
            <WeightedKPICalculation />
          </TabsContent>
          <TabsContent value="idle-kpi">
            <IdleEmployeeKPI />
          </TabsContent>
          <TabsContent value="examples">
            <ProjectContextExamples />
          </TabsContent>
        </Tabs>
      ) : role === 'hrd' ? (
        <Tabs defaultValue="weight-lock" className="space-y-4">
          <TabsList>
            <TabsTrigger value="weight-lock">Weight Locking</TabsTrigger>
            <TabsTrigger value="calculation">Weighted Calculation</TabsTrigger>
            <TabsTrigger value="idle-kpi">Idle KPI</TabsTrigger>
            <TabsTrigger value="overview">HRD Overview</TabsTrigger>
            <TabsTrigger value="examples">Context Examples</TabsTrigger>
          </TabsList>
          <TabsContent value="weight-lock">
            <WeightLockingDashboard />
          </TabsContent>
          <TabsContent value="calculation">
            <WeightedKPICalculation />
          </TabsContent>
          <TabsContent value="idle-kpi">
            <IdleEmployeeKPI />
          </TabsContent>
          <TabsContent value="overview">
            <HRDView />
          </TabsContent>
          <TabsContent value="examples">
            <ProjectContextExamples />
          </TabsContent>
        </Tabs>
      ) : (
        <Tabs defaultValue="my-kpi" className="space-y-4">
          <TabsList>
            <TabsTrigger value="my-kpi">KPI Saya</TabsTrigger>
            <TabsTrigger value="calculation">Weighted Calculation</TabsTrigger>
            <TabsTrigger value="examples">Context Examples</TabsTrigger>
          </TabsList>
          <TabsContent value="my-kpi">
            <KaryawanView />
          </TabsContent>
          <TabsContent value="calculation">
            <WeightedKPICalculation />
          </TabsContent>
          <TabsContent value="examples">
            <ProjectContextExamples />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
