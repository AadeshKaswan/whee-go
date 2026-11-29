import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Lock, Send, Flag, ShieldBan, CheckCheck } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useConversationRealtimeSync } from '@/hooks/useRealtimeSync';
import { useToast } from '@/hooks/useToast';
import { formatISTTime } from '@/lib/ist';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ReportModal } from '@/components/rides/ReportModal';
import { JourneyCompletedArtwork, MessagesEmptyArtwork } from '@/components/illustrations/Illustrations';
import type { ChatMessage } from '@/types/domain';

export function MessagesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeConvId = searchParams.get('conv') ?? undefined;
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ msg?: ChatMessage } | null>(null);
  const mobileThreadOpen = Boolean(activeConvId);

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => wheegoApi.listConversations(),
    enabled: Boolean(user),
  });

  const selectedConv =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0] ?? null;

  useConversationRealtimeSync(user?.id, selectedConv?.id);

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', selectedConv?.id],
    queryFn: () => wheegoApi.getMessages(selectedConv!.id),
    enabled: Boolean(selectedConv?.id),
  });

  useEffect(() => {
    if (selectedConv && selectedConv.unreadCount > 0) {
      void wheegoApi.markConversationRead(selectedConv.id).then(() => {
        void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      });
    }
  }, [selectedConv, queryClient]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConv || !draft.trim() || selectedConv.status === 'LOCKED') return;
    setSending(true);
    try {
      await wheegoApi.sendMessage(selectedConv.id, draft);
      setDraft('');
      await queryClient.invalidateQueries({ queryKey: ['messages', selectedConv.id] });
      await queryClient.invalidateQueries({ queryKey: ['conversations'] });
    } catch (err) {
      toast({
        title: 'Message not sent',
        description: err instanceof Error ? err.message : 'Unable to send message',
        variant: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  const handleBlockOther = async () => {
    if (!selectedConv?.otherParticipant) return;
    try {
      await wheegoApi.blockUser(selectedConv.otherParticipant.id);
      toast({ title: 'Member blocked', description: 'They can no longer interact with your rides.', variant: 'info' });
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'error' });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
          Private Coordination
        </span>
        <h1 className="mt-1.5 font-heading text-3xl font-bold text-[#F7F4F5]">Messages</h1>
        <p className="mt-0.5 text-sm text-[#8E8E9B]">
          1:1 chats unlocked for accepted ride connections (IST).
        </p>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          artwork={<MessagesEmptyArtwork />}
          title="No private conversations yet"
          description="Conversations are created once a ride creator accepts an interest request."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className={`overflow-hidden lg:col-span-4 ${mobileThreadOpen ? 'hidden lg:block' : 'block'}`}>
            <div className="border-b border-[#30303A]/70 bg-[#0B0B0E] px-4 py-3 font-heading text-sm font-bold text-[#F7F4F5]">
              Connections ({conversations.length})
            </div>
            <div className="divide-y divide-[#30303A]/65">
              {conversations.map((conv) => {
                const isSelected = conv.id === selectedConv?.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSearchParams({ conv: conv.id })}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-[#F43F70]/12' : 'hover:bg-[#0B0B0E]/70'
                    }`}
                  >
                    <Avatar
                      name={conv.otherParticipant?.fullName ?? 'Member'}
                      src={conv.otherParticipant?.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#F7F4F5]">
                          {conv.otherParticipant?.fullName ?? 'Member'}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="rounded-full bg-[#F43F70] px-2 py-0.5 text-[10px] font-bold text-[#F7F4F5]">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs font-semibold text-[#FF7996]">
                        {conv.ride?.destination}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-[11px] text-[#9E9EA9]">
                          {conv.lastMessage?.messageContent ?? 'No messages yet'}
                        </p>
                        {conv.status === 'LOCKED' && <Lock className="h-3 w-3 shrink-0 text-[#9E9EA9]" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className={`flex h-[calc(100dvh-14.5rem)] min-h-[420px] flex-col overflow-hidden lg:col-span-8 lg:h-[calc(100vh-16rem)] lg:max-h-[560px] ${mobileThreadOpen ? 'flex' : 'hidden lg:flex'}`}>
            {selectedConv && (
              <>
                <div className="border-b border-[#30303A]/70 bg-[#0B0B0E] px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setSearchParams({})}
                        aria-label="Back to connections list"
                        className="rounded-full p-1.5 text-[#FF7996] hover:bg-[#16161B] lg:hidden"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <Avatar
                        name={selectedConv.otherParticipant?.fullName ?? 'Member'}
                        src={selectedConv.otherParticipant?.avatarUrl}
                        size="sm"
                      />
                      <div>
                        <p className="font-heading text-sm font-bold text-[#F7F4F5]">
                          {selectedConv.otherParticipant?.fullName}
                        </p>
                        <p className="text-xs font-medium text-[#FF7996]">
                          {selectedConv.ride?.startingLocation} → {selectedConv.ride?.destination}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge tone={selectedConv.status === 'LOCKED' ? 'neutral' : 'success'}>
                        {selectedConv.status === 'LOCKED' ? 'Completed · Locked' : 'Open Chat'}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => setReportTarget({})}
                        title="Report user or conversation"
                        className="rounded-full p-1.5 text-[#9E9EA9] hover:bg-[#F43F70]/15 hover:text-[#FF7996]"
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleBlockOther}
                        title="Block member"
                        className="rounded-full p-1.5 text-[#9E9EA9] hover:bg-[#F43F70]/15 hover:text-[#FF7996]"
                      >
                        <ShieldBan className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-[#0B0B0E] p-4">
                  {messages.length === 0 ? (
                    <p className="py-12 text-center text-xs font-medium text-[#8E8E9B]">
                      Coordinate your campus pickup spot and departure timing below.
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.senderId === user?.id;
                      return (
                        <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`group relative max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              isMine
                                ? 'rounded-br-sm bg-[#F43F70] text-[#F7F4F5]'
                                : 'rounded-bl-sm border border-[#30303A]/75 bg-[#16161B] text-[#F7F4F5]'
                            }`}
                          >
                            <p className="leading-relaxed">{m.messageContent}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                                isMine ? 'text-[#F7F4F5]/85' : 'text-[#8E8E9B]'
                              }`}
                            >
                              <span>{formatISTTime(m.createdAt)}</span>
                              {isMine && <CheckCheck className="h-3 w-3" />}
                              {!isMine && (
                                <button
                                  type="button"
                                  onClick={() => setReportTarget({ msg: m })}
                                  className="ml-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-[#FF7996] hover:underline"
                                >
                                  Report
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {selectedConv.status === 'LOCKED' ? (
                  <div className="flex items-center justify-center gap-3 border-t border-[#30303A]/70 bg-[#16161B] px-4 py-3 text-xs font-semibold text-[#C8C8D2]">
                    <JourneyCompletedArtwork className="hidden sm:block" />
                    <Lock className="h-4 w-4 shrink-0 text-[#FF7996]" />
                    <span>
                      Journey completed. Chat is locked while past messages remain readable.
                    </span>
                  </div>
                ) : (
                  <div className="border-t border-[#30303A]/70 bg-[#16161B]">
                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 pt-2.5">
                      {['At Main Gate canopy', 'Leaving in 5 mins', 'Where are you waiting?', 'Reached pickup spot'].map((quick) => (
                        <button
                          key={quick}
                          type="button"
                          onClick={() => setDraft(quick)}
                          className="shrink-0 whitespace-nowrap rounded-full border border-[#30303A]/75 bg-[#0B0B0E] px-3 py-1 text-[11px] font-medium text-[#8E8E9B] transition-colors hover:border-[#F43F70]/50 hover:text-[#FF7996]"
                        >
                          {quick}
                        </button>
                      ))}
                    </div>
                    <form onSubmit={handleSend} className="flex items-center gap-2 p-3">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Write a coordination message..."
                        aria-label="Message input"
                        maxLength={2000}
                        className="h-11 flex-1 rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-4 text-sm text-[#F7F4F5] placeholder:text-[#8E8E9B] focus-visible:border-[#F43F70] focus-visible:outline-none"
                      />
                      <Button type="submit" disabled={!draft.trim() || sending} isLoading={sending} className="gap-1.5">
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline">Send</span>
                      </Button>
                    </form>
                  </div>
                )}
              </>
            )}
          </Card>
        </div>
      )}

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        reportedUserId={selectedConv?.otherParticipant?.id}
        reportedUserName={selectedConv?.otherParticipant?.fullName}
        rideId={selectedConv?.rideId}
        messageId={reportTarget?.msg?.id}
      />
    </div>
  );
}
