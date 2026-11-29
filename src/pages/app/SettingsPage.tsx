import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldBan, KeyRound, LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useTheme, type ThemePreference } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function SettingsPage() {
  const { logout } = useAuth();
  const { preference, setTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const { data: blocked = [] } = useQuery({
    queryKey: ['blocked-users'],
    queryFn: () => wheegoApi.listBlockedUsers(),
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast({ title: 'Password must be at least 8 characters', variant: 'error' });
      return;
    }
    setPwBusy(true);
    try {
      await wheegoApi.updatePassword(newPassword);
      setNewPassword('');
      toast({ title: 'Password updated', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Password update unavailable',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Account &amp; Privacy Settings</h1>
        <p className="mt-0.5 text-sm text-[#8E8E9B]">Manage appearance, security, blocked members, and active session controls.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#F7F4F5]">
            <Moon className="h-4 w-4 text-[#FF7996]" />
            Appearance &amp; Theme
          </h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                { key: 'dark', label: 'Obsidian Dark', desc: 'Deep nocturnal canvas', icon: Moon },
                { key: 'light', label: 'Porcelain Light', desc: 'Clean daytime contrast', icon: Sun },
                { key: 'system', label: 'Match Device', desc: 'Follows OS preference', icon: Monitor },
              ] as { key: ThemePreference; label: string; desc: string; icon: typeof Moon }[]
            ).map((opt) => {
              const active = preference === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setTheme(opt.key);
                    toast({ title: `Theme set to ${opt.label}`, variant: 'info' });
                  }}
                  aria-pressed={active}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-[#F43F70] bg-[#F43F70]/12 shadow-sm'
                      : 'border-[#30303A]/75 bg-[#0B0B0E] hover:border-[#F43F70]/45'
                  }`}
                >
                  <opt.icon className={`h-4 w-4 ${active ? 'text-[#FF7996]' : 'text-[#8E8E9B]'}`} />
                  <p className="mt-2 font-heading text-sm font-bold text-[#F7F4F5]">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-[#8E8E9B]">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#F7F4F5]">
            <KeyRound className="h-4 w-4 text-[#FF7996]" />
            Change Password
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <Button type="submit" isLoading={pwBusy}>
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#F7F4F5]">
            <ShieldBan className="h-4 w-4 text-[#F43F70]" />
            Blocked Members ({blocked.length})
          </h2>
        </CardHeader>
        <CardContent>
          {blocked.length === 0 ? (
            <p className="text-sm text-[#9E9EA9]">You have not blocked any members.</p>
          ) : (
            <div className="space-y-2.5">
              {blocked.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-3">
                  <span className="text-sm font-bold text-[#F7F4F5]">
                    {b.blockedProfile?.fullName ?? b.blockedUserId}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await wheegoApi.unblockUser(b.blockedUserId);
                      await queryClient.invalidateQueries({ queryKey: ['blocked-users'] });
                      await queryClient.invalidateQueries({ queryKey: ['rides'] });
                      toast({ title: 'Member unblocked', variant: 'info' });
                    }}
                  >
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="font-heading text-sm font-bold text-[#F7F4F5]">Sign out of Whee-Go</p>
            <p className="text-xs text-[#9E9EA9]">Clears your local session safely.</p>
          </div>
          <Button
            variant="danger"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
