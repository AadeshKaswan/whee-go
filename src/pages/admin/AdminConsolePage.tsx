import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { wheegoApi } from '@/services/api';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { formatISTDate, formatISTDateTime } from '@/lib/ist';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge, VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ReportStatus, VerificationDocument } from '@/types/domain';

export type AdminSection =
  | 'overview'
  | 'verifications'
  | 'members'
  | 'rides'
  | 'reports'
  | 'feedback'
  | 'analytics'
  | 'settings';

const CHART_COLORS = ['#F43F70', '#F59E0B', '#FF7996', '#10B981', '#F7F4F5'];

export function AdminConsolePage({ section }: { section: AdminSection }) {
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-all-data'],
    queryFn: () => wheegoApi.adminGetAllData(),
  });

  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED'>('ALL');
  const [previewDoc, setPreviewDoc] = useState<VerificationDocument | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [domainsInput, setDomainsInput] = useState('');
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const reloadAdmin = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-all-data'] }),
      queryClient.invalidateQueries({ queryKey: ['rides'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);
  };

  const analyticsData = useMemo(() => {
    if (!data) return { destinations: [], verifPie: [], dailyRegs: [] };

    const destCounts = new Map<string, number>();
    for (const r of data.rides) {
      destCounts.set(r.destination, (destCounts.get(r.destination) ?? 0) + 1);
    }
    const destinations = Array.from(destCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const verifPie = [
      { name: 'Verified', value: data.profiles.filter((p) => p.verificationStatus === 'VERIFIED').length },
      { name: 'Pending', value: data.profiles.filter((p) => p.verificationStatus === 'PENDING').length },
      { name: 'Rejected', value: data.profiles.filter((p) => p.verificationStatus === 'REJECTED').length },
    ];

    const regByDay = new Map<string, number>();
    for (const p of data.profiles) {
      const day = formatISTDate(p.createdAt);
      regByDay.set(day, (regByDay.get(day) ?? 0) + 1);
    }
    const dailyRegs = Array.from(regByDay.entries()).map(([date, members]) => ({ date, members }));

    return { destinations, verifPie, dailyRegs };
  }, [data]);

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { metrics, profiles, verificationDocs, rides, reports, reviews, feedbacks, auditLogs, settings } = data;

  const filteredProfiles = profiles.filter((p) => {
    if (memberFilter !== 'ALL' && p.verificationStatus !== memberFilter) return false;
    if (memberSearch.trim()) {
      const q = memberSearch.toLowerCase();
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.universityEmail.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleVerifDecision = async (docId: string, decision: 'VERIFIED' | 'REJECTED') => {
    setBusy(true);
    try {
      await wheegoApi.adminReviewVerification(docId, decision, decision === 'REJECTED' ? rejectReason : undefined);
      await reloadAdmin();
      setPreviewDoc(null);
      setRejectReason('');
      toast({ title: `Submission ${decision.toLowerCase()}`, variant: 'success' });
    } catch (err) {
      toast({
        title: 'Verification action failed',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* SECTION: OVERVIEW */}
      {section === 'overview' && (
        <>
          <div>
            <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
              Platform Governance
            </span>
            <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5]">Administrator Overview</h1>
            <p className="mt-0.5 text-sm text-[#9E9EA9]">
              Live aggregated metrics, verification queues, and audit activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Total Registered Members', val: metrics.totalMembers, accent: 'border-[#30303A]' },
              { label: 'Verified Members', val: metrics.verifiedMembers, accent: 'border-[#10B981]/35' },
              { label: 'Pending ID Verifications', val: metrics.pendingVerifications, accent: 'border-[#F59E0B]/35' },
              { label: 'Active Ride Requests', val: metrics.activeRides, accent: 'border-[#F43F70]/35' },
              { label: 'Completed Requests', val: metrics.completedRides, accent: 'border-[#30303A]' },
              { label: 'Pending Reports', val: metrics.pendingReports, accent: 'border-[#F43F70]/45' },
            ].map((m) => (
              <Card key={m.label} className={m.accent}>
                <CardContent className="p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9E9EA9]">{m.label}</p>
                  <p className="mt-1 font-heading text-3xl font-bold tabular-nums text-[#F7F4F5]">{m.val}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Recent Administrator Audit Log
              </h2>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {auditLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-bold text-[#FF7996]">{log.action}</span>
                    <span className="ml-2 text-[#C8C8D2]">
                      by {log.actorName ?? 'Admin'} on {log.entityType}
                    </span>
                  </div>
                  <span className="text-[#9E9EA9]">{formatISTDateTime(log.createdAt)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}

      {/* SECTION: ID VERIFICATION */}
      {section === 'verifications' && (
        <>
          <div>
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">University ID Verification Queue</h1>
            <p className="mt-0.5 text-sm text-[#9E9EA9]">
              Inspect private ID photographs and approve or reject with documented reasons.
            </p>
          </div>

          <div className="space-y-3">
            {verificationDocs.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-heading text-base font-bold text-[#F7F4F5]">
                        {doc.memberProfile?.fullName ?? doc.userId}
                      </p>
                      <VerificationBadge status={doc.submissionStatus} />
                    </div>
                    <p className="mt-0.5 text-xs text-[#9E9EA9]">
                      {doc.memberProfile?.universityEmail} · ID: {doc.memberProfile?.universityIdNumber} · {doc.memberProfile?.department}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9E9EA9]">
                      Submitted {formatISTDateTime(doc.createdAt)}
                    </p>
                    {doc.rejectionReason && (
                      <p className="mt-1 text-xs font-semibold text-[#FF7996]">Rejection reason: {doc.rejectionReason}</p>
                    )}
                  </div>

                  <Button variant="secondary" size="sm" onClick={() => setPreviewDoc(doc)}>
                    Inspect ID Document
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* SECTION: MEMBER MANAGEMENT */}
      {section === 'members' && (
        <>
          <div>
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Member Management</h1>
            <p className="mt-0.5 text-sm text-[#9E9EA9]">Search accounts, inspect verification, and suspend or restore access.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="min-w-[240px] flex-1">
              <Input
                placeholder="Search by name, email, or department..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
              />
            </div>
            <select
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value as typeof memberFilter)}
              className="h-11 rounded-xl border border-[#30303A] bg-[#1C1C22] px-3 text-sm font-medium text-[#F7F4F5]"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredProfiles.map((p) => (
              <Card key={p.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-bold text-[#F7F4F5]">{p.fullName}</p>
                      <VerificationBadge status={p.verificationStatus} isDemo={p.isDemo} />
                      <Badge tone={p.accountStatus === 'ACTIVE' ? 'neutral' : 'danger'}>{p.accountStatus}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9E9EA9]">
                      {p.universityEmail} · {p.accountType} · {p.department}
                    </p>
                  </div>

                  {!p.isAdmin && (
                    <Button
                      variant={p.accountStatus === 'ACTIVE' ? 'danger' : 'outline'}
                      size="sm"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await wheegoApi.adminSetAccountStatus(
                            p.id,
                            p.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                            'Updated via Member Management'
                          );
                          await reloadAdmin();
                          toast({ title: 'Account status updated', variant: 'info' });
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {p.accountStatus === 'ACTIVE' ? 'Suspend Account' : 'Restore Account'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* SECTION: RIDE MODERATION */}
      {section === 'rides' && (
        <>
          <div>
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Ride Moderation</h1>
            <p className="mt-0.5 text-sm text-[#9E9EA9]">Review posted journeys and cancel inappropriate listings.</p>
          </div>

          <div className="space-y-3">
            {rides.map((r) => (
              <Card key={r.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-heading text-sm font-bold text-[#F7F4F5]">
                        {r.startingLocation} → {r.destination}
                      </p>
                      <Badge tone="neutral">{r.status}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9E9EA9]">
                      By {r.creator?.fullName} · {formatISTDateTime(r.departureAt)}
                    </p>
                  </div>
                  {(r.status === 'ACTIVE' || r.status === 'FULL') && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await wheegoApi.cancelRide(r.id);
                          await reloadAdmin();
                          toast({ title: 'Ride removed/cancelled by moderator', variant: 'info' });
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Remove Ride
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* SECTION: USER REPORTS */}
      {section === 'reports' && (
        <>
          <div>
            <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">User Reports</h1>
            <p className="mt-0.5 text-sm text-[#9E9EA9]">Investigate safety and policy reports and record moderator resolutions.</p>
          </div>

          <div className="space-y-3">
            {reports.map((rep) => (
              <Card key={rep.id}>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-bold text-[#F7F4F5]">{rep.category}</p>
                      <p className="text-xs text-[#9E9EA9]">
                        Reporter: {rep.reporter?.fullName ?? rep.reporterId} · Reported: {rep.reportedUser?.fullName ?? 'N/A'}
                      </p>
                    </div>
                    <Badge tone={rep.status === 'RESOLVED' ? 'success' : 'warning'}>{rep.status}</Badge>
                  </div>
                  <p className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs text-[#F7F4F5]">{rep.description}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Moderator notes..."
                      value={reportNotes[rep.id] ?? rep.moderatorNotes ?? ''}
                      onChange={(e) => setReportNotes((m) => ({ ...m, [rep.id]: e.target.value }))}
                      className="h-9 flex-1 rounded-xl border border-[#30303A]/80 bg-[#0B0B0E] px-3 text-xs text-[#F7F4F5] placeholder:text-[#8E8E9B] focus:border-[#F43F70] focus:outline-none"
                    />
                    {(['RESOLVED', 'DISMISSED'] as ReportStatus[]).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={st === 'RESOLVED' ? 'primary' : 'outline'}
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await wheegoApi.adminUpdateReport(rep.id, st, reportNotes[rep.id] ?? 'Reviewed');
                            await reloadAdmin();
                            toast({ title: `Report ${st.toLowerCase()}`, variant: 'success' });
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        Mark {st}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* SECTION: REVIEWS & FEEDBACK */}
      {section === 'feedback' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Platform Feedback ({feedbacks.length})
              </h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {feedbacks.map((fb) => (
                <div key={fb.id} className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#F7F4F5]">
                    <span>{fb.subject}</span>
                    <Badge tone="brand">{fb.category}</Badge>
                  </div>
                  <p className="mt-1 text-[#C8C8D2]">{fb.message}</p>
                  <p className="mt-1 text-[10px] text-[#9E9EA9]">
                    By {fb.authorName ?? fb.userId} · {formatISTDateTime(fb.createdAt)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Journey Reviews ({reviews.length})
              </h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#F7F4F5]">
                    <span className="text-[#FF7996]">★ {rev.rating}/5</span>
                    <span className="text-[#9E9EA9]">{formatISTDate(rev.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[#C8C8D2]">{rev.reviewContent ?? 'No written comment'}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* SECTION: ANALYTICS */}
      {section === 'analytics' && (
        <div className="space-y-6">
          <div>
            <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
              Live Database Aggregations
            </span>
            <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5]">Platform Analytics</h1>
            <p className="mt-0.5 text-sm text-[#8E8E9B]">Real aggregated metrics computed from the active database.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <h2 className="font-heading text-base font-bold text-[#F7F4F5]">Top Destinations</h2>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.destinations} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: isLight ? '#62626E' : '#8E8E9B' }} stroke={isLight ? '#DFD8DC' : '#30303A'} />
                    <YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 11, fill: isLight ? '#111114' : '#F7F4F5', fontWeight: 600 }} stroke={isLight ? '#DFD8DC' : '#30303A'} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isLight ? '#FFFFFF' : '#16161B',
                        borderColor: isLight ? '#DFD8DC' : '#30303A',
                        borderRadius: '12px',
                        color: isLight ? '#111114' : '#F7F4F5',
                      }}
                    />
                    <Bar dataKey="count" fill="#F43F70" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="font-heading text-base font-bold text-[#F7F4F5]">Member Verification Breakdown</h2>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.verifPie}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={82}
                      paddingAngle={3}
                      label={{ fill: isLight ? '#111114' : '#F7F4F5', fontSize: 12, fontWeight: 600 }}
                    >
                      {analyticsData.verifPie.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isLight ? '#FFFFFF' : '#16161B',
                        borderColor: isLight ? '#DFD8DC' : '#30303A',
                        borderRadius: '12px',
                        color: isLight ? '#111114' : '#F7F4F5',
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={32}
                      formatter={(value) => <span className="text-xs font-semibold text-[#F7F4F5]">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* SECTION: ADMIN SETTINGS */}
      {section === 'settings' && (
        <Card>
          <CardHeader>
            <h1 className="font-heading text-xl font-bold text-[#F7F4F5]">
              University Email Domain &amp; Verification Policy
            </h1>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-[#9E9EA9]">
              Configure permitted JECRC University email domains (comma-separated). When empty, all members stay in manual ID verification mode.
            </p>
            <Input
              label="Permitted University Domains (Optional)"
              placeholder="e.g. university-domain.edu"
              defaultValue={settings.allowedDomains.join(', ')}
              onChange={(e) => setDomainsInput(e.target.value)}
            />
            <Button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const domains = domainsInput
                    .split(',')
                    .map((s) => s.trim().toLowerCase())
                    .filter(Boolean);
                  await wheegoApi.adminUpdateSettings({
                    allowedDomains: domains,
                    requireManualIdVerification: true,
                  });
                  await reloadAdmin();
                  toast({ title: 'Admin settings saved', variant: 'success' });
                } finally {
                  setBusy(false);
                }
              }}
            >
              Save Domain Settings
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Secure ID Document Inspection Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title="Inspect University ID Document"
        description={previewDoc?.memberProfile?.fullName ?? 'Private submission'}
      >
        {previewDoc && (
          <div className="space-y-4">
            {previewDoc.signedPreviewUrl ? (
              <img
                src={previewDoc.signedPreviewUrl}
                alt="Submitted university ID"
                className="mx-auto max-h-72 rounded-xl border border-[#30303A] object-contain"
              />
            ) : (
              <div className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-6 text-center text-xs text-[#8E8E9B]">
                Private path: {previewDoc.privateFilePath}
              </div>
            )}

            <div className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3 text-xs text-[#F7F4F5]">
              <p><strong>Member:</strong> {previewDoc.memberProfile?.fullName}</p>
              <p><strong>ID / Roll Number:</strong> {previewDoc.memberProfile?.universityIdNumber}</p>
              <p><strong>Department:</strong> {previewDoc.memberProfile?.department}</p>
            </div>

            {previewDoc.submissionStatus === 'PENDING' && (
              <div className="space-y-3 border-t border-[#30303A] pt-3">
                <Textarea
                  label="Rejection Reason (Required only if rejecting)"
                  placeholder="e.g. Photo is blurry or university ID number is cropped"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() => handleVerifDecision(previewDoc.id, 'REJECTED')}
                  >
                    Reject Submission
                  </Button>
                  <Button
                    disabled={busy}
                    onClick={() => handleVerifDecision(previewDoc.id, 'VERIFIED')}
                  >
                    Approve &amp; Verify Member
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
