import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const sizeClass =
    size === 'sm' ? 'h-9 w-9 text-xs' : size === 'lg' ? 'h-16 w-16 text-lg' : 'h-11 w-11 text-sm';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn('rounded-full border border-[#30303A] object-cover shadow-sm', sizeClass, className)}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border border-[#F43F70]/30 bg-gradient-to-br from-[#F43F70] to-[#0B0B0E] font-heading font-semibold text-[#F7F4F5] shadow-sm',
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
