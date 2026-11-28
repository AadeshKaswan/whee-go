import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export function VerifiedGuard({
  children,
  actionLabel = 'access this feature',
}: {
  children: React.ReactNode;
  actionLabel?: string;
}) {
  const { user } = useAuth();

  if (!user) return null;
  if (user.verificationStatus === 'VERIFIED') return <>{children}</>;

  return (
    <Card className="border-[#F43F70]/30 bg-[#16161B]">
      <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#FF7996]" />
          <div>
            <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
              University ID Verification Required
            </h2>
            <p className="mt-1 text-sm text-[#9E9EA9]">
              Your account status is currently <strong className="text-[#F7F4F5]">{user.verificationStatus}</strong>. Only verified JECRC University members may {actionLabel}.
            </p>
          </div>
        </div>
        <Link to="/verification" className="shrink-0">
          <Button>Go to ID Verification</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!user.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card className="shadow-elevated">
          <CardContent className="text-center">
            <Lock className="mx-auto mb-3 h-10 w-10 text-[#F43F70]" />
            <h1 className="font-heading text-xl font-bold text-[#F7F4F5]">
              Administrator Access Restricted
            </h1>
            <p className="mt-2 text-sm text-[#9E9EA9]">
              This area is reserved for authorized JECRC University Whee-Go administrators.
            </p>
            <Link to="/dashboard" className="mt-5 inline-block">
              <Button>Return to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
