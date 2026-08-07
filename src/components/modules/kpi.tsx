'use client';

import { useState } from 'react';
import { mockKPI, mockUsers, mockBurnoutAlerts } from '@/lib/mock-data';
import { useAppStore } from '@/lib/store';
import type { KPIRecord, User } from '@/lib/types';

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
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// lucide-react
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
} from 'lucide-react';

// ============================================================
// Helpers
// ============================================================

function getScoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 80) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreBgClass(score: number): string {
  if (score >= 90) return 'bg-emerald-500';
  if (score >= 80) return 'bg-amber-500';
  return 'bg-red-500';
}

function getBurnoutColor(index: number): string {
  if (index <= 30) return 'text-emerald-600 dark:text-emerald-400';
  if (index <= 50) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getBurnoutBg(index: number): string {
  if (index <= 30) return 'bg-emerald-500';
  if (index <= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

function getBurnoutLabel(index: number): string {
  if (index <= 30) return 'Rendah';
  if (index <= 50) return 'Sedang';
  return 'Tinggi';
}

function getRiskLevelColor(level: string): string {
  switch (level) {
    case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    case 'medium': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    case 'low': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
    default: return 'bg-gray-100 text-gray-700';
  }
}

function getRiskLevelDot(level: string): string {
  switch (level) {
    case 'high': return 'bg-red-500';
    case 'medium': return 'bg-amber-500';
    case 'low': return 'bg-emerald-500';
    default: return 'bg-gray-500';
  }
}

function getUserById(userId: string): User | undefined {
  return mockUsers.find(u => u.id === userId);
}

// Mock trend data for "My KPI" view
const mockTrendData = [
  { period: '2024-Q2', score: 82 },
  { period: '2024-Q3', score: 85 },
  { period: '2024-Q4', score: 88 },
  { period: '2025-Q1', score: 91 },
];

// Team average for radar comparison
const teamAverage = {
  quality: Math.round(mockKPI.reduce((s, k) => s + k.qualityScore, 0) / mockKPI.length),
  delivery: Math.round(mockKPI.reduce((s, k) => s + k.deliveryScore, 0) / mockKPI.length),
  collaboration: Math.round(mockKPI.reduce((s, k) => s + k.collaborationScore, 0) / mockKPI.length),
  attendance: Math.round(mockKPI.reduce((s, k) => s + k.attendanceScore, 0) / mockKPI.length),
};

// ============================================================
// Sub-components
// ============================================================

function KPIScoreBadge({ score, label }: { score: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold ${getScoreColor(score)}`}>{score}</span>
    </div>
  );
}

// --- KPI Card for HRD Overview ---
function KPICard({ kpi, onClick }: { kpi: KPIRecord; onClick: () => void }) {
  const user = getUserById(kpi.userId);
  if (!user) return null;

  return (
    <Card
      className="border-emerald-200/60 dark:border-emerald-800/40 hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="size-10 border border-emerald-200 dark:border-emerald-700">
            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              {user.avatar}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm font-semibold truncate">{user.name}</CardTitle>
            <CardDescription className="text-xs truncate">{user.position}</CardDescription>
          </div>
          <div className="flex flex-col items-end">
            <span className={`text-2xl font-bold ${getScoreColor(kpi.totalScore)}`}>
              {kpi.totalScore}
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Mini progress bar for total score */}
        <div className="space-y-1">
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${getScoreBgClass(kpi.totalScore)}`}
              style={{ width: `${kpi.totalScore}%` }}
            />
          </div>
        </div>

        {/* Score breakdown */}
        <div className="grid grid-cols-4 gap-1">
          <KPIScoreBadge score={kpi.qualityScore} label="Quality" />
          <KPIScoreBadge score={kpi.deliveryScore} label="Delivery" />
          <KPIScoreBadge score={kpi.collaborationScore} label="Kolaborasi" />
          <KPIScoreBadge score={kpi.attendanceScore} label="Absensi" />
        </div>

        {/* Double Job Bonus */}
        {kpi.doubleJobBonus > 0 && (
          <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-2 py-1">
            <Award className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Double Job Bonus: +{kpi.doubleJobBonus} pts
            </span>
          </div>
        )}

        {/* Completion & Burnout */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Completion: <span className="font-medium text-foreground">{kpi.completionRate}%</span>
          </span>
          <span className="flex items-center gap-1">
            <Heart className={`size-3 ${getBurnoutColor(kpi.burnoutIndex)}`} />
            <span className={`font-medium ${getBurnoutColor(kpi.burnoutIndex)}`}>
              Burnout: {kpi.burnoutIndex} ({getBurnoutLabel(kpi.burnoutIndex)})
            </span>
          </span>
        </div>

        {/* Carryover & Bug counts */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {kpi.carryoverCount > 0 && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400">
              {kpi.carryoverCount} Carryover
            </Badge>
          )}
          {kpi.bugCount > 0 && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-red-300 text-red-700 dark:border-red-700 dark:text-red-400">
              {kpi.bugCount} Bug
            </Badge>
          )}
          {kpi.carryoverCount === 0 && kpi.bugCount === 0 && (
            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="size-3" /> No issues
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// --- KPI Detail Dialog ---
function KPIDetailDialog({ kpi, open, onOpenChange }: { kpi: KPIRecord; open: boolean; onOpenChange: (open: boolean) => void }) {
  const user = getUserById(kpi.userId);
  if (!user) return null;

  const radarData = [
    { dimension: 'Quality', value: kpi.qualityScore, fullMark: 100 },
    { dimension: 'Delivery', value: kpi.deliveryScore, fullMark: 100 },
    { dimension: 'Kolaborasi', value: kpi.collaborationScore, fullMark: 100 },
    { dimension: 'Absensi', value: kpi.attendanceScore, fullMark: 100 },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="size-5 text-emerald-600" />
            Detail KPI — {user.name}
          </DialogTitle>
          <DialogDescription>
            Periode: {kpi.period} | {user.position}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Total Score */}
          <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4">
            <div>
              <p className="text-sm text-muted-foreground">Total KPI Score</p>
              <p className={`text-4xl font-bold ${getScoreColor(kpi.totalScore)}`}>{kpi.totalScore}</p>
            </div>
            <div className="text-right space-y-1">
              <Badge className={kpi.totalScore >= 90 ? 'bg-emerald-600' : kpi.totalScore >= 80 ? 'bg-amber-600' : 'bg-red-600'}>
                {kpi.totalScore >= 90 ? 'Excellent' : kpi.totalScore >= 80 ? 'Good' : 'Needs Improvement'}
              </Badge>
              {kpi.doubleJobBonus > 0 && (
                <Badge className="bg-emerald-600 ml-1">+{kpi.doubleJobBonus} DJ Bonus</Badge>
              )}
            </div>
          </div>

          {/* Radar Chart */}
          <div className="w-full flex justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#d4d4d8" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar
                  name={user.name}
                  dataKey="value"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Quality of Delivery', score: kpi.qualityScore, icon: <Target className="size-4" /> },
              { label: 'Delivery Speed', score: kpi.deliveryScore, icon: <TrendingUp className="size-4" /> },
              { label: 'Kolaborasi', score: kpi.collaborationScore, icon: <Users className="size-4" /> },
              { label: 'Absensi', score: kpi.attendanceScore, icon: <CheckCircle2 className="size-4" /> },
            ].map(item => (
              <div key={item.label} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">{item.icon}{item.label}</span>
                  <span className={`text-lg font-bold ${getScoreColor(item.score)}`}>{item.score}</span>
                </div>
                <Progress value={item.score} className="h-1.5" />
              </div>
            ))}
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="border rounded-lg p-3 text-center space-y-1">
              <p className="text-xs text-muted-foreground">Completion Rate</p>
              <p className="text-xl font-semibold">{kpi.completionRate}%</p>
            </div>
            <div className="border rounded-lg p-3 text-center space-y-1">
              <p className="text-xs text-muted-foreground">Carryover</p>
              <p className={`text-xl font-semibold ${kpi.carryoverCount > 0 ? 'text-amber-600' : ''}`}>{kpi.carryoverCount}</p>
            </div>
            <div className="border rounded-lg p-3 text-center space-y-1">
              <p className="text-xs text-muted-foreground">Bug Count</p>
              <p className={`text-xl font-semibold ${kpi.bugCount > 0 ? 'text-red-600' : ''}`}>{kpi.bugCount}</p>
            </div>
          </div>

          {/* Burnout */}
          <div className="border rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1.5">
                <Flame className="size-4 text-red-500" /> Burnout Index
              </span>
              <span className={`text-lg font-bold ${getBurnoutColor(kpi.burnoutIndex)}`}>
                {kpi.burnoutIndex} — {getBurnoutLabel(kpi.burnoutIndex)}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getBurnoutBg(kpi.burnoutIndex)}`}
                style={{ width: `${Math.min(kpi.burnoutIndex, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Burnout Index dihitung dari rasio lembur, jumlah Double Job, dan tekanan deadline.
              Nilai 0–30 = Rendah, 30–50 = Sedang, &gt;50 = Tinggi (perlu intervensi).
            </p>
          </div>

          {/* Quality of Delivery Explanation */}
          <Alert className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10">
            <Info className="size-4 text-emerald-600" />
            <AlertDescription className="text-xs space-y-1.5">
              <p className="font-semibold text-emerald-800 dark:text-emerald-200">Quality of Delivery</p>
              <p>Dihitung berdasarkan:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li><strong>Test Case Pass/Fail Rate</strong> dari automated testing (Selenium/Katalon)</li>
                <li><strong>Completion Speed</strong> (Cycle Time vs SLA)</li>
                <li>Source code <strong>TIDAK</strong> disimpan di HRIS — hanya hasil test yang direkam</li>
              </ul>
            </AlertDescription>
          </Alert>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- My KPI View (Karyawan) ---
function MyKPIView() {
  const { currentUser } = useAppStore();
  const myKpi = mockKPI.find(k => k.userId === currentUser?.id);

  if (!myKpi || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] p-6">
        <Card className="w-full max-w-md border-amber-200 dark:border-amber-800">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="size-10 text-amber-500 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Data KPI Anda belum tersedia untuk periode ini.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const radarData = [
    { dimension: 'Quality', mine: myKpi.qualityScore, team: teamAverage.quality },
    { dimension: 'Delivery', mine: myKpi.deliveryScore, team: teamAverage.delivery },
    { dimension: 'Kolaborasi', mine: myKpi.collaborationScore, team: teamAverage.collaboration },
    { dimension: 'Absensi', mine: myKpi.attendanceScore, team: teamAverage.attendance },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Award className="size-5 text-emerald-600" />
            KPI Saya — {myKpi.period}
          </h2>
          <p className="text-sm text-muted-foreground">{currentUser.position} · {currentUser.department}</p>
        </div>
        <div className="text-right">
          <span className={`text-4xl font-bold ${getScoreColor(myKpi.totalScore)}`}>{myKpi.totalScore}</span>
          <p className="text-xs text-muted-foreground">Total Score</p>
        </div>
      </div>

      {/* Radar Chart with team comparison */}
      <Card className="border-emerald-200/60 dark:border-emerald-800/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Radar Komparasi vs Rata-rata Tim</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#d4d4d8" />
              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar
                name="Saya"
                dataKey="mine"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
              />
              <Radar
                name="Rata-rata Tim"
                dataKey="team"
                stroke="#94a3b8"
                fill="#94a3b8"
                fillOpacity={0.15}
                strokeDasharray="5 5"
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 text-xs mt-2">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-emerald-500" /> Saya
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-slate-400" /> Rata-rata Tim
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Score details */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Quality', score: myKpi.qualityScore, teamScore: teamAverage.quality },
          { label: 'Delivery', score: myKpi.deliveryScore, teamScore: teamAverage.delivery },
          { label: 'Kolaborasi', score: myKpi.collaborationScore, teamScore: teamAverage.collaboration },
          { label: 'Absensi', score: myKpi.attendanceScore, teamScore: teamAverage.attendance },
        ].map(item => {
          const diff = item.score - item.teamScore;
          return (
            <Card key={item.label} className="border-emerald-200/60 dark:border-emerald-800/40">
              <CardContent className="p-4 text-center space-y-1">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}</p>
                <div className="flex items-center justify-center gap-1 text-xs">
                  {diff > 0 ? (
                    <TrendingUp className="size-3 text-emerald-500" />
                  ) : diff < 0 ? (
                    <TrendingDown className="size-3 text-red-500" />
                  ) : null}
                  <span className={diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-red-600' : 'text-muted-foreground'}>
                    {diff > 0 ? '+' : ''}{diff} vs tim
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Additional metrics row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-xs text-muted-foreground">Completion Rate</p>
            <p className="text-xl font-semibold">{myKpi.completionRate}%</p>
          </CardContent>
        </Card>
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1"><Flame className="size-3" />Burnout Index</p>
            <p className={`text-xl font-semibold ${getBurnoutColor(myKpi.burnoutIndex)}`}>{myKpi.burnoutIndex}</p>
          </CardContent>
        </Card>
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-xs text-muted-foreground">Carryover</p>
            <p className="text-xl font-semibold">{myKpi.carryoverCount}</p>
          </CardContent>
        </Card>
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-xs text-muted-foreground">Bug Count</p>
            <p className="text-xl font-semibold">{myKpi.bugCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* History Trend */}
      <Card className="border-emerald-200/60 dark:border-emerald-800/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-600" />
            Tren KPI Historis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockTrendData}>
              <XAxis dataKey="period" tick={{ fontSize: 11 }} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {mockTrendData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.score >= 90 ? '#10b981' : entry.score >= 80 ? '#f59e0b' : '#ef4444'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Double Job Bonus */}
      {myKpi.doubleJobBonus > 0 && (
        <Alert className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10">
          <Award className="size-4 text-emerald-600" />
          <AlertDescription className="text-sm">
            <span className="font-semibold text-emerald-800 dark:text-emerald-200">Double Job Bonus: +{myKpi.doubleJobBonus} poin</span>
            <span className="text-muted-foreground"> — Bonus KPI dari penugasan ganda ke proyek lain.</span>
          </AlertDescription>
        </Alert>
      )}

      {/* Quality of Delivery Explanation */}
      <Alert className="border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-900/10">
        <Shield className="size-4 text-teal-600" />
        <AlertDescription className="text-xs space-y-1.5">
          <p className="font-semibold text-teal-800 dark:text-teal-200">Tentang Quality of Delivery</p>
          <p>Skor Quality diukur berdasarkan:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li><strong>Test Case Pass/Fail Rate</strong> — dari automated testing (Selenium/Katalon)</li>
            <li><strong>Completion Speed</strong> — Cycle Time vs SLA target</li>
            <li>Source code <strong>TIDAK</strong> disimpan di HRIS — hanya hasil test yang direkam</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}

// --- Burnout Alert Panel (HRD) ---
function BurnoutAlertPanel() {
  const highRisk = mockBurnoutAlerts.filter(a => a.riskLevel === 'high' || a.riskLevel === 'medium');
  const lowRisk = mockBurnoutAlerts.filter(a => a.riskLevel === 'low');

  return (
    <Card className="border-red-200/60 dark:border-red-800/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="size-4 text-red-500" />
          Burnout Alert Panel
        </CardTitle>
        <CardDescription>Karyawan dengan risiko burnout tinggi/sedang</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {highRisk.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">Tidak ada karyawan dengan risiko burnout tinggi.</p>
        )}
        {highRisk.map(alert => (
          <div
            key={alert.userId}
            className={`rounded-lg p-3 border ${alert.riskLevel === 'high' ? 'border-red-200 bg-red-50/50 dark:border-red-800/40 dark:bg-red-900/10' : 'border-amber-200 bg-amber-50/50 dark:border-amber-800/40 dark:bg-amber-900/10'}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${getRiskLevelDot(alert.riskLevel)}`} />
                <span className="text-sm font-medium">{alert.userName}</span>
              </div>
              <Badge className={`text-[10px] ${getRiskLevelColor(alert.riskLevel)}`}>
                {alert.riskLevel === 'high' ? 'Risiko Tinggi' : 'Risiko Sedang'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mb-2">
              <div>
                <span className="text-muted-foreground">Overtime Ratio: </span>
                <span className="font-medium">{alert.overtimeRatio}x</span>
              </div>
              <div>
                <span className="text-muted-foreground">Double Job: </span>
                <span className="font-medium">{alert.doubleJobCount}</span>
              </div>
            </div>
            <div className="flex items-start gap-1.5 text-xs">
              <Shield className="size-3.5 mt-0.5 text-teal-600" />
              <span className="text-teal-700 dark:text-teal-400 font-medium">
                Rekomendasi: {alert.recommendedAction}
              </span>
            </div>
          </div>
        ))}

        {/* Low risk employees */}
        {lowRisk.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground mb-2">Kondisi Normal:</p>
            <div className="flex flex-wrap gap-2">
              {lowRisk.map(alert => (
                <Badge key={alert.userId} variant="outline" className="text-xs border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400">
                  <span className={`size-1.5 rounded-full ${getRiskLevelDot(alert.riskLevel)} mr-1.5`} />
                  {alert.userName}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// --- KPI Distribution Chart (HRD) ---
function KPIDistributionChart() {
  // Group scores into ranges
  const ranges = [
    { range: '< 80', min: 0, max: 80, count: 0, fill: '#ef4444' },
    { range: '80–84', min: 80, max: 85, count: 0, fill: '#f59e0b' },
    { range: '85–89', min: 85, max: 90, count: 0, fill: '#eab308' },
    { range: '90–94', min: 90, max: 95, count: 0, fill: '#10b981' },
    { range: '≥ 95', min: 95, max: 101, count: 0, fill: '#059669' },
  ];

  mockKPI.forEach(kpi => {
    for (const r of ranges) {
      if (kpi.totalScore >= r.min && kpi.totalScore < r.max) {
        r.count++;
        break;
      }
    }
  });

  return (
    <Card className="border-emerald-200/60 dark:border-emerald-800/40">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <BarChart3 className="size-4 text-emerald-600" />
          Distribusi Skor KPI Tim
        </CardTitle>
        <CardDescription>Sebaran total skor KPI seluruh karyawan</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={ranges}>
            <XAxis dataKey="range" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value: number) => [`${value} karyawan`, 'Jumlah']}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {ranges.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// --- Quality of Delivery Explanation Panel ---
function QualityExplanationPanel() {
  return (
    <Card className="border-teal-200/60 dark:border-teal-800/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="size-4 text-teal-600" />
          Quality of Delivery — Penjelasan Metodologi
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Skor <strong>Quality of Delivery</strong> dalam KPI HRIS dihitung dari data eksternal yang diintegrasikan, bukan dari penilaian subjektif:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-teal-200 dark:border-teal-800 p-3 space-y-1.5">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" /> Test Case Pass/Fail Rate
            </p>
            <p className="text-xs text-muted-foreground">
              Berasal dari hasil automated testing menggunakan Selenium/Katalon. Persentase test case yang <em>pass</em> terhadap total test case.
            </p>
          </div>
          <div className="rounded-lg border border-teal-200 dark:border-teal-800 p-3 space-y-1.5">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
              <TrendingUp className="size-3.5" /> Completion Speed
            </p>
            <p className="text-xs text-muted-foreground">
              Diukur dari Cycle Time aktual vs SLA. Semakin cepat penyelesaian dibanding target, semakin tinggi skornya.
            </p>
          </div>
        </div>
        <Alert className="border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10">
          <Info className="size-4 text-amber-600" />
          <AlertDescription className="text-xs">
            <strong>Penting:</strong> Source code <strong>TIDAK</strong> disimpan dalam HRIS. Hanya hasil test (pass rate, cycle time) yang direkam dan digunakan untuk perhitungan KPI.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

// --- HRD Overview Dashboard ---
function HRDOverviewDashboard() {
  const [selectedKpi, setSelectedKpi] = useState<KPIRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCardClick = (kpi: KPIRecord) => {
    setSelectedKpi(kpi);
    setDialogOpen(true);
  };

  // Summary stats
  const avgScore = Math.round(mockKPI.reduce((s, k) => s + k.totalScore, 0) / mockKPI.length);
  const highBurnout = mockKPI.filter(k => k.burnoutIndex > 50).length;
  const excellentCount = mockKPI.filter(k => k.totalScore >= 90).length;

  return (
    <div className="space-y-6">
      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Rata-rata KPI</p>
            <p className={`text-2xl font-bold ${getScoreColor(avgScore)}`}>{avgScore}</p>
          </CardContent>
        </Card>
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Karyawan Excellent</p>
            <p className="text-2xl font-bold text-emerald-600">{excellentCount}</p>
          </CardContent>
        </Card>
        <Card className="border-red-200/60 dark:border-red-800/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">High Burnout</p>
            <p className="text-2xl font-bold text-red-600">{highBurnout}</p>
          </CardContent>
        </Card>
        <Card className="border-emerald-200/60 dark:border-emerald-800/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total Karyawan</p>
            <p className="text-2xl font-bold">{mockKPI.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards Grid */}
      <div>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="size-4 text-emerald-600" />
          KPI Per Karyawan — 2025-Q1
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockKPI.map(kpi => (
            <KPICard key={kpi.id} kpi={kpi} onClick={() => handleCardClick(kpi)} />
          ))}
        </div>
      </div>

      {/* Distribution Chart & Burnout Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <KPIDistributionChart />
        <BurnoutAlertPanel />
      </div>

      {/* Quality Explanation */}
      <QualityExplanationPanel />

      {/* Detail Dialog */}
      {selectedKpi && (
        <KPIDetailDialog
          kpi={selectedKpi}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      )}
    </div>
  );
}

// ============================================================
// Main KPIModule
// ============================================================

export function KPIModule() {
  const { currentUser } = useAppStore();
  const isHRD = currentUser?.role === 'hrd' || currentUser?.role === 'super_admin';

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Module Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
          <BarChart3 className="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            Penilaian KPI Operasional
          </h1>
          <p className="text-sm text-muted-foreground">
            {isHRD ? 'Dashboard evaluasi KPI seluruh karyawan' : 'KPI dan evaluasi performa Anda'}
          </p>
        </div>
      </div>

      {isHRD ? (
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="burnout">Burnout Alert</TabsTrigger>
            <TabsTrigger value="distribution">Distribusi</TabsTrigger>
            <TabsTrigger value="methodology">Metodologi</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <HRDOverviewDashboard />
          </TabsContent>

          <TabsContent value="burnout">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="size-4 text-red-500" />
                Burnout Alert Panel
              </h3>
              <BurnoutAlertPanel />
            </div>
          </TabsContent>

          <TabsContent value="distribution">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <BarChart3 className="size-4 text-emerald-600" />
                Distribusi Skor KPI
              </h3>
              <KPIDistributionChart />
            </div>
          </TabsContent>

          <TabsContent value="methodology">
            <QualityExplanationPanel />
          </TabsContent>
        </Tabs>
      ) : (
        <MyKPIView />
      )}
    </div>
  );
}
