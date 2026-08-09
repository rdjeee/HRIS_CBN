'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { mockGeofences, mockUsers, mockProjects } from '@/lib/mock-data';
import type { GeofenceConfig, UserRole, KaryawanSubRole, KPIWeights } from '@/lib/types';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import {
  Settings, MapPin, Clock, Shield, Users, Server, Info,
  Plus, Pencil, ToggleLeft, Navigation, Globe, Lock,
  Building2, Layers, Target, Flame, Code2, GitBranch,
  AlertTriangle, CheckCircle2, Unlock, Crown, Eye,
  Wrench, Palette, ServerIcon, TestTube2, UserCog,
  SlidersHorizontal, FileText, Briefcase, Sparkles,
  Cpu, MonitorSmartphone, ChevronRight, AlertCircle,
} from 'lucide-react';

// ============================================================
// Types
// ============================================================

interface GeofenceLocal {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isActive: boolean;
}

interface AttendanceSettingsLocal {
  workStartTime: string;
  normalEnd: string;
  badEnd: string;
  dangerStart: string;
}

interface SystemConfigLocal {
  wipLimitDefault: number;
  sprintDurationDefault: number;
  kpiWeightQuality: number;
  kpiWeightDelivery: number;
  kpiWeightCollaboration: number;
  kpiWeightAttendance: number;
  burnoutThresholdHigh: number;
  burnoutThresholdMedium: number;
}

// ============================================================
// Role & Sub-Role helpers
// ============================================================

const roleLabels: Record<UserRole, string> = {
  direktur: 'Direktur',
  hrd: 'HRD',
  karyawan: 'Karyawan',
  super_admin: 'Super Admin',
};

const roleBadgeClass: Record<UserRole, string> = {
  direktur: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200',
  hrd: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300 border-teal-200',
  karyawan: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200',
  super_admin: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200',
};

const subRoleLabels: Record<KaryawanSubRole, string> = {
  backend_developer: 'Backend Developer',
  frontend_developer: 'Frontend Developer',
  qa: 'QA Engineer',
  technical_leader: 'Technical Leader',
  ui_ux_designer: 'UI/UX Designer',
  devops: 'DevOps Engineer',
};

const subRoleBadgeClass: Record<KaryawanSubRole, string> = {
  backend_developer: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300 border-cyan-200',
  frontend_developer: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200',
  qa: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200',
  technical_leader: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200',
  ui_ux_designer: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200',
  devops: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300 border-teal-200',
};

function SubRoleIcon({ subRole, className = 'size-4' }: { subRole: KaryawanSubRole; className?: string }) {
  switch (subRole) {
    case 'backend_developer': return <ServerIcon className={className} />;
    case 'frontend_developer': return <MonitorSmartphone className={className} />;
    case 'qa': return <TestTube2 className={className} />;
    case 'technical_leader': return <Crown className={className} />;
    case 'ui_ux_designer': return <Palette className={className} />;
    case 'devops': return <Wrench className={className} />;
  }
}

// ============================================================
// Access Denied
// ============================================================

function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
      <Card className="w-full max-w-md border-red-200 bg-gradient-to-br from-red-50/50 to-orange-50/30 dark:from-red-950/20 dark:to-orange-950/10">
        <CardHeader className="items-center text-center">
          <div className="flex items-center justify-center size-14 rounded-xl bg-red-100 dark:bg-red-900/40 mb-2">
            <Lock className="size-7 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-xl text-red-900 dark:text-red-100">
            Akses Ditolak
          </CardTitle>
          <CardDescription>Modul Pengaturan hanya tersedia untuk Super Admin</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">
            Anda tidak memiliki izin untuk mengakses konfigurasi sistem.
            Hubungi administrator jika Anda memerlukan akses.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Section: Geofence Configuration
// ============================================================

function GeofenceSection() {
  const [geofences, setGeofences] = useState<GeofenceLocal[]>(
    mockGeofences.map((g) => ({ ...g }))
  );
  const [editGeo, setEditGeo] = useState<GeofenceLocal | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newGeo, setNewGeo] = useState<Partial<GeofenceLocal>>({
    name: '',
    latitude: -6.2,
    longitude: 106.8,
    radiusMeters: 200,
    isActive: true,
  });

  const toggleActive = (id: string) => {
    setGeofences((prev) =>
      prev.map((g) => (g.id === id ? { ...g, isActive: !g.isActive } : g))
    );
  };

  const saveEdit = () => {
    if (!editGeo) return;
    setGeofences((prev) =>
      prev.map((g) => (g.id === editGeo.id ? { ...editGeo } : g))
    );
    setEditGeo(null);
  };

  const addGeofence = () => {
    if (!newGeo.name || newGeo.latitude == null || newGeo.longitude == null) return;
    const geo: GeofenceLocal = {
      id: `g${Date.now()}`,
      name: newGeo.name,
      latitude: newGeo.latitude,
      longitude: newGeo.longitude,
      radiusMeters: newGeo.radiusMeters ?? 200,
      isActive: newGeo.isActive ?? true,
    };
    setGeofences((prev) => [...prev, geo]);
    setNewGeo({ name: '', latitude: -6.2, longitude: 106.8, radiusMeters: 200, isActive: true });
    setIsAddOpen(false);
  };

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
              <MapPin className="size-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Konfigurasi Geofence</CardTitle>
              <CardDescription>Lokasi geofence untuk validasi absensi WFO</CardDescription>
            </div>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="size-4 mr-1" /> Tambah
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Lokasi Geofence</DialogTitle>
                <DialogDescription>Tambahkan lokasi geofence baru untuk absensi</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="new-name">Nama Lokasi</Label>
                  <Input id="new-name" value={newGeo.name ?? ''} onChange={(e) => setNewGeo((p) => ({ ...p, name: e.target.value }))} placeholder="Nama lokasi..." />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label htmlFor="new-lat">Latitude</Label>
                    <Input id="new-lat" type="number" step="0.0001" value={newGeo.latitude ?? ''} onChange={(e) => setNewGeo((p) => ({ ...p, latitude: parseFloat(e.target.value) || 0 }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="new-lng">Longitude</Label>
                    <Input id="new-lng" type="number" step="0.0001" value={newGeo.longitude ?? ''} onChange={(e) => setNewGeo((p) => ({ ...p, longitude: parseFloat(e.target.value) || 0 }))} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="new-radius">Radius (meter)</Label>
                  <Input id="new-radius" type="number" value={newGeo.radiusMeters ?? 200} onChange={(e) => setNewGeo((p) => ({ ...p, radiusMeters: parseInt(e.target.value) || 200 }))} />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Batal</Button>
                </DialogClose>
                <Button onClick={addGeofence} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Simpan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {geofences.map((geo) => (
            <div
              key={geo.id}
              className={`rounded-lg border p-4 transition-colors ${
                geo.isActive
                  ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-slate-50/30 dark:border-slate-700 dark:bg-slate-900/20'
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-semibold text-sm truncate">{geo.name}</span>
                    <Badge variant="outline" className={geo.isActive ? 'border-emerald-300 text-emerald-700 dark:border-emerald-600 dark:text-emerald-400' : 'border-slate-300 text-slate-500'}>
                      {geo.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Globe className="size-3.5 shrink-0" />
                      <span>Lat: {geo.latitude.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Globe className="size-3.5 shrink-0" />
                      <span>Lng: {geo.longitude.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>Radius: {geo.radiusMeters}m</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Dialog open={editGeo?.id === geo.id} onOpenChange={(open) => { if (!open) setEditGeo(null); }}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" onClick={() => setEditGeo({ ...geo })}>
                        <Pencil className="size-3.5 mr-1" /> Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Geofence</DialogTitle>
                        <DialogDescription>Ubah koordinat dan radius lokasi</DialogDescription>
                      </DialogHeader>
                      {editGeo && (
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label>Nama Lokasi</Label>
                            <Input value={editGeo.name} onChange={(e) => setEditGeo((p) => p ? { ...p, name: e.target.value } : p)} />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                              <Label>Latitude</Label>
                              <Input type="number" step="0.0001" value={editGeo.latitude} onChange={(e) => setEditGeo((p) => p ? { ...p, latitude: parseFloat(e.target.value) || 0 } : p)} />
                            </div>
                            <div className="grid gap-2">
                              <Label>Longitude</Label>
                              <Input type="number" step="0.0001" value={editGeo.longitude} onChange={(e) => setEditGeo((p) => p ? { ...p, longitude: parseFloat(e.target.value) || 0 } : p)} />
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <Label>Radius (meter)</Label>
                            <Input type="number" value={editGeo.radiusMeters} onChange={(e) => setEditGeo((p) => p ? { ...p, radiusMeters: parseInt(e.target.value) || 200 } : p)} />
                          </div>
                        </div>
                      )}
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button onClick={saveEdit} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                          Simpan
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <div className="flex items-center gap-2">
                    <Switch checked={geo.isActive} onCheckedChange={() => toggleActive(geo.id)} />
                  </div>
                </div>
              </div>
              {/* Visual map placeholder */}
              <div className="mt-3 rounded-md border border-dashed border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/10 p-3">
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 mb-1">
                  <MapPin className="size-3.5" />
                  <span className="font-medium">Visualisasi Peta</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                  <div className="rounded bg-white dark:bg-slate-800 p-1.5 text-center border">
                    <div className="text-[10px] uppercase tracking-wider mb-0.5">Latitude</div>
                    <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">{geo.latitude.toFixed(6)}</div>
                  </div>
                  <div className="rounded bg-white dark:bg-slate-800 p-1.5 text-center border">
                    <div className="text-[10px] uppercase tracking-wider mb-0.5">Longitude</div>
                    <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">{geo.longitude.toFixed(6)}</div>
                  </div>
                  <div className="rounded bg-white dark:bg-slate-800 p-1.5 text-center border">
                    <div className="text-[10px] uppercase tracking-wider mb-0.5">Radius</div>
                    <div className="font-mono font-semibold text-teal-700 dark:text-teal-300">{geo.radiusMeters}m</div>
                  </div>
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
// Section: Company GPS Coordinates
// ============================================================

function CompanyGPSSection() {
  const [hqLat, setHqLat] = useState(-6.2088);
  const [hqLng, setHqLng] = useState(106.8456);
  const [hqRadius, setHqRadius] = useState(200);

  return (
    <Card className="border-teal-200 dark:border-teal-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Building2 className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Koordinat GPS Perusahaan</CardTitle>
            <CardDescription>Lokasi pusat untuk geofencing</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/20 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="size-4 text-teal-600 dark:text-teal-400" />
            <span className="font-semibold text-sm">PT Cyber Blitz Nusantara HQ</span>
            <Badge variant="outline" className="border-teal-300 text-teal-700 dark:border-teal-600 dark:text-teal-400">Primary</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="hq-lat">Latitude</Label>
              <Input
                id="hq-lat"
                type="number"
                step="0.0001"
                value={hqLat}
                onChange={(e) => setHqLat(parseFloat(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hq-lng">Longitude</Label>
              <Input
                id="hq-lng"
                type="number"
                step="0.0001"
                value={hqLng}
                onChange={(e) => setHqLng(parseFloat(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hq-radius">Radius (meter)</Label>
              <Input
                id="hq-radius"
                type="number"
                value={hqRadius}
                onChange={(e) => setHqRadius(parseInt(e.target.value) || 200)}
              />
            </div>
          </div>
        </div>
        <Alert className="border-teal-200 dark:border-teal-800 bg-teal-50/20 dark:bg-teal-950/10">
          <Info className="size-4 text-teal-600" />
          <AlertDescription className="text-sm text-teal-700 dark:text-teal-300">
            Radius default 200m menentukan area geofence. Karyawan WFO harus berada dalam radius ini saat check-in.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Section: Attendance Settings
// ============================================================

function AttendanceSettingsSection() {
  const [settings, setSettings] = useState<AttendanceSettingsLocal>({
    workStartTime: '08:00',
    normalEnd: '08:30',
    badEnd: '09:00',
    dangerStart: '09:00',
  });

  const update = (key: keyof AttendanceSettingsLocal, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const timeSlots = [
    { key: 'workStartTime' as const, label: 'Jam Masuk Kerja', description: 'Waktu mulai kerja normal', color: 'emerald' },
    { key: 'normalEnd' as const, label: 'Batas Normal', description: 'Check-in setelah ini = kategori Normal', color: 'teal' },
    { key: 'badEnd' as const, label: 'Batas Terlambat', description: 'Check-in setelah ini = kategori Bad', color: 'amber' },
    { key: 'dangerStart' as const, label: 'Batas Danger', description: 'Check-in setelah ini = kategori Danger', color: 'red' },
  ];

  const colorMap: Record<string, string> = {
    emerald: 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30',
    teal: 'border-teal-300 bg-teal-50 dark:border-teal-700 dark:bg-teal-950/30',
    amber: 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30',
    red: 'border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/30',
  };

  const inputColorMap: Record<string, string> = {
    emerald: 'focus-visible:ring-emerald-500',
    teal: 'focus-visible:ring-teal-500',
    amber: 'focus-visible:ring-amber-500',
    red: 'focus-visible:ring-red-500',
  };

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <Clock className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Pengaturan Absensi</CardTitle>
            <CardDescription>Konfigurasi waktu dan threshold keterlambatan</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {timeSlots.map((slot) => (
          <div
            key={slot.key}
            className={`rounded-lg border p-4 ${colorMap[slot.color]}`}
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <div className="font-semibold text-sm">{slot.label}</div>
                <div className="text-xs text-muted-foreground">{slot.description}</div>
              </div>
              <Input
                type="time"
                value={settings[slot.key]}
                onChange={(e) => update(slot.key, e.target.value)}
                className={`w-32 font-mono text-center ${inputColorMap[slot.color]}`}
              />
            </div>
          </div>
        ))}
        <Separator />
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-3.5 text-emerald-500" />
            <span><strong>Excellent:</strong> Check-in sebelum {settings.workStartTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-3.5 text-teal-500" />
            <span><strong>Normal:</strong> {settings.workStartTime} – {settings.normalEnd}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 text-amber-500" />
            <span><strong>Bad:</strong> {settings.normalEnd} – {settings.badEnd}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 text-red-500" />
            <span><strong>Danger:</strong> Setelah {settings.dangerStart}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Section: System Configuration
// ============================================================

function SystemConfigSection() {
  const [config, setConfig] = useState<SystemConfigLocal>({
    wipLimitDefault: 3,
    sprintDurationDefault: 14,
    kpiWeightQuality: 25,
    kpiWeightDelivery: 25,
    kpiWeightCollaboration: 25,
    kpiWeightAttendance: 25,
    burnoutThresholdHigh: 50,
    burnoutThresholdMedium: 35,
  });

  const update = <K extends keyof SystemConfigLocal>(key: K, value: number) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="border-teal-200 dark:border-teal-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Settings className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Konfigurasi Sistem</CardTitle>
            <CardDescription>Parameter default untuk proyek dan KPI</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Project Defaults */}
        <div>
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Layers className="size-4 text-teal-600 dark:text-teal-400" />
            Default Proyek
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-teal-200 dark:border-teal-800 p-3 space-y-2">
              <Label htmlFor="wip-limit" className="text-xs">WIP Limit Default (Kanban)</Label>
              <Input
                id="wip-limit"
                type="number"
                min={1}
                max={10}
                value={config.wipLimitDefault}
                onChange={(e) => update('wipLimitDefault', parseInt(e.target.value) || 3)}
              />
              <p className="text-[11px] text-muted-foreground">Batasan Work In Progress untuk kolom Ready for QA</p>
            </div>
            <div className="rounded-lg border border-teal-200 dark:border-teal-800 p-3 space-y-2">
              <Label htmlFor="sprint-dur" className="text-xs">Sprint Duration Default (Scrum)</Label>
              <Input
                id="sprint-dur"
                type="number"
                min={7}
                max={30}
                value={config.sprintDurationDefault}
                onChange={(e) => update('sprintDurationDefault', parseInt(e.target.value) || 14)}
              />
              <p className="text-[11px] text-muted-foreground">Durasi sprint dalam hari</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* KPI Scoring Weights */}
        <div>
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Target className="size-4 text-emerald-600 dark:text-emerald-400" />
            Bobot Skor KPI
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {([
              { key: 'kpiWeightQuality' as const, label: 'Quality', color: 'emerald' },
              { key: 'kpiWeightDelivery' as const, label: 'Delivery', color: 'teal' },
              { key: 'kpiWeightCollaboration' as const, label: 'Collaboration', color: 'amber' },
              { key: 'kpiWeightAttendance' as const, label: 'Attendance', color: 'sky' },
            ]).map((w) => (
              <div key={w.key} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-1">
                <Label className="text-xs">{w.label}</Label>
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={config[w.key]}
                    onChange={(e) => update(w.key, parseInt(e.target.value) || 0)}
                    className="font-mono text-center"
                  />
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            Total: {config.kpiWeightQuality + config.kpiWeightDelivery + config.kpiWeightCollaboration + config.kpiWeightAttendance}%
            {config.kpiWeightQuality + config.kpiWeightDelivery + config.kpiWeightCollaboration + config.kpiWeightAttendance !== 100 && (
              <span className="text-amber-600 dark:text-amber-400 ml-1 font-medium">(harus 100%)</span>
            )}
          </div>
        </div>

        <Separator />

        {/* Burnout Thresholds */}
        <div>
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Flame className="size-4 text-red-500" />
            Threshold Burnout
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50/30 dark:bg-red-950/10 p-3 space-y-2">
              <Label htmlFor="burnout-high" className="text-xs text-red-700 dark:text-red-300">High Risk Threshold</Label>
              <Input
                id="burnout-high"
                type="number"
                min={0}
                max={100}
                value={config.burnoutThresholdHigh}
                onChange={(e) => update('burnoutThresholdHigh', parseInt(e.target.value) || 50)}
              />
              <p className="text-[11px] text-muted-foreground">Indeks burnout ≥ ini = risiko tinggi</p>
            </div>
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10 p-3 space-y-2">
              <Label htmlFor="burnout-med" className="text-xs text-amber-700 dark:text-amber-300">Medium Risk Threshold</Label>
              <Input
                id="burnout-med"
                type="number"
                min={0}
                max={100}
                value={config.burnoutThresholdMedium}
                onChange={(e) => update('burnoutThresholdMedium', parseInt(e.target.value) || 35)}
              />
              <p className="text-[11px] text-muted-foreground">Indeks burnout ≥ ini = risiko sedang</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Section: User Management (UPDATED with subRole)
// ============================================================

function UserManagementSection() {
  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <UserCog className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Manajemen Pengguna</CardTitle>
            <CardDescription>Daftar semua pengguna, peran, dan sub-role</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/20 dark:bg-emerald-950/10">
          <Shield className="size-4 text-emerald-600" />
          <AlertDescription className="text-sm text-emerald-700 dark:text-emerald-300">
            Sistem secara permanen hanya memiliki 4 peran basis: <strong>Direktur</strong>, <strong>HRD</strong>, <strong>Karyawan</strong>, dan <strong>Super Admin</strong>. Peran tidak dapat diubah.
          </AlertDescription>
        </Alert>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-emerald-50/50 dark:bg-emerald-950/20">
                <TableHead className="text-xs">Nama</TableHead>
                <TableHead className="text-xs hidden sm:table-cell">Email</TableHead>
                <TableHead className="text-xs">Posisi</TableHead>
                <TableHead className="text-xs hidden md:table-cell">Departemen</TableHead>
                <TableHead className="text-xs">Peran</TableHead>
                <TableHead className="text-xs">Sub-Role</TableHead>
                <TableHead className="text-xs">Team Lead</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="text-sm font-medium">{user.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground font-mono text-xs hidden sm:table-cell">{user.email}</TableCell>
                  <TableCell className="text-sm">{user.position}</TableCell>
                  <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{user.department}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[11px] ${roleBadgeClass[user.role]}`}>
                      {roleLabels[user.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.subRole ? (
                      <Badge variant="outline" className={`text-[11px] gap-1 ${subRoleBadgeClass[user.subRole]}`}>
                        <SubRoleIcon subRole={user.subRole} className="size-3" />
                        {subRoleLabels[user.subRole]}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {user.isTeamLead ? (
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700 text-[11px]">
                        <Crown className="size-3 mr-1" /> Lead
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
          <span>Total: {mockUsers.length} pengguna</span>
          <span>Direktur: {mockUsers.filter((u) => u.role === 'direktur').length}</span>
          <span>HRD: {mockUsers.filter((u) => u.role === 'hrd').length}</span>
          <span>Karyawan: {mockUsers.filter((u) => u.role === 'karyawan').length}</span>
          <span>Super Admin: {mockUsers.filter((u) => u.role === 'super_admin').length}</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Section: System Info
// ============================================================

function SystemInfoSection() {
  return (
    <Card className="border-teal-200 dark:border-teal-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Server className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Informasi Sistem</CardTitle>
            <CardDescription>Arsitektur dan versi HRIS</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Decoupled Architecture */}
        <div className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-950/20 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Code2 className="size-5 text-teal-600 dark:text-teal-400" />
            <h4 className="font-semibold text-sm">Arsitektur Decoupled</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            HRIS menggunakan arsitektur decoupled (terpisah) antara Frontend dan Backend.
            Kedua layer bekerja secara independen dan berkomunikasi melalui REST API.
          </p>
          <div className="space-y-2">
            <div className="flex items-start gap-2 text-sm">
              <GitBranch className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-emerald-700 dark:text-emerald-300">HRIS tidak menyimpan source code</strong> — repositori kode disimpan di GitHub/GitLab secara terpisah.
              </span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <GitBranch className="size-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-teal-700 dark:text-teal-300">API-First:</strong> Tim Frontend dan Backend bekerja paralel menggunakan Kontrak API (OpenAPI/Swagger).
              </span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Version Info */}
        <div>
          <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Info className="size-4 text-teal-600 dark:text-teal-400" />
            Versi Sistem
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'HRIS Version', value: '2.1.0', icon: '📦' },
              { label: 'API Version', value: 'v2.1', icon: '🔗' },
              { label: 'Frontend', value: 'Next.js 16', icon: '⚡' },
              { label: 'Database', value: 'SQLite (Prisma)', icon: '🗄️' },
              { label: 'UI Library', value: 'shadcn/ui', icon: '🎨' },
              { label: 'Authentication', value: 'NextAuth.js v4', icon: '🔐' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 flex items-center gap-3"
              >
                <span className="text-lg" role="img" aria-label={item.label}>{item.icon}</span>
                <div>
                  <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{item.label}</div>
                  <div className="text-sm font-semibold">{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// NEW Section: KPI Weight Configuration Dashboard
// ============================================================

function KPIWeightConfigSection() {
  const [projectWeights, setProjectWeights] = useState(
    mockProjects.map((p) => ({
      id: p.id,
      name: p.name,
      status: p.status,
      methodology: p.methodology,
      weights: { ...p.kpiWeights },
      locked: p.kpiWeightsLocked,
      bonusCap: p.bonusCap,
    }))
  );
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const handleWeightChange = (projectId: string, key: keyof KPIWeights, value: number[]) => {
    setProjectWeights((prev) =>
      prev.map((p) => {
        if (p.id !== projectId || p.locked) return p;
        const newVal = value[0] / 100;
        const newWeights = { ...p.weights, [key]: newVal };
        return { ...p, weights: newWeights };
      })
    );
  };

  const toggleEdit = (projectId: string) => {
    setEditingProjectId((prev) => (prev === projectId ? null : projectId));
  };

  const weightSum = (projectId: string) => {
    const p = projectWeights.find((pr) => pr.id === projectId);
    if (!p) return 0;
    return Math.round((p.weights.quality + p.weights.speed + p.weights.discipline) * 100);
  };

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <SlidersHorizontal className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Konfigurasi Bobot KPI per Proyek</CardTitle>
            <CardDescription>Kelola bobot Quality, Speed, Discipline dan Bonus Cap setiap proyek</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Rule Explanation */}
        <Alert className="border-amber-200 dark:border-amber-800 bg-amber-50/20 dark:bg-amber-950/10">
          <Lock className="size-4 text-amber-600" />
          <AlertDescription className="text-sm text-amber-700 dark:text-amber-300">
            <strong>No Mid-Project Re-weighting:</strong> Bobot KPI dikunci saat proyek berstatus Active. Perubahan hanya dapat dilakukan saat proyek masih Planning. Ini menjamin kepastian kontrak kerja dan mencegah &quot;moving goalposts&quot;.
          </AlertDescription>
        </Alert>

        {/* Project List */}
        <div className="space-y-3">
          {projectWeights.map((project) => {
            const isEditing = editingProjectId === project.id;
            const canEdit = !project.locked;
            const sum = weightSum(project.id);
            const isValid = sum === 100;

            return (
              <div
                key={project.id}
                className={`rounded-lg border p-4 transition-colors ${
                  project.locked
                    ? 'border-slate-200 bg-slate-50/30 dark:border-slate-700 dark:bg-slate-900/20'
                    : 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/20'
                }`}
              >
                {/* Project Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-semibold text-sm">{project.name}</span>
                    <Badge variant="outline" className={
                      project.status === 'planning'
                        ? 'border-amber-300 text-amber-700 dark:border-amber-600 dark:text-amber-400 text-[10px]'
                        : project.status === 'active'
                        ? 'border-emerald-300 text-emerald-700 dark:border-emerald-600 dark:text-emerald-400 text-[10px]'
                        : 'border-slate-300 text-slate-500 text-[10px]'
                    }>
                      {project.status === 'planning' ? 'Planning' : project.status === 'active' ? 'Active' : project.status === 'done' ? 'Done' : 'On Hold'}
                    </Badge>
                    <Badge variant="outline" className="border-teal-300 text-teal-700 dark:border-teal-600 dark:text-teal-400 text-[10px]">
                      {project.methodology === 'scrum' ? 'Scrum' : 'Kanban'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {project.locked ? (
                      <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700 text-[10px]">
                        <Lock className="size-3 mr-1" /> Dikunci
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700 text-[10px]">
                        <Unlock className="size-3 mr-1" /> Tidak Dikunci
                      </Badge>
                    )}
                    {canEdit && (
                      <Button
                        size="sm"
                        variant={isEditing ? 'default' : 'outline'}
                        className={isEditing ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
                        onClick={() => toggleEdit(project.id)}
                      >
                        {isEditing ? 'Selesai' : 'Edit Bobot'}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Weight Display / Edit */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['quality', 'speed', 'discipline'] as const).map((key) => {
                    const labelMap = { quality: 'Quality', speed: 'Speed', discipline: 'Discipline' };
                    const colorMap = {
                      quality: 'text-emerald-700 dark:text-emerald-300',
                      speed: 'text-teal-700 dark:text-teal-300',
                      discipline: 'text-amber-700 dark:text-amber-300',
                    };
                    const barColorMap = {
                      quality: 'bg-emerald-500',
                      speed: 'bg-teal-500',
                      discipline: 'bg-amber-500',
                    };
                    const pct = Math.round(project.weights[key] * 100);

                    return (
                      <div key={key} className="rounded-md border border-slate-200 dark:border-slate-700 p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-semibold ${colorMap[key]}`}>{labelMap[key]}</span>
                          <span className="text-sm font-bold">{pct}%</span>
                        </div>
                        {isEditing && !project.locked ? (
                          <Slider
                            value={[pct]}
                            min={0}
                            max={100}
                            step={5}
                            onValueChange={(v) => handleWeightChange(project.id, key, v)}
                            className="mt-1"
                          />
                        ) : (
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div className={`h-full rounded-full ${barColorMap[key]} transition-all`} style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Bonus Cap + Validation */}
                <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Sparkles className="size-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-muted-foreground">Bonus Cap:</span>
                      <span className="font-bold">{project.bonusCap} pts</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="text-muted-foreground">Total:</span>
                      <span className={`font-bold ${isValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{sum}%</span>
                      {!isValid && <span className="text-xs text-red-600 dark:text-red-400">(harus 100%)</span>}
                    </div>
                  </div>
                  {project.locked && (
                    <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle className="size-3.5" />
                      <span>Dikunci - Tidak dapat diubah</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Formula Reminder */}
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-sm">Formula KPI Tertimbang</span>
          </div>
          <p className="text-sm text-muted-foreground font-mono">
            KPI = (W<sub>Q</sub> × Quality) + (W<sub>S</sub> × Speed) + (W<sub>D</sub> × Discipline)
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Dimana W<sub>Q</sub> + W<sub>S</sub> + W<sub>D</sub> = 1.0 (100%)
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// NEW Section: Role & Authorization Mapping
// ============================================================

function RoleAuthorizationSection() {
  const roles = [
    {
      role: 'Direktur',
      icon: <Eye className="size-5 text-purple-600 dark:text-purple-400" />,
      iconBg: 'bg-purple-100 dark:bg-purple-900/40',
      badge: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-700',
      authLevel: 'Executive Overview / Reader',
      description: 'Memantau dasbor eksekutif, metrik KPI kolektif, status kesehatan proyek',
      permissions: ['Lihat dasbor eksekutif', 'Lihat KPI tim kolektif', 'Lihat status kesehatan proyek', 'Tidak dapat mengedit/mengubah data'],
    },
    {
      role: 'HRD',
      icon: <Users className="size-5 text-teal-600 dark:text-teal-400" />,
      iconBg: 'bg-teal-100 dark:bg-teal-900/40',
      badge: 'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-700',
      authLevel: 'Talent Orchestrator & Admin',
      description: 'Mengelola karyawan, presensi, proyek, Double Job, Team Lead appointment',
      permissions: ['CRUD karyawan', 'Kelola presensi & absensi', 'Kelola proyek & assignment', 'Approve Double Job', 'Appoint Team Lead', 'Lihat KPI semua karyawan'],
    },
    {
      role: 'Technical Leader',
      icon: <Crown className="size-5 text-amber-600 dark:text-amber-400" />,
      iconBg: 'bg-amber-100 dark:bg-amber-900/40',
      badge: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700',
      authLevel: 'Project Orchestrator (Atribut Temporer)',
      description: 'SDLC selection, backlog, Double Job approval, Co-Assignee, blocker handling',
      permissions: ['Pilih SDLC methodology', 'Kelola backlog & sprint', 'Approve Double Job request', 'Assign Co-Assignee', 'Handle blocker escalation', 'Buat tiket utama'],
    },
    {
      role: 'Karyawan (Backend/Frontend/QA)',
      icon: <Code2 className="size-5 text-emerald-600 dark:text-emerald-400" />,
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
      badge: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700',
      authLevel: 'Task Executor',
      description: 'Presensi, tiket creation (sub-tugas), Pull System, blocker report, staging URL',
      permissions: ['Check-in/check-out presensi', 'Buat sub-tugas (tiket)', 'Pull System: ambil tugas sendiri', 'Lapor blocker', 'Submit staging URL', 'Lihat KPI pribadi'],
    },
    {
      role: 'Super Admin',
      icon: <Shield className="size-5 text-rose-600 dark:text-rose-400" />,
      iconBg: 'bg-rose-100 dark:bg-rose-900/40',
      badge: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700',
      authLevel: 'System Config',
      description: 'GPS, geofence, system settings',
      permissions: ['Konfigurasi GPS & Geofence', 'Pengaturan absensi', 'Konfigurasi sistem & KPI weights', 'Manajemen pengguna (view)', 'Bobot KPI per proyek (planning)'],
    },
  ];

  return (
    <Card className="border-teal-200 dark:border-teal-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-teal-100 dark:bg-teal-900/40">
            <Shield className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Pemetaan Otorisasi (Role & Auth Mapping)</CardTitle>
            <CardDescription>Daftar lengkap otorisasi setiap peran dalam sistem</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {roles.map((item, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3"
          >
            {/* Role Header */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className={`flex items-center justify-center size-10 rounded-lg ${item.iconBg}`}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm">{item.role}</span>
                  <Badge className={`text-[10px] ${item.badge}`}>
                    {item.authLevel}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
              </div>
            </div>

            {/* Permissions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 ml-1">
              {item.permissions.map((perm, pi) => (
                <div key={pi} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ChevronRight className="size-3 text-teal-500 shrink-0" />
                  <span>{perm}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ============================================================
// NEW Section: Sub-Role Management
// ============================================================

function SubRoleManagementSection() {
  const subRoles: { key: KaryawanSubRole; icon: React.ReactNode; color: string; bgClass: string; desc: string }[] = [
    {
      key: 'backend_developer',
      icon: <ServerIcon className="size-6 text-cyan-600 dark:text-cyan-400" />,
      color: 'border-cyan-300 dark:border-cyan-700',
      bgClass: 'bg-cyan-50/50 dark:bg-cyan-950/20',
      desc: 'Pengembang server-side API, database, dan microservices',
    },
    {
      key: 'frontend_developer',
      icon: <MonitorSmartphone className="size-6 text-emerald-600 dark:text-emerald-400" />,
      color: 'border-emerald-300 dark:border-emerald-700',
      bgClass: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      desc: 'Pengembang client-side UI, komponen, dan user experience',
    },
    {
      key: 'qa',
      icon: <TestTube2 className="size-6 text-amber-600 dark:text-amber-400" />,
      color: 'border-amber-300 dark:border-amber-700',
      bgClass: 'bg-amber-50/50 dark:bg-amber-950/20',
      desc: 'Quality Assurance: testing, test automation, dan bug verification',
    },
    {
      key: 'technical_leader',
      icon: <Crown className="size-6 text-purple-600 dark:text-purple-400" />,
      color: 'border-purple-300 dark:border-purple-700',
      bgClass: 'bg-purple-50/50 dark:bg-purple-950/20',
      desc: 'Atribut SEMENTERARA bukan role permanen — di-appoint per proyek',
    },
    {
      key: 'ui_ux_designer',
      icon: <Palette className="size-6 text-rose-600 dark:text-rose-400" />,
      color: 'border-rose-300 dark:border-rose-700',
      bgClass: 'bg-rose-50/50 dark:bg-rose-950/20',
      desc: 'Desainer UI/UX: Figma, prototyping, research, design system',
    },
    {
      key: 'devops',
      icon: <Wrench className="size-6 text-teal-600 dark:text-teal-400" />,
      color: 'border-teal-300 dark:border-teal-700',
      bgClass: 'bg-teal-50/50 dark:bg-teal-950/20',
      desc: 'Infrastructure & deployment: CI/CD, Kubernetes, cloud',
    },
  ];

  const karyawanUsers = mockUsers.filter((u) => u.role === 'karyawan');

  return (
    <Card className="border-emerald-200 dark:border-emerald-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
            <UserCog className="size-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg">Manajemen Sub-Role Karyawan</CardTitle>
            <CardDescription>Daftar sub-role yang tersedia untuk karyawan</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Technical Leader Warning */}
        <Alert className="border-purple-200 dark:border-purple-800 bg-purple-50/20 dark:bg-purple-950/10">
          <Crown className="size-4 text-purple-600" />
          <AlertDescription className="text-sm text-purple-700 dark:text-purple-300">
            <strong>Technical Leader adalah atribut SEMENTARA, bukan role permanen.</strong> Status Technical Leader di-appoint oleh HRD per proyek dan dapat dicabut ketika proyek selesai. Ini bukan jabatan permanen dalam organisasi.
          </AlertDescription>
        </Alert>

        {/* Sub-Role Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {subRoles.map((sr) => {
            const count = karyawanUsers.filter((u) => u.subRole === sr.key).length;
            return (
              <div
                key={sr.key}
                className={`rounded-lg border p-4 ${sr.color} ${sr.bgClass} space-y-3`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    {sr.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{subRoleLabels[sr.key]}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className={`text-[10px] ${subRoleBadgeClass[sr.key]}`}>
                        {sr.key}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{count} orang</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{sr.desc}</p>
                {/* Show members */}
                {count > 0 && (
                  <div className="space-y-1">
                    {karyawanUsers
                      .filter((u) => u.subRole === sr.key)
                      .map((u) => (
                        <div key={u.id} className="flex items-center gap-2 text-xs">
                          <div className="flex items-center justify-center size-6 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-semibold">
                            {u.avatar}
                          </div>
                          <span className="text-muted-foreground">{u.name}</span>
                          {u.isTeamLead && (
                            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-[9px] px-1 py-0">
                              TL
                            </Badge>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20 p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-sm">Ringkasan Sub-Role</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Total Karyawan:</span>
              <span className="font-bold">{karyawanUsers.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Dengan Sub-Role:</span>
              <span className="font-bold">{karyawanUsers.filter((u) => u.subRole).length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Team Lead:</span>
              <span className="font-bold">{karyawanUsers.filter((u) => u.isTeamLead).length}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Main: SettingsModule
// ============================================================

export function SettingsModule() {
  const { currentUser } = useAppStore();

  // Access control: only Super Admin
  if (!currentUser || currentUser.role !== 'super_admin') {
    return <AccessDenied />;
  }

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
          <Settings className="size-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">Pengaturan Sistem</h1>
          <p className="text-sm text-muted-foreground">Konfigurasi dan administrasi HRIS</p>
        </div>
        <Badge className="ml-auto bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700">
          <Shield className="size-3 mr-1" /> Super Admin
        </Badge>
      </div>

      {/* Tab Navigation */}
      <Tabs defaultValue="system" className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-slate-100 dark:bg-slate-800 p-1">
          <TabsTrigger value="system" className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex-1 min-w-[120px]">
            <Settings className="size-3.5 mr-1.5" /> Sistem
          </TabsTrigger>
          <TabsTrigger value="kpi-weights" className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex-1 min-w-[120px]">
            <SlidersHorizontal className="size-3.5 mr-1.5" /> Bobot KPI
          </TabsTrigger>
          <TabsTrigger value="auth-mapping" className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex-1 min-w-[120px]">
            <Shield className="size-3.5 mr-1.5" /> Otorisasi
          </TabsTrigger>
          <TabsTrigger value="sub-roles" className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex-1 min-w-[120px]">
            <UserCog className="size-3.5 mr-1.5" /> Sub-Role
          </TabsTrigger>
          <TabsTrigger value="users" className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white flex-1 min-w-[120px]">
            <Users className="size-3.5 mr-1.5" /> Pengguna
          </TabsTrigger>
        </TabsList>

        {/* Tab: System Settings (original sections) */}
        <TabsContent value="system" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <GeofenceSection />
              <CompanyGPSSection />
              <AttendanceSettingsSection />
            </div>
            <div className="space-y-6">
              <SystemConfigSection />
              <SystemInfoSection />
            </div>
          </div>
        </TabsContent>

        {/* Tab: KPI Weight Configuration */}
        <TabsContent value="kpi-weights" className="mt-4">
          <KPIWeightConfigSection />
        </TabsContent>

        {/* Tab: Role & Authorization Mapping */}
        <TabsContent value="auth-mapping" className="mt-4">
          <RoleAuthorizationSection />
        </TabsContent>

        {/* Tab: Sub-Role Management */}
        <TabsContent value="sub-roles" className="mt-4">
          <SubRoleManagementSection />
        </TabsContent>

        {/* Tab: User Management */}
        <TabsContent value="users" className="mt-4">
          <UserManagementSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
