'use client';

import { useAppStore } from '@/lib/store';
import LoginPage from '@/components/modules/login';
import { AppLayout } from '@/components/layout/app-layout';

export default function Home() {
  const { isAuthenticated } = useAppStore();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <AppLayout />;
}
