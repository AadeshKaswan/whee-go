import { cn } from '@/lib/utils';

interface WheeGoLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export function WheeGoLogo({
  variant = 'light',
  size = 'md',
  showTagline = false,
  className,
}: WheeGoLogoProps) {
  const markSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        className={cn(markSize, 'shrink-0')}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="18"
          fill="#1C1C22"
        />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          stroke="#30303A"
          strokeWidth="2"
        />
        <path
          d="M13 21L22.5 43L32 24.5L41.5 43L51 21"
          stroke="#F43F70"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13 21L22.5 43L32 24.5L41.5 43L51 21"
          stroke="#F7F4F5"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="3 5"
        />
        <circle cx="13" cy="21" r="4.5" fill="#F7F4F5" stroke="#1C1C22" strokeWidth="2" />
        <circle cx="51" cy="21" r="4.5" fill="#FF7996" stroke="#1C1C22" strokeWidth="2" />
        <circle cx="32" cy="24.5" r="3" fill="#F7F4F5" />
      </svg>
      <div className="leading-none">
        <span
          className={cn(
            'font-heading font-bold tracking-tight',
            textSize,
            variant === 'dark' ? 'text-[#111114]' : 'text-[#F7F4F5]'
          )}
        >
          Whee<span className="text-[#F43F70]">Go</span>
        </span>
        {showTagline && (
          <p className="mt-1 text-[10px] font-semibold tracking-wide text-[#8E8E9B]">
            Go your way. Go together.
          </p>
        )}
      </div>
    </div>
  );
}
