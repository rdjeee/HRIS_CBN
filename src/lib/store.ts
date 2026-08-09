import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, ModuleKey, UserRole } from './types';

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;

  // Navigation
  activeModule: ModuleKey;
  setActiveModule: (module: ModuleKey) => void;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;

  // Notifications
  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  markNotificationRead: (id: string) => void;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  isRead: boolean;
  timestamp: string;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      currentUser: null,
      isAuthenticated: false,
      login: (user: User) => set({ currentUser: user, isAuthenticated: true, activeModule: 'dashboard' }),
      logout: () => set({ currentUser: null, isAuthenticated: false, activeModule: 'dashboard', selectedProjectId: null }),

      // Navigation
      activeModule: 'dashboard',
      setActiveModule: (module: ModuleKey) => set({ activeModule: module }),

      // UI
      sidebarOpen: true,
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      selectedProjectId: null,
      setSelectedProjectId: (id: string | null) => set({ selectedProjectId: id }),

      // Notifications
      notifications: [],
      addNotification: (notification) => {
        const newNotification: AppNotification = {
          ...notification,
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
        };
        set({ notifications: [newNotification, ...get().notifications].slice(0, 50) });
      },
      markNotificationRead: (id: string) =>
        set({
          notifications: get().notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }),
    }),
    {
      name: 'hris-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Helper to get navigation items based on role
export function getNavItems(role: UserRole): { key: ModuleKey; label: string; icon: string }[] {
  const allItems = [
    { key: 'dashboard' as ModuleKey, label: 'Dashboard', icon: 'LayoutDashboard', roles: ['direktur', 'hrd', 'karyawan', 'super_admin'] },
    { key: 'attendance' as ModuleKey, label: 'Absensi', icon: 'MapPin', roles: ['hrd', 'karyawan', 'super_admin'] },
    { key: 'projects' as ModuleKey, label: 'Proyek & Tugas', icon: 'FolderKanban', roles: ['direktur', 'hrd', 'karyawan', 'super_admin'] },
    { key: 'kpi' as ModuleKey, label: 'Penilaian KPI', icon: 'BarChart3', roles: ['direktur', 'hrd', 'karyawan', 'super_admin'] },
    { key: 'double-job' as ModuleKey, label: 'Double Job', icon: 'GitMerge', roles: ['hrd', 'karyawan'] },
    { key: 'team' as ModuleKey, label: 'Tim & Kolaborasi', icon: 'Users', roles: ['direktur', 'hrd', 'karyawan'] },
    { key: 'exceptions' as ModuleKey, label: 'Handover & Mitigasi', icon: 'ShieldAlert', roles: ['hrd', 'karyawan'] },
    { key: 'settings' as ModuleKey, label: 'Pengaturan', icon: 'Settings', roles: ['super_admin'] },
  ];

  return allItems.filter((item) => item.roles.includes(role)).map(({ key, label, icon }) => ({ key, label, icon }));
}
