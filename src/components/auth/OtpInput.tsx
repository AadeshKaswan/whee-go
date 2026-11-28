import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';

interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  error?: string | null;
  isSubmitting?: boolean;
}

export function OtpInput({
  value,
  onChange,
  onSubmit,
  onResend,
  error,
  isSubmitting,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const [countdown, setCountdown] = useState(45);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  const setDigit = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = digits.map((d, idx) => (idx === index ? '' : d)).join('');
      onChange(next);
      return;
    }
    const nextArr = [...digits];
    nextArr[index] = clean[0];
    onChange(nextArr.join(''));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(5, pasted.length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label="6-digit verification code">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={digit}
            onChange={(e) => setDigit(idx, e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            aria-label={`OTP digit ${idx + 1}`}
            className="h-12 w-11 rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] text-center font-heading text-lg font-bold text-[#F7F4F5] shadow-sm focus-visible:border-[#F43F70] focus-visible:bg-[#16161B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F70]/25 sm:h-14 sm:w-12"
          />
        ))}
      </div>

      {error && <p className="text-center text-xs font-semibold text-[#FF7996]">{error}</p>}

      <Button
        type="button"
        className="w-full"
        disabled={value.length !== 6 || isSubmitting}
        isLoading={isSubmitting}
        onClick={() => onSubmit(value)}
      >
        Verify Email Code
      </Button>

      <div className="text-center text-xs text-[#9E9EA9]">
        {countdown > 0 ? (
          <span>Resend code in {countdown}s</span>
        ) : (
          <button
            type="button"
            className="font-semibold text-[#FF7996] underline-offset-2 hover:underline"
            onClick={async () => {
              await onResend();
              setCountdown(45);
            }}
          >
            Resend 6-digit OTP
          </button>
        )}
      </div>
    </div>
  );
}
