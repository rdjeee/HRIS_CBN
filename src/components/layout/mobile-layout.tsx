'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { ModuleRenderer } from '@/components/layout/module-renderer';
import type { ModuleKey } from '@/lib/types';

// shadcn/ui
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

// Lucide icons
import {
  LayoutDashboard,
  MapPin,
  FolderKanban,
  BarChart3,
  MoreHorizontal,
  Bell,
  LogOut,
  GitMerge,
  Users,
  Layers,
  ChevronRight,
} from 'lucide-react';

// Bottom tab definition
interface BottomTab {
  key: ModuleKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const bottomTabs: BottomTab[] = [
  { key: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { key: 'attendance', label: 'Absensi', icon: MapPin },
  { key: 'projects', label: 'Tugas', icon: FolderKanban },
  { key: 'kpi', label: 'KPI', icon: BarChart3 },
];

// More menu items
interface MoreItem {
  key: ModuleKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const moreMenuItems: MoreItem[] = [
  { key: 'double-job', label: 'Double Job', icon: GitMerge },
  { key: 'team', label: 'Tim & Kolaborasi', icon: Users },
  { key: 'exceptions', label: 'WIP Limit', icon: Layers },
];

const moreIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'double-job': GitMerge,
  team: Users,
  exceptions: Layers,
};

export function MobileKaryawanLayout() {
  const {
    currentUser,
    activeModule,
    setActiveModule,
    logout,
    notifications,
  } = useAppStore();

  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const userInitials = currentUser?.name
    ?.split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2) ?? '?';

  const activeTab = bottomTabs.find((t) => t.key === activeModule)
    ? activeModule
    : moreMenuItems.some((m) => m.key === activeModule)
      ? 'more'
      : activeModule;

  const moduleTitleMap: Record<ModuleKey, string> = {
    dashboard: 'Beranda',
    attendance: 'Absensi',
    projects: 'Proyek & Tugas',
    kpi: 'Penilaian KPI',
    'double-job': 'Double Job',
    team: 'Tim & Kolaborasi',
    exceptions: 'WIP Limit',
    settings: 'Pengaturan',
  };

  const currentTitle = moduleTitleMap[activeModule] ?? 'Beranda';

  const handleMoreItemClick = (key: ModuleKey) => {
    setActiveModule(key);
    setMoreSheetOpen(false);
  };

  return (
    <div className="flex flex-col h-dvh bg-slate-50 dark:bg-slate-950">
      {/* ===== Top Header ===== */}
      <header className="sticky top-0 z-40 bg-emerald-600 text-white safe-area-top">
        <div className="flex items-center justify-between px-4 h-14">
          {/* Left: Logo + Title */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center size-8 rounded-lg overflow-hidden bg-white/20">
              <img src="/logo-cbn.png" alt="CBN" className="size-8 object-contain" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-sm">Cyber Blitz</span>
              <span className="text-[10px] text-emerald-100">{currentTitle}</span>
            </div>
          </div>

          {/* Right: Notifications + Avatar */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-white hover:bg-white/20 size-9"
            >
              <Bell className="size-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-0.5 -right-0.5 size-4 p-0 flex items-center justify-center bg-red-500 text-[8px] text-white border-0">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>
            <Avatar className="size-8 border-2 border-white/30">
              <AvatarFallback className="bg-emerald-800 text-[10px] text-white">
                {userInitials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* ===== Main Content ===== */}
      <main className="flex-1 overflow-y-auto overscroll-contain pb-1">
        <div className="max-w-lg mx-auto">
          <ModuleRenderer activeModule={activeModule} />
        </div>
      </main>

      {/* ===== Bottom Tab Bar ===== */}
      <nav className="sticky bottom-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 safe-area-bottom">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          {bottomTabs.map((tab) => {
            const isActive = activeModule === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveModule(tab.key)}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1 transition-colors ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <div className={`flex items-center justify-center size-7 rounded-lg transition-colors ${
                  isActive ? 'bg-emerald-50 dark:bg-emerald-900/30' : ''
                }`}>
                  <Icon className="size-[18px]" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] leading-tight ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          })}

          {/* More tab */}
          <Sheet open={moreSheetOpen} onOpenChange={setMoreSheetOpen}>
            <SheetTrigger asChild>
              <button
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1 transition-colors ${
                  activeTab === 'more'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <div className={`flex items-center justify-center size-7 rounded-lg transition-colors ${
                  activeTab === 'more' ? 'bg-emerald-50 dark:bg-emerald-900/30' : ''
                }`}>
                  <MoreHorizontal className="size-[18px]" strokeWidth={activeTab === 'more' ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] leading-tight ${
                  activeTab === 'more' ? 'font-semibold' : 'font-medium'
                }`}>
                  Lainnya
                </span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl">
              <SheetHeader className="pb-2">
                <SheetTitle className="text-left text-base">Menu Lainnya</SheetTitle>
              </SheetHeader>
              <div className="space-y-1 pb-6">
                {moreMenuItems.map((item) => {
                  const Icon = moreIconMap[item.key] ?? Layers;
                  const isActive = activeModule === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => handleMoreItemClick(item.key)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className={`flex items-center justify-center size-9 rounded-lg ${
                        isActive
                          ? 'bg-emerald-100 dark:bg-emerald-900/40'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}>
                        <Icon className={`size-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`} />
                      </div>
                      <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                      <ChevronRight className="size-4 text-slate-300 dark:text-slate-600" />
                    </button>
                  );
                })}

                <Separator className="my-3" />

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <div className="flex items-center justify-center size-9 rounded-lg bg-red-100 dark:bg-red-900/40">
                    <LogOut className="size-4 text-red-500" />
                  </div>
                  <span className="flex-1 text-left text-sm font-medium text-red-600 dark:text-red-400">Keluar</span>
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </div>
  );
}
