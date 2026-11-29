import { FlaskConical, LogOut, RotateCcw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { hasSupabaseConfig } from '@/lib/supabase';
import { resetDemoState } from '@/lib/demo/engine';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/useToast';

export function DemoBanner() {
  const { isDemoMode, user, switchDemoUser, logout } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  if (!isDemoMode) return null;

  return (
    <div className="border-b border-[#30303A]/65 bg-[#111114] px-4 py-2 text-xs text-[#F7F4F5]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#FF7996]" />
          <span className="text-[#C8C8D2]">
            <strong className="font-bold text-[#FF7996]">DEMO MODE:</strong>{' '}
            Exploring isolated sample JECRC campus data (not connected to production DB).
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="demo-user-switcher" className="sr-only">
            Switch demo persona
          </label>
          <select
            id="demo-user-switcher"
            value={user?.id ?? ''}
            onChange={(e) => {
              if (e.target.value) void switchDemoUser(e.target.value);
            }}
            className="rounded-full border border-[#30303A]/85 bg-[#0B0B0E] px-3 py-1 text-xs font-medium text-[#F7F4F5] focus-visible:outline-none"
          >
            <option value="">Switch Demo Persona...</option>
            <option value="demo-user-aarav">Aarav Sharma (Verified Student)</option>
            <option value="demo-user-meera">Dr. Meera Rathore (Verified Faculty)</option>
            <option value="demo-user-kabir">Kabir Verma (Verified Student)</option>
            <option value="demo-user-ananya">Ananya Joshi (Pending ID Verification)</option>
            <option value="demo-user-tara">Tara Singhania (Demo Admin)</option>
          </select>
          <button
            type="button"
            onClick={() => {
              resetDemoState();
              void queryClient.invalidateQueries();
              toast({ title: 'Demo data reset', description: 'Sample demo state restored.', variant: 'info' });
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#30303A]/85 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#F7F4F5] transition-colors hover:border-[#F43F70] hover:bg-[#F43F70]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Demo
          </button>
          {hasSupabaseConfig && (
            <button
              type="button"
              onClick={() => {
                void logout();
                toast({ title: 'Exited Demo Mode', description: 'Returned to live account mode.', variant: 'info' });
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#30303A]/85 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#FF7996] transition-colors hover:border-[#F43F70] hover:bg-[#F43F70]/15"
            >
              <LogOut className="h-3 w-3" />
              Exit Demo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
