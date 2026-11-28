import { cn } from '@/lib/utils';

interface IconProps {
  className?: string;
}

export function RouteIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <circle cx="6" cy="18" r="2.75" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="18" cy="6" r="2.75" fill="#F43F70" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 16.5C12 14.5 9.5 9.5 15.5 7.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
    </svg>
  );
}

export function DestinationPinIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path
        d="M12 21C15.5 17 19 13.5 19 9.5C19 5.6 15.9 2.5 12 2.5C8.1 2.5 5 5.6 5 9.5C5 13.5 8.5 17 12 21Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.5" r="2.6" fill="#FF7996" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function SharedJourneyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="16" cy="8" r="3" stroke="#FF7996" strokeWidth="1.9" />
      <path d="M3.5 19C3.5 15.8 5.6 14 8 14C10.4 14 12.5 15.8 12.5 19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M12.5 19C12.5 16.2 14.2 14.5 16.5 14.5C18.6 14.5 20.5 16.2 20.5 19" stroke="#FF7996" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function ConnectionLinkIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path
        d="M9.5 14.5L14.5 9.5M7 12.5L5.2 14.3C3.6 15.9 3.6 18.4 5.2 20C6.8 21.6 9.3 21.6 10.9 20L12.7 18.2M11.3 5.8L13.1 4C14.7 2.4 17.2 2.4 18.8 4C20.4 5.6 20.4 8.1 18.8 9.7L17 11.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GroupCapacityIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <rect x="3" y="5" width="7.5" height="6" rx="2" fill="#F43F70" />
      <rect x="13.5" y="5" width="7.5" height="6" rx="2" fill="#FF7996" />
      <rect x="3" y="13.5" width="7.5" height="6" rx="2" stroke="currentColor" strokeWidth="1.7" strokeDasharray="2 2" />
      <rect x="13.5" y="13.5" width="7.5" height="6" rx="2" stroke="currentColor" strokeWidth="1.7" strokeDasharray="2 2" />
    </svg>
  );
}

export function VerificationShieldIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path
        d="M12 2.5L19.5 5.5V11.2C19.5 16 16.3 19.9 12 21.5C7.7 19.9 4.5 16 4.5 11.2V5.5L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M8.8 12L11 14.2L15.4 9.5" stroke="#FF7996" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DepartureClockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.9" />
      <path d="M12 7V12L15.5 14" stroke="#FF7996" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function JourneyCompleteIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#F43F70" fillOpacity="0.2" stroke="#F43F70" strokeWidth="1.6" />
      <path d="M8.5 12.2L10.8 14.5L15.8 9.2" stroke="#FF7996" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
