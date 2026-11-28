import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'flex h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F7F4F5] placeholder:text-[#8E8E9B] shadow-sm transition-colors focus-visible:border-[#F43F70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F70]/25 disabled:cursor-not-allowed disabled:opacity-60',
            error && 'border-[#F43F70] focus-visible:ring-[#F43F70]/30',
            className
          )}
          {...props}
        />
        {hint && !error && <p className="text-xs text-[#8E8E9B]">{hint}</p>}
        {error && <p className="text-xs font-medium text-[#FF7996]">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const areaId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={areaId} className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
            {label}
          </label>
        )}
        <textarea
          id={areaId}
          ref={ref}
          className={cn(
            'flex min-h-[96px] w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F7F4F5] placeholder:text-[#8E8E9B] shadow-sm transition-colors focus-visible:border-[#F43F70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F70]/25',
            error && 'border-[#F43F70]',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-[#FF7996]">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
