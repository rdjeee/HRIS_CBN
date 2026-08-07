'use client';

import type { ModuleKey } from '@/lib/types';
import { DashboardModule } from '@/components/modules/dashboard';
import { AttendanceModule } from '@/components/modules/attendance';
import { ProjectsModule } from '@/components/modules/projects';
import { KPIModule } from '@/components/modules/kpi';
import { DoubleJobModule } from '@/components/modules/double-job';
import { TeamModule } from '@/components/modules/team';
import { ExceptionsModule } from '@/components/modules/exceptions';
import { SettingsModule } from '@/components/modules/settings';

const moduleComponents: Record<ModuleKey, React.ComponentType> = {
  dashboard: DashboardModule,
  attendance: AttendanceModule,
  projects: ProjectsModule,
  kpi: KPIModule,
  'double-job': DoubleJobModule,
  team: TeamModule,
  exceptions: ExceptionsModule,
  settings: SettingsModule,
};

interface ModuleRendererProps {
  activeModule: ModuleKey;
}

export function ModuleRenderer({ activeModule }: ModuleRendererProps) {
  const ModuleComponent = moduleComponents[activeModule];

  if (!ModuleComponent) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Modul tidak ditemukan</p>
      </div>
    );
  }

  return <ModuleComponent />;
}
