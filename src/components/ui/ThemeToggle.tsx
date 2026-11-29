import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function ThemeToggle({
  variant = 'icon',
  className,
}: {
  variant?: 'icon' | 'pill';
  className?: string;
}) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border border-[#30303A]/85 bg-[#16161B] text-xs font-semibold text-[#F7F4F5] transition-all duration-200 hover:border-[#F43F70]/50 hover:text-[#FF7996] active:scale-[0.96]',
        variant === 'icon' ? 'h-9 w-9 p-0' : 'h-9 px-3.5 py-1.5',
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#FF7996]" />
      ) : (
        <Moon className="h-4 w-4 text-[#F43F70]" />
      )}
      {variant === 'pill' && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}
