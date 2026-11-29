import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, Star, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { wheegoApi } from '@/services/api';
import { profileUpdateSchema, type ProfileUpdateValues } from '@/lib/validation';
import { formatISTDate } from '@/lib/ist';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const { data: connections = [] } = useQuery({
    queryKey: ['connections'],
    queryFn: () => wheegoApi.listMyConnections(),
    enabled: Boolean(user),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['my-reviews', user?.id],
    queryFn: () => wheegoApi.listReviewsForUser(user!.id),
    enabled: Boolean(user),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    values: user
      ? {
          fullName: user.fullName,
          department: user.department,
          semester: user.semester ?? '',
          designation: user.designation ?? '',
          sharePhoneWithConnections: user.sharePhoneWithConnections,
        }
      : undefined,
  });

  if (!user) return null;

  const completedCount = connections.filter((c) => c.status === 'COMPLETED').length;

  const onSubmit = async (values: ProfileUpdateValues) => {
    try {
      await wheegoApi.updateOwnProfile({
        ...values,
        avatarFile,
      });
      await refreshUser();
      setAvatarFile(null);
      toast({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Unable to save profile',
        variant: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Community Identity Card */}
      <div className="double-bezel shadow-card">
        <div className="double-bezel-inner p-6 text-[#F7F4F5]">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={user.fullName} src={user.avatarUrl} size="lg" />
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#F7F4F5]">{user.fullName}</h1>
                <p className="text-sm capitalize text-[#8E8E9B]">
                  {user.accountType} · {user.department}
                  {user.accountType === 'student' && user.semester ? ` · ${user.semester}` : ''}
                  {user.accountType === 'faculty' && user.designation ? ` · ${user.designation}` : ''}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <VerificationBadge status={user.verificationStatus} isDemo={user.isDemo} />
                  <Badge tone="neutral">Member since {formatISTDate(user.createdAt)}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="relative overflow-hidden rounded-2xl border border-[#F43F70]/35 bg-[#0B0B0E] px-4 py-3 text-[#F7F4F5]">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F43F70]/80 to-transparent" />
                <p className="font-heading text-2xl font-bold tabular-nums">{connections.length}</p>
                <p className="text-[11px] font-semibold text-[#FF7996]">Connections</p>
              </div>
              <div className="rounded-2xl border border-[#30303A]/75 bg-[#0B0B0E] px-4 py-3 text-[#F7F4F5]">
                <p className="font-heading text-2xl font-bold tabular-nums">{completedCount}</p>
                <p className="text-[11px] font-bold text-[#8E8E9B]">Completed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Edit Profile</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Department"
                error={errors.department?.message}
                {...register('department')}
              />
              {user.accountType === 'student' ? (
                <Input label="Current Semester" {...register('semester')} />
              ) : (
                <Input label="Designation" {...register('designation')} />
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#F7F4F5]">Profile Photo</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#30303A]/80 bg-[#0B0B0E] px-3.5 py-2.5 text-xs font-semibold text-[#C8C8D2] hover:border-[#F43F70]/50">
                  <Upload className="h-4 w-4 text-[#FF7996]" />
                  <span>{avatarFile ? avatarFile.name : 'Replace profile photo (JPG/PNG/WebP)'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs text-[#C8C8D2]">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#F43F70]"
                  {...register('sharePhoneWithConnections')}
                />
                <span>
                  <strong className="text-[#F7F4F5]">Consent-based phone sharing:</strong> Allow accepted ride connections to view my phone number ({user.phoneNumber}). Uncheck to keep your phone hidden.
                </span>
              </label>

              <Button type="submit" isLoading={isSubmitting}>
                Save Profile Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#F7F4F5]">
                <Shield className="h-4 w-4 text-[#FF7996]" />
                Private Identity Record
              </h2>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#C8C8D2]">
              <p><strong className="text-[#F7F4F5]">Email:</strong> {user.universityEmail}</p>
              <p><strong className="text-[#F7F4F5]">University ID:</strong> ••••{user.universityIdNumber.slice(-4)} (protected)</p>
              <p><strong className="text-[#F7F4F5]">Phone:</strong> {user.phoneNumber}</p>
              <p className="pt-1 text-[11px] text-[#9E9EA9]">
                Full university ID numbers, emails, and ID documents stay hidden from public ride cards and profiles.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#F7F4F5]">
                <Star className="h-4 w-4 text-[#FF7996]" />
                Received Feedback ({reviews.length})
              </h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-xs text-[#9E9EA9]">No peer feedback received yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#F7F4F5]">
                      <span>{rev.reviewer?.fullName ?? 'Verified Participant'}</span>
                      <span className="text-[#FF7996]">★ {rev.rating}/5</span>
                    </div>
                    {rev.reviewContent && <p className="mt-1 text-[#C8C8D2]">{rev.reviewContent}</p>}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
