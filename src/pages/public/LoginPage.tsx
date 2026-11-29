import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@/lib/validation';
import { wheegoApi } from '@/services/api';
import { hasSupabaseConfig } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { HeroMobilityArtwork } from '@/components/illustrations/Illustrations';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshUser, switchDemoUser, isDemoMode, logout } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      if (hasSupabaseConfig && isDemoMode) {
        await logout();
      }
      await wheegoApi.login(values.email, values.password);
      await refreshUser();
      toast({ title: 'Welcome back to Whee-Go', variant: 'success' });
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 pb-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="animate-scale-in hidden rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-8 text-[#F7F4F5] shadow-card lg:col-span-6 lg:block">
          <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#FF7996]">
            JECRC Community Access
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold leading-tight">
            Go your way.{' '}
            <span className="text-[#FF7996]">Go together.</span>
          </h2>
          <p className="mt-2 text-sm text-[#8E8E9B]">
            Sign in to publish routes, join rides, and coordinate pickups in IST.
          </p>
          <div className="mt-6">
            <HeroMobilityArtwork />
          </div>
        </div>

        <div className="animate-fade-up lg:col-span-6">
          <div className="mb-5">
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Member Sign In</h1>
            <p className="mt-1 text-sm text-[#8E8E9B]">
              Access your JECRC University ride connections
            </p>
          </div>

          <Card className="shadow-elevated">
            <CardContent className="space-y-4">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  label="University Email"
                  type="email"
                  placeholder="name@university.edu"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />

                {serverError && (
                  <div role="alert" className="rounded-xl border border-[#F43F70]/35 bg-[#F43F70]/12 px-3 py-2 text-xs font-semibold text-[#FF7996]">
                    {serverError}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <Link to="/forgot-password" className="font-semibold text-[#FF7996] hover:underline">
                    Forgot password?
                  </Link>
                  <Link to="/verification-status" className="text-[#8E8E9B] hover:underline">
                    Verification policy
                  </Link>
                </div>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  Sign In
                </Button>
              </form>

              <div className="border-t border-[#30303A]/70 pt-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#FF7996]">
                  Explore Whee-Go Demo
                </p>
                <p className="mb-2.5 text-[11px] text-[#8E8E9B]">
                  Enter immediately with isolated sample campus data—no registration or email OTP required.
                </p>
                <div className="grid gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        await switchDemoUser('demo-user-aarav');
                        navigate('/dashboard');
                      }}
                    >
                      Enter as Aarav Sharma (Verified Student)
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await switchDemoUser('demo-user-meera');
                        navigate('/dashboard');
                      }}
                    >
                      Enter as Dr. Meera Rathore (Verified Faculty)
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await switchDemoUser('demo-user-ananya');
                        navigate('/verification');
                      }}
                    >
                      Enter as Ananya Joshi (Pending ID Verification)
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await switchDemoUser('demo-user-tara');
                        navigate('/admin');
                      }}
                    >
                      Enter as Tara Singhania (Demo Admin)
                    </Button>
                  </div>
                </div>

              <p className="pt-2 text-center text-xs text-[#8E8E9B]">
                New to Whee-Go?{' '}
                <Link to="/register" className="font-semibold text-[#FF7996] hover:underline">
                  Create an account
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
