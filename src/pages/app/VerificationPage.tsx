import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, ShieldCheck, AlertCircle, RefreshCw, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { wheegoApi } from '@/services/api';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { VerificationBadge } from '@/components/ui/Badge';
import { IdCardVerifyArtwork } from '@/components/illustrations/Illustrations';
import { TrustVerificationDiagram } from '@/components/infographics/Infographics';
import { formatISTDateTime } from '@/lib/ist';

export function VerificationPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: docs = [] } = useQuery({
    queryKey: ['my-verification-docs'],
    queryFn: () => wheegoApi.getMyVerificationDocs(),
    enabled: Boolean(user),
  });

  const latestDoc = docs[0];

  const handleFileChange = (file: File | null) => {
    setError(null);
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP photograph of your ID card.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5 MB.');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    setSubmitting(true);
    setError(null);
    try {
      await wheegoApi.submitVerificationId(selectedFile);
      await refreshUser();
      await queryClient.invalidateQueries({ queryKey: ['my-verification-docs'] });
      setSelectedFile(null);
      setPreviewUrl(null);
      toast({
        title: 'ID Card Submitted',
        description: 'Your verification status is PENDING manual administrator review.',
        variant: 'success',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
          Campus Identity Check
        </span>
        <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5]">
          University ID Verification
        </h1>
        <p className="mt-1 text-sm text-[#8E8E9B]">
          Every JECRC University student and faculty member uploads their official university ID card for private admin review.
        </p>
      </div>

      <TrustVerificationDiagram currentStatus={user.verificationStatus} />

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 bg-[#0B0B0E]/60">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E9B]">
              Current Account Status
            </p>
            <div className="mt-1.5">
              <VerificationBadge status={user.verificationStatus} isDemo={user.isDemo} />
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3.5 py-1.5 text-xs font-semibold text-[#F7F4F5]">
            <Lock className="h-3.5 w-3.5 text-[#FF7996]" />
            Private Storage · Never Publicly Visible
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {user.verificationStatus === 'VERIFIED' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#10B981]/30 bg-[#10B981]/12 p-4 text-sm text-[#6EE7B7]">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Your university identity is verified.</p>
                <p className="mt-0.5 text-xs text-[#C8C8D2]">
                  You can publish ride requests, express interest in joining rides, and coordinate via private messaging.
                </p>
              </div>
            </div>
          )}

          {latestDoc?.submissionStatus === 'REJECTED' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F43F70]/35 bg-[#F43F70]/14 p-4 text-sm text-[#FF7996]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Previous submission rejected</p>
                <p className="mt-1 text-xs text-[#F7F4F5]">
                  Reason: {latestDoc.rejectionReason ?? 'Photo unclear. Please upload a sharper image.'}
                </p>
              </div>
            </div>
          )}

          {user.verificationStatus !== 'VERIFIED' && (
            <div className="grid gap-6 md:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#30303A]/75 bg-[#0B0B0E] p-5 text-[#F7F4F5] md:col-span-5">
                <IdCardVerifyArtwork />
                <p className="font-heading text-sm font-bold text-[#FF7996]">Upload Guidelines</p>
                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#8E8E9B]">
                  <li>Capture a well-lit front photo of your valid JECRC University ID card.</li>
                  <li>Ensure your full name, photo, and ID/Roll Number are clearly legible.</li>
                  <li>Accounts remain PENDING until an authorized admin approves them.</li>
                </ul>
              </div>

              <div className="space-y-4 md:col-span-7">
                {!previewUrl ? (
                  <label className="flex h-full min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#30303A]/80 bg-[#0B0B0E] px-6 py-10 text-center transition-colors hover:border-[#F43F70]/55">
                    <Upload className="mb-3 h-9 w-9 text-[#FF7996]" />
                    <p className="font-heading text-base font-bold text-[#F7F4F5]">
                      Click to select university ID photograph
                    </p>
                    <p className="mt-1 text-xs text-[#8E8E9B]">JPG, PNG, or WebP · Max 5 MB</p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                    />
                  </label>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-[#30303A]/75 bg-[#0B0B0E] p-4">
                    <img
                      src={previewUrl}
                      alt="University ID preview"
                      className="mx-auto max-h-64 rounded-xl border border-[#30303A] object-contain"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#9E9EA9]">{selectedFile?.name}</span>
                      <div className="flex gap-2">
                        <label className="cursor-pointer">
                          <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#30303A] bg-[#1C1C22] px-4 text-xs font-semibold text-[#F7F4F5] hover:border-[#FF7996]/50">
                            <RefreshCw className="h-3.5 w-3.5" />
                            Replace Image
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                          />
                        </label>
                        <Button onClick={handleSubmit} isLoading={submitting}>
                          Submit for Verification
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {error && <p className="text-xs font-semibold text-[#FF7996]">{error}</p>}
              </div>
            </div>
          )}

          {docs.length > 0 && (
            <div className="border-t border-[#30303A] pt-4">
              <h2 className="font-heading text-sm font-bold text-[#F7F4F5]">
                Submission History
              </h2>
              <div className="mt-3 space-y-2.5">
                {docs.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F7F4F5]">
                        Submitted {formatISTDateTime(d.createdAt)}
                      </p>
                      {d.rejectionReason && (
                        <p className="mt-0.5 text-[#FF7996]">Reason: {d.rejectionReason}</p>
                      )}
                    </div>
                    <VerificationBadge status={d.submissionStatus} isDemo={user.isDemo} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
