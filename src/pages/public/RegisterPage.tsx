import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload } from 'lucide-react';
import { registerSchema, type RegisterFormValues } from '@/lib/validation';
import { wheegoApi } from '@/services/api';
import { hasSupabaseConfig } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { IdCardVerifyArtwork } from '@/components/illustrations/Illustrations';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/auth/OtpInput';

export function RegisterPage() {
  const navigate = useNavigate();
  const { refreshUser, enterDemoMode, isDemoMode, logout } = useAuth();
  const { toast } = useToast();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [otpStageEmail, setOtpStageEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: 'student',
    },
  });

  const accountType = watch('accountType');

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      if (hasSupabaseConfig && isDemoMode) {
        await logout();
      }
      const res = await wheegoApi.register({
        ...values,
        avatarFile,
      });

      if (res.requiresEmailOtp) {
        setOtpStageEmail(values.universityEmail);
        toast({
          title: 'Check your email',
          description: 'Enter the 6-digit verification code sent to your university email.',
          variant: 'info',
        });
        return;
      }

      await refreshUser();
      toast({
        title: 'Account created',
        description: 'Next step: upload your official JECRC University ID card for verification.',
        variant: 'success',
      });
      navigate('/verification', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  const handleOtpSubmit = async (code: string) => {
    if (!otpStageEmail) return;
    setOtpBusy(true);
    setOtpError(null);
    try {
      await wheegoApi.verifyEmailOtp(otpStageEmail, code, avatarFile);
      await refreshUser();
      toast({ title: 'Email verified', description: 'Now upload your university ID card.', variant: 'success' });
      navigate('/verification', { replace: true });
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Invalid verification code');
    } finally {
      setOtpBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 pb-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="animate-scale-in space-y-6 rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-8 text-[#F7F4F5] shadow-card lg:col-span-5">
          <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#FF7996]">
            Verified Campus Network
          </span>
          <h2 className="font-heading text-3xl font-bold leading-tight">
            {otpStageEmail ? 'Verify Your Email Code' : "Join JECRC's Ride Community"}
          </h2>
          <p className="text-sm leading-relaxed text-[#8E8E9B]">
            Students and faculty complete a quick ID card check before posting or joining journeys.
          </p>
          <IdCardVerifyArtwork />
        </div>

        <div className="animate-fade-up lg:col-span-7">
          <div className="mb-5">
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">
              {otpStageEmail ? 'Enter 6-Digit OTP' : 'Create Member Account'}
            </h1>
            <p className="mt-1 text-sm text-[#8E8E9B]">
              {otpStageEmail
                ? `We sent a 6-digit code to ${otpStageEmail}`
                : 'Open exclusively to JECRC University students and authorized faculty'}
            </p>
          </div>

          <Card className="shadow-elevated">
            <CardContent>
              {otpStageEmail ? (
                <OtpInput
                  value={otpCode}
                  onChange={setOtpCode}
                  onSubmit={handleOtpSubmit}
                  onResend={() => wheegoApi.resendSignupOtp(otpStageEmail)}
                  error={otpError}
                  isSubmitting={otpBusy}
                />
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      placeholder="e.g. Aarav Sharma"
                      error={errors.fullName?.message}
                      {...register('fullName')}
                    />
                    <Input
                      label="University ID / Roll Number"
                      placeholder="e.g. JU23CSE0142"
                      error={errors.universityIdNumber?.message}
                      {...register('universityIdNumber')}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="University Email Address"
                      type="email"
                      placeholder="name@university.edu"
                      error={errors.universityEmail?.message}
                      {...register('universityEmail')}
                    />
                    <Input
                      label="Phone Number"
                      type="tel"
                      placeholder="+91 98290 00000"
                      hint="Hidden from public profiles by default"
                      error={errors.phoneNumber?.message}
                      {...register('phoneNumber')}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="accountType" className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
                        Account Type
                      </label>
                      <select
                        id="accountType"
                        className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 text-sm text-[#F7F4F5]"
                        {...register('accountType')}
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                      </select>
                    </div>

                    <Input
                      label="Department"
                      placeholder="e.g. Computer Science"
                      error={errors.department?.message}
                      {...register('department')}
                    />
                  </div>

                  {accountType === 'student' ? (
                    <Input
                      label="Current Semester"
                      placeholder="e.g. 6th Semester"
                      error={errors.semester?.message}
                      {...register('semester')}
                    />
                  ) : (
                    <Input
                      label="Faculty Designation"
                      placeholder="e.g. Assistant Professor"
                      error={errors.designation?.message}
                      {...register('designation')}
                    />
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Password"
                      type="password"
                      hint="Min 8 chars, 1 uppercase, 1 number"
                      error={errors.password?.message}
                      {...register('password')}
                    />
                    <Input
                      label="Confirm Password"
                      type="password"
                      error={errors.confirmPassword?.message}
                      {...register('confirmPassword')}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
                      Profile Picture (Optional)
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#30303A] bg-[#0B0B0E] px-4 py-3 text-xs font-medium text-[#C8C8D2] hover:border-[#F43F70]/50">
                      <Upload className="h-4 w-4 text-[#FF7996]" />
                      <span>{avatarFile ? avatarFile.name : 'Choose JPG/PNG/WebP photo (max 2MB)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>

                  {serverError && (
                    <div role="alert" className="rounded-xl border border-[#F43F70]/35 bg-[#F43F70]/12 px-3 py-2 text-xs font-semibold text-[#FF7996]">
                      {serverError}
                    </div>
                  )}

                  <p className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] px-3.5 py-2.5 text-xs font-medium text-[#C8C8D2]">
                    New accounts remain <strong className="text-[#FF7996]">PENDING</strong> until an administrator verifies your uploaded university ID card.
                  </p>

                  <Button type="submit" className="w-full" isLoading={isSubmitting}>
                    Create Member Account
                  </Button>
                </form>
              )}

              <div className="mt-4 space-y-3 border-t border-[#30303A]/70 pt-4 text-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={async () => {
                    await enterDemoMode('demo-user-aarav');
                    navigate('/dashboard');
                  }}
                >
                  Explore Whee-Go Demo (No Email Required)
                </Button>
                <p className="text-xs text-[#8E8E9B]">
                  Already registered?{' '}
                  <Link to="/login" className="font-semibold text-[#FF7996] hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
