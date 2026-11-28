import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { reportSchema } from '@/lib/validation';
import { wheegoApi } from '@/services/api';
import { useToast } from '@/hooks/useToast';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  reportedUserId?: string;
  reportedUserName?: string;
  rideId?: string;
  messageId?: string;
}

export function ReportModal({
  open,
  onClose,
  reportedUserId,
  reportedUserName,
  rideId,
  messageId,
}: ReportModalProps) {
  const { toast } = useToast();
  const [category, setCategory] = useState('Inappropriate Behaviour');
  const [description, setDescription] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = reportSchema.safeParse({ category, description });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid report input');
      return;
    }

    setBusy(true);
    try {
      await wheegoApi.submitReport({
        reportedUserId,
        rideId,
        messageId,
        category: parsed.data.category,
        description: parsed.data.description,
      });
      if (alsoBlock && reportedUserId) {
        await wheegoApi.blockUser(reportedUserId);
      }
      toast({
        title: 'Report submitted',
        description: 'Moderators will review this report promptly.',
        variant: 'success',
      });
      setDescription('');
      setAlsoBlock(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report Safety or Policy Concern"
      description={reportedUserName ? `Reporting concern involving ${reportedUserName}` : 'Submit evidence to Whee-Go moderators'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="report-category" className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
            Category
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 text-sm text-[#F7F4F5] focus:border-[#F43F70] focus:outline-none"
          >
            <option value="Inappropriate Behaviour">Inappropriate Behaviour</option>
            <option value="No-Show / Unresponsive">No-Show / Unresponsive</option>
            <option value="Misleading Ride Info">Misleading Ride Info</option>
            <option value="Harassment or Safety Concern">Harassment or Safety Concern</option>
            <option value="Spam / Fake Profile">Spam / Fake Profile</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <Textarea
          label="Description & Context"
          placeholder="Describe what happened so university moderators can review..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={error ?? undefined}
        />

        {reportedUserId && (
          <label className="flex items-center gap-2 text-xs font-medium text-[#C8C8D2]">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(e) => setAlsoBlock(e.target.checked)}
              className="h-4 w-4 rounded accent-[#F43F70]"
            />
            Also block this member from seeing or interacting with my rides
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={busy}>
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
