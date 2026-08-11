'use client';

import { useAppStore } from '@/lib/store';
import LoginPage from '@/components/modules/login';
import { AppLayout } from '@/components/layout/app-layout';
import { MobileKaryawanLayout } from '@/components/layout/mobile-layout';
import { PWARegister } from '@/components/pwa/pwa-register';
import { InstallPrompt } from '@/components/pwa/install-prompt';

export default function Home() {
  const { isAuthenticated, currentUser } = useAppStore();

  if (!isAuthenticated) {
    return (
      <>
        <PWARegister />
        <LoginPage />
      </>
    );
  }

  // Karyawan role gets mobile PWA layout
  const isKaryawanMobile = currentUser?.role === 'karyawan';

  return (
    <>
      <PWARegister />
      {isKaryawanMobile ? (
        <MobileKaryawanLayout />
      ) : (
        <AppLayout />
      )}
      <InstallPrompt />
    </>
  );
}
