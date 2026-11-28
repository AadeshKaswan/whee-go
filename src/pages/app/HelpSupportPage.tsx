import { useState } from 'react';
import { ShieldCheck, Send } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { feedbackSchema } from '@/lib/validation';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { FeedbackCategory } from '@/types/domain';

export function HelpSupportPage() {
  const { toast } = useToast();
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = feedbackSchema.safeParse({ category, subject, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid feedback');
      return;
    }

    setBusy(true);
    try {
      await wheegoApi.submitFeedback(parsed.data);
      setSubject('');
      setMessage('');
      toast({
        title: 'Feedback sent',
        description: 'Your submission has been forwarded to the Whee-Go admin team.',
        variant: 'success',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send feedback');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Help, Safety &amp; Feedback</h1>
        <p className="mt-0.5 text-sm text-[#9E9EA9]">
          Campus travel safety guidelines and direct feedback channel to Whee-Go administrators.
        </p>
      </div>

      <Card className="border-[#F43F70]/30">
        <CardContent className="space-y-2.5 text-sm text-[#F7F4F5]">
          <div className="flex items-center gap-2 font-heading font-bold">
            <ShieldCheck className="h-5 w-5 text-[#FF7996]" />
            Community Safety Guidance
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#C8C8D2]">
            <li>Verify your co-traveller&apos;s campus identity in person at the agreed JECRC pickup point.</li>
            <li>Arrange rides independently; Whee-Go does not assign drivers or calculate fares.</li>
            <li>Share your departure time and journey details with someone you trust.</li>
            <li>Keep sensitive personal financial or ID numbers private.</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">
            Feedback Centre
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="fb-cat" className="block text-xs font-bold uppercase tracking-wider text-[#F7F4F5]">
                  Feedback Type
                </label>
                <select
                  id="fb-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                  className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 text-sm text-[#F7F4F5] focus:border-[#F43F70] focus:outline-none"
                >
                  <option value="general">General Platform Feedback</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="ux">User Experience Suggestion</option>
                </select>
              </div>
              <Input
                label="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary..."
              />
            </div>

            <Textarea
              label="Details"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what worked well or what we should improve..."
              error={error ?? undefined}
            />

            <Button type="submit" isLoading={busy} className="gap-1.5">
              <Send className="h-4 w-4" />
              Send to Administrators
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
