'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, LogIn, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { useAppStore } from '@/lib/store';
import { mockUsers, demoCredentials } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole } from '@/lib/types';

const roleBadgeConfig: Record<UserRole, { label: string; className: string }> = {
  direktur: {
    label: 'Direktur',
    className: 'bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-700',
  },
  hrd: {
    label: 'HRD',
    className: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700',
  },
  karyawan: {
    label: 'Karyawan',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700',
  },
  super_admin: {
    label: 'Super Admin',
    className: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700',
  },
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const login = useAppStore((s) => s.login);
  const { toast } = useToast();

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Format email tidak valid';
    }

    if (!password.trim()) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 4) {
      newErrors.password = 'Password minimal 4 karakter';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    const matchedCredential = demoCredentials.find(
      (cred) => cred.email === email.trim() && cred.password === password
    );

    if (matchedCredential) {
      const user = mockUsers.find((u) => u.email === matchedCredential.email);
      if (user) {
        login(user as User);
        toast({
          title: 'Login Berhasil',
          description: `Selamat datang, ${user.name}!`,
        });
      }
    } else {
      toast({
        title: 'Login Gagal',
        description: 'Email atau password salah. Silakan coba lagi.',
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  const fillCredentials = (credEmail: string, credPassword: string) => {
    setEmail(credEmail);
    setPassword(credPassword);
    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-emerald-200/30 dark:bg-emerald-800/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-teal-200/30 dark:bg-teal-800/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-200/20 dark:bg-cyan-800/10 blur-3xl" />
      </div>

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <Card className="border-emerald-200/60 dark:border-emerald-800/40 shadow-xl shadow-emerald-500/10 dark:shadow-emerald-900/20 backdrop-blur-sm bg-white/90 dark:bg-gray-900/90">
          <CardHeader className="text-center space-y-4 pb-2">
            {/* Company Logo / Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mx-auto flex items-center justify-center w-16 h-16 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/30 bg-white"
            >
              <img src="/logo-cbn.png" alt="CBN Logo" className="w-14 h-14 object-contain" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  PT Cyber Blitz Nusantara
                </CardTitle>
              </div>
              <CardDescription className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                Sistem SDM Terintegrasi
              </CardDescription>
            </motion.div>
          </CardHeader>

          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@cyberblitz.co.id"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    className={`pl-10 ${errors.email ? 'border-destructive focus-visible:border-destructive' : ''}`}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700 dark:text-gray-300">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    className={`pl-10 ${errors.password ? 'border-destructive focus-visible:border-destructive' : ''}`}
                    autoComplete="current-password"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 transition-all duration-200"
                size="lg"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </div>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Masuk</span>
                  </>
                )}
              </Button>
            </form>

            {/* Demo Credentials - Collapsible */}
            <Collapsible open={credentialsOpen} onOpenChange={setCredentialsOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-muted-foreground hover:text-foreground gap-1.5 text-xs"
                >
                  {credentialsOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  <span>Demo Credentials</span>
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="space-y-2 pt-2">
                <div className="rounded-lg border border-emerald-200/50 dark:border-emerald-800/30 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 space-y-2">
                  {demoCredentials.map((cred) => {
                    const badgeConfig = roleBadgeConfig[cred.role];
                    return (
                      <button
                        key={cred.email}
                        type="button"
                        onClick={() => fillCredentials(cred.email, cred.password)}
                        className="w-full flex items-center justify-between gap-2 p-2 rounded-md hover:bg-white/80 dark:hover:bg-gray-800/50 transition-colors text-left group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                              {cred.name}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-1.5 py-0 border ${badgeConfig.className}`}
                            >
                              {badgeConfig.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {cred.email} / {cred.password}
                          </p>
                        </div>
                        <LogIn className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Footer note */}
            <p className="text-center text-[11px] text-muted-foreground pt-2">
              &copy; {new Date().getFullYear()} PT Cyber Blitz Nusantara &mdash; HRIS v1.0
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
