import * as React from 'react';
import { ShieldCheck, Clock, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VerificationStatus } from '@/types/domain';

type BadgeTone = 'brand' | 'gold' | 'neutral' | 'success' | 'warning' | 'danger';

const toneClasses: Record<BadgeTone, string> = {
  brand: 'bg-[#F43F70] text-[#F7F4F5]',
  gold: 'border border-[#F43F70]/30 bg-[#F43F70]/12 text-[#FF7996]',
  neutral: 'border border-[#30303A]/80 bg-[#111114] text-[#C8C8D2]',
  success: 'border border-[#10B981]/25 bg-[#10B981]/12 text-[#6EE7B7]',
  warning: 'border border-[#F59E0B]/25 bg-[#F59E0B]/12 text-[#FCD34D]',
  danger: 'border border-[#F43F70]/35 bg-[#F43F70]/14 text-[#FF7996]',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function VerificationBadge({
  status,
  isDemo,
}: {
  status: VerificationStatus;
  isDemo?: boolean;
}) {
  if (status === 'VERIFIED') {
    return (
      <Badge tone="success">
        <ShieldCheck className="h-3.5 w-3.5" />
        {isDemo ? 'Demo Verified' : 'Verified Member'}
      </Badge>
    );
  }
  if (status === 'REJECTED') {
    return (
      <Badge tone="danger">
        <XCircle className="h-3.5 w-3.5" />
        Verification Rejected
      </Badge>
    );
  }
  return (
    <Badge tone="warning">
      <Clock className="h-3.5 w-3.5" />
      Pending ID Verification
    </Badge>
  );
}
