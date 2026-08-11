'use client';

import React from 'react';
import { useAppStore, getNavItems } from '@/lib/store';
import type { ModuleKey } from '@/lib/types';
import { ModuleRenderer } from '@/components/layout/module-renderer';

// shadcn/ui components
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarTrigger,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

// Lucide icons
import {
  LayoutDashboard,
  MapPin,
  FolderKanban,
  BarChart3,
  GitMerge,
  Users,
  ShieldAlert,
  Settings,
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  Zap,
} from 'lucide-react';

// --- Icon Map ---
// Maps icon name strings from getNavItems to actual lucide-react icon components

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MapPin,
  FolderKanban,
  BarChart3,
  GitMerge,
  Users,
  ShieldAlert,
  Settings,
};

// --- Module Title Map ---

const moduleTitles: Record<ModuleKey, string> = {
  dashboard: 'Dashboard',
  attendance: 'Absensi',
  projects: 'Proyek & Tugas',
  kpi: 'Penilaian KPI',
  'double-job': 'Double Job',
  team: 'Tim & Kolaborasi',
  exceptions: 'Handover & Mitigasi',
  settings: 'Pengaturan',
};

// --- AppLayout Component ---

export function AppLayout() {
  const {
    currentUser,
    activeModule,
    setActiveModule,
    logout,
    notifications,
  } = useAppStore();

  // Get navigation items based on current user role
  const navItems = currentUser ? getNavItems(currentUser.role) : [];

  // Unread notification count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // User initials for avatar fallback
  const userInitials = currentUser?.name
    ?.split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2) ?? '?';

  // Current module title
  const currentTitle = moduleTitles[activeModule] ?? 'Dashboard';

  return (
    <SidebarProvider>
      {/* ===== SIDEBAR ===== */}
      <Sidebar
        collapsible="icon"
        className="border-r border-emerald-200/60 dark:border-emerald-800/40"
      >
        {/* Sidebar Header - Company Logo/Name */}
        <SidebarHeader className="px-3 pt-3 pb-1">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
                <div className="flex items-center justify-center size-8 rounded-lg overflow-hidden shadow-sm">
                  <img src="/logo-cbn.png" alt="CBN" className="size-8 object-contain" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-bold text-sm text-emerald-900 dark:text-emerald-100">
                    Cyber Blitz
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    HRIS System
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarSeparator />

        {/* Sidebar Content - Navigation Items */}
        <SidebarContent className="px-2">
          <SidebarGroup>
            <SidebarGroupLabel className="text-emerald-700 dark:text-emerald-400">
              Menu Utama
            </SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = iconMap[item.icon] ?? LayoutDashboard;
                const isActive = activeModule === item.key;

                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      onClick={() => setActiveModule(item.key)}
                      className={
                        isActive
                          ? 'bg-emerald-100/80 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100 font-medium hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40'
                          : 'hover:bg-emerald-50/60 dark:hover:bg-emerald-900/20'
                      }
                    >
                      <Icon
                        className={
                          isActive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-muted-foreground'
                        }
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator />

        {/* Sidebar Footer - User Info & Logout */}
        <SidebarFooter className="px-2 pb-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    tooltip={currentUser?.name ?? 'User'}
                    className="hover:bg-emerald-50/60 dark:hover:bg-emerald-900/20"
                  >
                    <Avatar className="size-8 border border-emerald-200 dark:border-emerald-800">
                      <AvatarImage
                        src={currentUser?.avatar}
                        alt={currentUser?.name}
                      />
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold dark:bg-emerald-900/40 dark:text-emerald-300">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col gap-0.5 leading-none text-left">
                      <span className="text-sm font-medium truncate">
                        {currentUser?.name ?? 'User'}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {currentUser?.position ?? currentUser?.role ?? ''}
                      </span>
                    </div>
                    <ChevronDown className="ml-auto size-4 text-muted-foreground" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="top"
                  className="w-56"
                  align="end"
                >
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium">{currentUser?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {currentUser?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 size-4" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      {/* ===== MAIN CONTENT AREA ===== */}
      <SidebarInset>
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur-sm px-4 lg:px-6">
          {/* Sidebar Toggle + Mobile Menu */}
          <div className="flex items-center gap-2">
            <SidebarTrigger className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20" />
            <Separator orientation="vertical" className="h-5" />
          </div>

          {/* Current Module Title */}
          <div className="flex-1">
            <h1 className="text-base font-semibold text-foreground sm:text-lg">
              {currentTitle}
            </h1>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              aria-label="Notifikasi"
            >
              <Bell className="size-4 text-muted-foreground" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 size-4 min-w-4 p-0 flex items-center justify-center text-[10px] leading-none"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>

            {/* User Avatar & Name (visible on larger screens) */}
            <div className="hidden sm:flex items-center gap-2">
              <Separator orientation="vertical" className="h-5" />
              <div className="flex items-center gap-2">
                <Avatar className="size-7 border border-emerald-200 dark:border-emerald-800">
                  <AvatarImage
                    src={currentUser?.avatar}
                    alt={currentUser?.name}
                  />
                  <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[10px] font-semibold dark:bg-emerald-900/40 dark:text-emerald-300">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground hidden lg:inline truncate max-w-[120px]">
                  {currentUser?.name}
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              aria-label="Keluar"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        {/* Module Content */}
        <div className="flex-1 p-4 lg:p-6">
          <ModuleRenderer activeModule={activeModule} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
