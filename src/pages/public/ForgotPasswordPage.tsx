import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { wheegoApi } from '@/services/api';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/hooks/useToast';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await wheegoApi.sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto max-w-md px-4 py-14">
        <Card className="shadow-elevated">
          <CardContent className="space-y-4">
            <h1 className="font-heading text-xl font-bold text-[#F7F4F5]">Reset Password</h1>
            {sent ? (
              <div className="space-y-3 text-sm text-[#8E8E9B]">
                <p>If an account exists for <strong className="text-[#F7F4F5]">{email}</strong>, a password reset link has been sent.</p>
                <Link to="/login">
                  <Button variant="secondary" className="w-full">Back to Login</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="University Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                />
                {error && <p className="text-xs font-semibold text-[#FF7996]">{error}</p>}
                <Button type="submit" className="w-full" isLoading={loading}>
                  Send Reset Link
                </Button>
                <Link to="/login" className="block text-center text-xs font-semibold text-[#FF7996] hover:underline">
                  Return to Login
                </Link>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Password must be at least 8 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setLoading(true);
    setError(null);
    try {
      await wheegoApi.updatePassword(password);
      toast({ title: 'Password updated', variant: 'success' });
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto max-w-md px-4 py-14">
        <Card className="shadow-elevated">
          <CardContent className="space-y-4">
            <h1 className="font-heading text-xl font-bold text-[#F7F4F5]">Set New Password</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
              {error && <p className="text-xs font-semibold text-[#FF7996]">{error}</p>}
              <Button type="submit" className="w-full" isLoading={loading}>
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
