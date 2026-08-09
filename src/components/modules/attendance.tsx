'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { mockAttendance, mockUsers, mockGeofences } from '@/lib/mock-data';
import type { AttendanceRecord, AttendanceCategory, WorkMode, UserRole } from '@/lib/types';
import { ATTENDANCE_KPI_DELTA } from '@/lib/types';
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  MapPin, Clock, AlertTriangle, CheckCircle, Navigation, Shield,
  Users, Building2, Plane, Wifi, Loader2,
} from 'lucide-react';

// ============================================================
// Helpers
// ============================================================

const CATEGORY_CONFIG: Record<AttendanceCategory, { label: string; color: string; bgClass: string; textClass: string }> = {
  excellent: { label: 'Excellent', color: 'emerald', bgClass: 'bg-emerald-100 dark:bg-emerald-900/30', textClass: 'text-emerald-700 dark:text-emerald-300' },
  normal: { label: 'Normal', color: 'teal', bgClass: 'bg-teal-100 dark:bg-teal-900/30', textClass: 'text-teal-700 dark:text-teal-300' },
  bad: { label: 'Bad', color: 'amber', bgClass: 'bg-amber-100 dark:bg-amber-900/30', textClass: 'text-amber-700 dark:text-amber-300' },
  danger: { label: 'Danger', color: 'red', bgClass: 'bg-red-100 dark:bg-red-900/30', textClass: 'text-red-700 dark:text-red-300' },
};

const WORK_MODE_CONFIG: Record<WorkMode, { label: string; icon: React.ComponentType<{ className?: string }>; description: string }> = {
  wfo: { label: 'WFO', icon: Building2, description: 'Work From Office' },
  wfa: { label: 'WFA', icon: Wifi, description: 'Work From Anywhere' },
  sppd: { label: 'SPPD', icon: Plane, description: 'Perjalanan Dinas' },
};

function getCategoryForTime(timeStr: string): AttendanceCategory {
  const [h, m] = timeStr.split(':').map(Number);
  const minutes = h * 60 + m;
  if (minutes < 480) return 'excellent';  // < 08:00
  if (minutes <= 510) return 'normal';    // 08:00 - 08:30
  if (minutes <= 540) return 'bad';       // 08:30 - 09:00
  return 'danger';                         // > 09:00
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Simulate GPS coordinates (Jakarta area with small variance)
function simulateGPS(workMode: WorkMode): { lat: number; lng: number } {
  if (workMode === 'wfo') {
    // Near office HQ
    return { lat: -6.2088 + (Math.random() - 0.5) * 0.002, lng: 106.8456 + (Math.random() - 0.5) * 0.002 };
  }
  if (workMode === 'sppd') {
    // Surabaya area
    return { lat: -7.2575 + (Math.random() - 0.5) * 0.01, lng: 112.7521 + (Math.random() - 0.5) * 0.01 };
  }
  // WFA - random Indonesian city area
  return { lat: -6.2 + (Math.random() - 0.5) * 0.5, lng: 106.8 + (Math.random() - 0.5) * 0.5 };
}

// Check if GPS is within any active geofence
function isWithinGeofence(lat: number, lng: number): boolean {
  for (const gf of mockGeofences) {
    if (!gf.isActive) continue;
    const R = 6371000;
    const dLat = ((lat - gf.latitude) * Math.PI) / 180;
    const dLng = ((lng - gf.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((gf.latitude * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;
    if (dist <= gf.radiusMeters) return true;
  }
  return false;
}

// ============================================================
// Category Badge (with KPI Impact)
// ============================================================

// Format KPI delta with sign prefix
function formatKPIDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  return `${delta}`;
}

// Get color class for KPI delta
function getKPIDeltaColor(delta: number): string {
  if (delta > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (delta === 0) return 'text-gray-500 dark:text-gray-400';
  if (delta >= -10) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function CategoryBadge({ category, showKPIImpact = false }: { category: AttendanceCategory; showKPIImpact?: boolean }) {
  const cfg = CATEGORY_CONFIG[category];
  const delta = ATTENDANCE_KPI_DELTA[category];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${cfg.bgClass} ${cfg.textClass}`}>
      {cfg.label}
      {showKPIImpact && (
        <span className={`font-mono font-bold ${getKPIDeltaColor(delta)}`}>
          ({formatKPIDelta(delta)} KPI)
        </span>
      )}
    </span>
  );
}

// ============================================================
// Live Clock
// ============================================================

function LiveClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Clock className="size-5 text-emerald-600 dark:text-emerald-400" />
      <span className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
        {formatTime(now)}
      </span>
    </div>
  );
}

// ============================================================
// Late Reason Dialog
// ============================================================

function LateReasonDialog({
  open,
  onOpenChange,
  category,
  checkInTime,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: AttendanceCategory;
  checkInTime: string;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const cfg = CATEGORY_CONFIG[category];

  const handleSubmit = () => {
    if (reason.trim().length >= 5) {
      onConfirm(reason.trim());
      setReason('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-amber-500" />
            Kehadiran Terlambat
          </DialogTitle>
          <DialogDescription>
            Anda melakukan check-in pada <span className="font-mono font-semibold">{checkInTime}</span> dengan kategori{' '}
            <span className={`font-semibold ${cfg.textClass}`}>{cfg.label}</span>.
            {' '}Dampak KPI: <span className={`font-mono font-bold ${getKPIDeltaColor(ATTENDANCE_KPI_DELTA[category])}`}>{formatKPIDelta(ATTENDANCE_KPI_DELTA[category])}</span>.
            Silakan berikan alasan keterlambatan Anda.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Label htmlFor="late-reason">Alasan Keterlambatan <span className="text-red-500">*</span></Label>
          <Textarea
            id="late-reason"
            placeholder="Contoh: Macet parah di jalan tol, kendaraan mogok..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <p className="text-xs text-muted-foreground">
            Minimal 5 karakter. Alasan ini akan dicatat sebagai audit trail.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={reason.trim().length < 5}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            Konfirmasi Check-In
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Check-In Panel (for Karyawan)
// ============================================================

function CheckInPanel({
  onCheckIn,
  hasCheckedInToday,
}: {
  onCheckIn: (record: AttendanceRecord) => void;
  hasCheckedInToday: boolean;
}) {
  const [workMode, setWorkMode] = useState<WorkMode>('wfo');
  const [gps, setGps] = useState(() => simulateGPS('wfo'));
  const [geofenceOk, setGeofenceOk] = useState(true);
  const [lateDialogOpen, setLateDialogOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<AttendanceCategory>('normal');
  const [pendingTime, setPendingTime] = useState('');
  const [checking, setChecking] = useState(false);
  const [sppdEta, setSppdEta] = useState<number | null>(null);

  // Handle work mode change: update mode + GPS + geofence in one handler
  const handleWorkModeChange = useCallback((wm: WorkMode) => {
    setWorkMode(wm);
    const newGps = simulateGPS(wm);
    setGps(newGps);
    if (wm === 'wfo') {
      setGeofenceOk(isWithinGeofence(newGps.lat, newGps.lng));
    } else {
      setGeofenceOk(true);
    }
    if (wm === 'sppd') {
      setSppdEta(Math.floor(Math.random() * 120) + 15);
    } else {
      setSppdEta(null);
    }
  }, []);

  const handleCheckIn = useCallback(() => {
    if (hasCheckedInToday) return;
    setChecking(true);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const category = getCategoryForTime(timeStr);

    // If Bad or Danger, show dialog
    if (category === 'bad' || category === 'danger') {
      setPendingCategory(category);
      setPendingTime(timeStr);
      setLateDialogOpen(true);
      setChecking(false);
      return;
    }

    // For WFO, check geofence
    if (workMode === 'wfo' && !geofenceOk) {
      setChecking(false);
      return;
    }

    // Build record
    const record: AttendanceRecord = {
      id: `a_${Date.now()}`,
      userId: '',
      date: getTodayStr(),
      checkIn: timeStr,
      category,
      workMode,
      latitude: gps.lat,
      longitude: gps.lng,
      isWithinGeofence: workMode === 'wfo' ? geofenceOk : undefined,
      ...(workMode === 'sppd' && sppdEta ? { sppdEta, sppdOrigin: 'Surabaya' } : {}),
    };

    setTimeout(() => {
      onCheckIn(record);
      setChecking(false);
    }, 600);
  }, [hasCheckedInToday, workMode, geofenceOk, gps, sppdEta, onCheckIn]);

  const handleLateConfirm = useCallback((reason: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const record: AttendanceRecord = {
      id: `a_${Date.now()}`,
      userId: '',
      date: getTodayStr(),
      checkIn: timeStr,
      category: pendingCategory,
      workMode,
      latitude: gps.lat,
      longitude: gps.lng,
      isWithinGeofence: workMode === 'wfo' ? geofenceOk : undefined,
      lateReason: reason,
      ...(workMode === 'sppd' && sppdEta ? { sppdEta, sppdOrigin: 'Surabaya' } : {}),
    };

    setLateDialogOpen(false);
    setChecking(true);
    setTimeout(() => {
      onCheckIn(record);
      setChecking(false);
    }, 600);
  }, [pendingCategory, workMode, gps, geofenceOk, sppdEta, onCheckIn]);

  const wmConfig = WORK_MODE_CONFIG[workMode];

  return (
    <>
      <Card className="border-emerald-200 dark:border-emerald-800/40 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
            <MapPin className="size-5" />
            Check-In Kehadiran
          </CardTitle>
          <CardDescription>Lakukan check-in kehadiran harian Anda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Live Clock */}
          <div className="rounded-lg bg-white/60 dark:bg-black/20 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Waktu Sekarang</p>
              <LiveClock />
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-muted-foreground mb-1">Tanggal</p>
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Work Mode Selector */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Mode Kerja</Label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(WORK_MODE_CONFIG) as WorkMode[]).map((wm) => {
                const cfg = WORK_MODE_CONFIG[wm];
                const Icon = cfg.icon;
                const isActive = workMode === wm;
                return (
                  <button
                    key={wm}
                    onClick={() => handleWorkModeChange(wm)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-sm'
                        : 'border-muted bg-background hover:border-emerald-300 dark:hover:border-emerald-700 text-muted-foreground'
                    }`}
                  >
                    <Icon className="size-5" />
                    <span className="text-xs font-bold">{cfg.label}</span>
                    <span className="text-[10px] leading-tight text-center hidden sm:block">{cfg.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* GPS Display */}
          <div className="rounded-lg bg-white/60 dark:bg-black/20 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Navigation className="size-3" /> GPS Coordinate
              </p>
              {workMode === 'wfo' && (
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                  geofenceOk
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                }`}>
                  {geofenceOk ? <CheckCircle className="size-3" /> : <AlertTriangle className="size-3" />}
                  {geofenceOk ? 'Dalam Geofence' : 'Di Luar Geofence'}
                </span>
              )}
              {workMode === 'wfa' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300">
                  <Wifi className="size-3" /> Lokasi Bebas
                </span>
              )}
              {workMode === 'sppd' && sppdEta && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
                  <Plane className="size-3" /> ETA: {sppdEta} menit
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="text-xs">
                <span className="text-muted-foreground">Lat: </span>
                <span className="font-mono font-semibold">{gps.lat.toFixed(6)}</span>
              </div>
              <div className="text-xs">
                <span className="text-muted-foreground">Lng: </span>
                <span className="font-mono font-semibold">{gps.lng.toFixed(6)}</span>
              </div>
            </div>
          </div>

          {/* SPPD ETA Info */}
          {workMode === 'sppd' && sppdEta && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800/40 bg-amber-50/50 dark:bg-amber-950/20 p-3">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 mb-1">
                <Plane className="size-4" />
                <span className="text-sm font-semibold">Informasi SPPD</span>
              </div>
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Estimasi waktu tiba dari <span className="font-semibold">Surabaya</span>:{' '}
                <span className="font-bold">{sppdEta} menit</span> ({Math.floor(sppdEta / 60)} jam {sppdEta % 60} menit)
              </p>
            </div>
          )}

          {/* Geofence warning for WFO */}
          {workMode === 'wfo' && !geofenceOk && (
            <div className="rounded-lg border border-red-200 dark:border-red-800/40 bg-red-50/50 dark:bg-red-950/20 p-3 flex items-start gap-2">
              <AlertTriangle className="size-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Di Luar Area Geofence</p>
                <p className="text-xs text-red-600 dark:text-red-400">Anda harus berada dalam radius geofence kantor untuk check-in WFO.</p>
              </div>
            </div>
          )}

          {/* Check-In Button */}
          <Button
            onClick={handleCheckIn}
            disabled={hasCheckedInToday || checking || (workMode === 'wfo' && !geofenceOk)}
            className="w-full h-12 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
          >
            {checking ? (
              <Loader2 className="size-5 animate-spin mr-2" />
            ) : hasCheckedInToday ? (
              <CheckCircle className="size-5 mr-2" />
            ) : (
              <MapPin className="size-5 mr-2" />
            )}
            {checking ? 'Memproses...' : hasCheckedInToday ? 'Sudah Check-In Hari Ini' : 'Check-In Sekarang'}
          </Button>
        </CardContent>
      </Card>

      {/* Late Reason Dialog */}
      <LateReasonDialog
        open={lateDialogOpen}
        onOpenChange={setLateDialogOpen}
        category={pendingCategory}
        checkInTime={pendingTime}
        onConfirm={handleLateConfirm}
      />
    </>
  );
}

// ============================================================
// Attendance Summary Cards
// ============================================================

function AttendanceSummaryCards({ records }: { records: AttendanceRecord[] }) {
  const today = getTodayStr();
  const todayRecords = records.filter((r) => r.date === today);

  const counts = useMemo(() => {
    const c = { excellent: 0, normal: 0, bad: 0, danger: 0, wfo: 0, wfa: 0, sppd: 0 };
    for (const r of todayRecords) {
      c[r.category]++;
      c[r.workMode]++;
    }
    return c;
  }, [todayRecords]);

  const total = todayRecords.length;

  const summaryItems = [
    { label: 'Total Check-In', value: total, icon: Users, colorClass: 'text-emerald-600 dark:text-emerald-400', bgClass: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { label: 'Excellent', value: counts.excellent, icon: CheckCircle, colorClass: 'text-emerald-600 dark:text-emerald-400', bgClass: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { label: 'Normal', value: counts.normal, icon: Clock, colorClass: 'text-teal-600 dark:text-teal-400', bgClass: 'bg-teal-100 dark:bg-teal-900/30' },
    { label: 'Bad', value: counts.bad, icon: AlertTriangle, colorClass: 'text-amber-600 dark:text-amber-400', bgClass: 'bg-amber-100 dark:bg-amber-900/30' },
    { label: 'Danger', value: counts.danger, icon: AlertTriangle, colorClass: 'text-red-600 dark:text-red-400', bgClass: 'bg-red-100 dark:bg-red-900/30' },
  ];

  const modeItems = [
    { label: 'WFO', value: counts.wfo, icon: Building2, colorClass: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'WFA', value: counts.wfa, icon: Wifi, colorClass: 'text-teal-600 dark:text-teal-400' },
    { label: 'SPPD', value: counts.sppd, icon: Plane, colorClass: 'text-amber-600 dark:text-amber-400' },
  ];

  return (
    <div className="space-y-4">
      {/* Category Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {summaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="py-4">
              <CardContent className="flex items-center gap-3 px-4">
                <div className={`flex items-center justify-center size-10 rounded-lg ${item.bgClass}`}>
                  <Icon className={`size-5 ${item.colorClass}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* KPI Delta Summary */}
      {total > 0 && (
        <Card className="py-3 border-amber-200/60 dark:border-amber-800/40">
          <CardContent className="px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">&Delta; Attendance &rarr; KPI</p>
                <p className="text-[10px] text-muted-foreground">
                  Excellent +5 | Normal 0 | Bad -10 | Danger -20
                </p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold font-mono ${getKPIDeltaColor(
                  counts.excellent * ATTENDANCE_KPI_DELTA.excellent +
                  counts.normal * ATTENDANCE_KPI_DELTA.normal +
                  counts.bad * ATTENDANCE_KPI_DELTA.bad +
                  counts.danger * ATTENDANCE_KPI_DELTA.danger
                )}`}>
                  {formatKPIDelta(
                    counts.excellent * ATTENDANCE_KPI_DELTA.excellent +
                    counts.normal * ATTENDANCE_KPI_DELTA.normal +
                    counts.bad * ATTENDANCE_KPI_DELTA.bad +
                    counts.danger * ATTENDANCE_KPI_DELTA.danger
                  )} KPI
                </p>
                <p className="text-[10px] text-muted-foreground">Total hari ini</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Work Mode Distribution */}
      <Card className="py-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Distribusi Mode Kerja Hari Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {modeItems.map((item) => {
              const Icon = item.icon;
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.label} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-muted/50">
                  <Icon className={`size-5 ${item.colorClass}`} />
                  <span className="text-lg font-bold tabular-nums">{item.value}</span>
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{pct}%</span>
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
// Attendance History Table
// ============================================================

function AttendanceHistoryTable({
  records,
  showName,
}: {
  records: AttendanceRecord[];
  showName: boolean;
}) {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterWorkMode, setFilterWorkMode] = useState<string>('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  const userMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of mockUsers) map.set(u.id, u.name);
    return map;
  }, []);

  const filteredRecords = useMemo(() => {
    let result = [...records];
    if (filterCategory !== 'all') result = result.filter((r) => r.category === filterCategory);
    if (filterWorkMode !== 'all') result = result.filter((r) => r.workMode === filterWorkMode);
    if (filterDateFrom) result = result.filter((r) => r.date >= filterDateFrom);
    if (filterDateTo) result = result.filter((r) => r.date <= filterDateTo);
    return result.sort((a, b) => b.date.localeCompare(a.date) || b.checkIn.localeCompare(a.checkIn));
  }, [records, filterCategory, filterWorkMode, filterDateFrom, filterDateTo]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
          <Clock className="size-5" />
          Riwayat Kehadiran
        </CardTitle>
        <CardDescription>
          {showName ? 'Semua catatan kehadiran karyawan' : 'Catatan kehadiran Anda'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Kategori</Label>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[130px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                <SelectItem value="excellent">Excellent</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="bad">Bad</SelectItem>
                <SelectItem value="danger">Danger</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Mode Kerja</Label>
            <Select value={filterWorkMode} onValueChange={setFilterWorkMode}>
              <SelectTrigger className="w-[130px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                <SelectItem value="wfo">WFO</SelectItem>
                <SelectItem value="wfa">WFA</SelectItem>
                <SelectItem value="sppd">SPPD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Dari Tanggal</Label>
            <Input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="w-[150px] h-8 text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Sampai Tanggal</Label>
            <Input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="w-[150px] h-8 text-xs"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Tanggal</TableHead>
                {showName && <TableHead className="text-xs">Nama</TableHead>}
                <TableHead className="text-xs">Check-In</TableHead>
                <TableHead className="text-xs">Kategori</TableHead>
                <TableHead className="text-xs">Mode</TableHead>
                <TableHead className="text-xs">Geofence</TableHead>
                <TableHead className="text-xs">Alasan Terlambat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={showName ? 7 : 6} className="text-center text-muted-foreground py-8">
                    Tidak ada data kehadiran
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="text-xs font-medium">{formatDate(record.date)}</TableCell>
                    {showName && (
                      <TableCell className="text-xs font-medium">
                        {userMap.get(record.userId) || record.userId}
                      </TableCell>
                    )}
                    <TableCell className="text-xs font-mono font-semibold">{record.checkIn}</TableCell>
                    <TableCell>
                      <CategoryBadge category={record.category} showKPIImpact />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {WORK_MODE_CONFIG[record.workMode].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {record.workMode === 'wfo' ? (
                        <span className={record.isWithinGeofence ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                          {record.isWithinGeofence ? '✓ Di Dalam' : '✗ Di Luar'}
                        </span>
                      ) : record.workMode === 'wfa' ? (
                        <span className="text-teal-600 dark:text-teal-400">N/A (WFA)</span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400">
                          SPPD{record.sppdEta ? ` (${record.sppdEta}m)` : ''}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                      {record.lateReason || '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-muted-foreground text-right">
          Menampilkan {filteredRecords.length} dari {records.length} catatan
        </p>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Geofence Info (for HRD / Super Admin)
// ============================================================

function GeofenceInfo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
          <Shield className="size-5" />
          Konfigurasi Geofence
        </CardTitle>
        <CardDescription>Lokasi geofence yang dikonfigurasi untuk validasi WFO</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockGeofences.map((gf) => (
            <div
              key={gf.id}
              className="rounded-lg border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/30 dark:bg-emerald-950/10 p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">{gf.name}</span>
                </div>
                <Badge
                  variant={gf.isActive ? 'default' : 'secondary'}
                  className={gf.isActive ? 'bg-emerald-600 text-white' : ''}
                >
                  {gf.isActive ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Latitude: </span>
                  <span className="font-mono font-semibold">{gf.latitude.toFixed(4)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Longitude: </span>
                  <span className="font-mono font-semibold">{gf.longitude.toFixed(4)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Radius: </span>
                  <span className="font-semibold">{gf.radiusMeters} meter</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Main Attendance Module
// ============================================================

export function AttendanceModule() {
  const { currentUser } = useAppStore();
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(mockAttendance);

  const role = currentUser?.role || 'karyawan';
  const userId = currentUser?.id || 'u2';
  const isHRDOrAdmin = role === 'hrd' || role === 'super_admin';
  const isKaryawan = role === 'karyawan';

  // Determine which records to show
  const visibleRecords = useMemo(() => {
    if (isHRDOrAdmin) return attendanceRecords;
    return attendanceRecords.filter((r) => r.userId === userId);
  }, [attendanceRecords, isHRDOrAdmin, userId]);

  const hasCheckedInToday = useMemo(() => {
    const today = getTodayStr();
    return attendanceRecords.some((r) => r.userId === userId && r.date === today);
  }, [attendanceRecords, userId]);

  const handleCheckIn = useCallback((record: AttendanceRecord) => {
    const fullRecord: AttendanceRecord = { ...record, userId };
    setAttendanceRecords((prev) => [fullRecord, ...prev]);
  }, [userId]);

  return (
    <div className="space-y-6 p-1">
      {/* Summary Cards */}
      <AttendanceSummaryCards records={attendanceRecords} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Check-In Panel (for Karyawan) */}
        {isKaryawan && (
          <CheckInPanel onCheckIn={handleCheckIn} hasCheckedInToday={hasCheckedInToday} />
        )}

        {/* Geofence Info (for HRD / Super Admin) */}
        {isHRDOrAdmin && <GeofenceInfo />}

        {/* If Karyawan, add a small geofence info summary */}
        {isKaryawan && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                <Shield className="size-4" />
                Info Geofence
              </CardTitle>
              <CardDescription>Kantor yang dikonfigurasi untuk check-in WFO</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockGeofences.filter((g) => g.isActive).map((gf) => (
                  <div key={gf.id} className="flex items-center gap-2 text-xs p-2 rounded-md bg-muted/50">
                    <MapPin className="size-3 text-emerald-500 shrink-0" />
                    <span className="font-medium truncate">{gf.name}</span>
                    <span className="text-muted-foreground ml-auto whitespace-nowrap">∅ {gf.radiusMeters}m</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* History Table */}
      <AttendanceHistoryTable records={visibleRecords} showName={isHRDOrAdmin} />
    </div>
  );
}
