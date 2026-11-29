import React from 'react';
import { EmptyRouteArtwork } from '@/components/illustrations/Illustrations';

export function EmptyState({
  icon,
  artwork,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  artwork?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="animate-fade-up flex flex-col items-center justify-center rounded-2xl border border-[#30303A]/75 bg-[#16161B] px-6 py-12 text-center shadow-card">
      <div className="mb-4 flex flex-col items-center">
        {artwork ?? <EmptyRouteArtwork />}
        {icon && (
          <div className="-mt-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#16161B] bg-[#F43F70] text-[#F7F4F5] shadow-md">
            {icon}
          </div>
        )}
      </div>
      <h3 className="font-heading text-lg font-bold text-[#F7F4F5]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#8E8E9B]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
