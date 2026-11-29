import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase, hasSupabaseConfig } from '@/lib/supabase';
import { isRuntimeDemoActive, subscribeDemoStore } from '@/lib/demo/engine';

let nextChannelSeq = 0;

function nextChannelName(prefix: string): string {
  nextChannelSeq += 1;
  return `${prefix}-${nextChannelSeq}`;
}

function cleanupRealtimeChannel(
  client: NonNullable<typeof supabase>,
  channel: ReturnType<NonNullable<typeof supabase>['channel']>
) {
  void client
    .removeChannel(channel)
    .then((status) => {
      if (status !== 'ok') {
        void channel.teardown?.();
      }
    })
    .catch(() => {
      void channel.teardown?.();
    });
}

/**
 * Manages the authenticated member's scoped Realtime subscriptions (or Demo
 * BroadcastChannel sync) and cleans up channels safely across Strict Mode
 * remounts, user changes, and sign-out.
 */
export function useRealtimeSync(userId: string | undefined, activeConversationId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    if (isRuntimeDemoActive() || !hasSupabaseConfig || !supabase) {
      return subscribeDemoStore(() => {
        void queryClient.invalidateQueries({ queryKey: ['rides'] });
        void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        void queryClient.invalidateQueries({ queryKey: ['conversations'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      });
    }

    const client = supabase;
    let disposed = false;

    // Unique per-mount topic prevents RealtimeClient.channel() from returning an
    // un-torn-down subscribed channel during React Strict Mode double-mounts or
    // rapid auth transitions while removeChannel() is still unsubscribing async.
    const channel = client
      .channel(nextChannelName(`wheego-user-${userId}`))
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        () => {
          if (!disposed) void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ride_requests' },
        () => {
          if (!disposed) {
            void queryClient.invalidateQueries({ queryKey: ['rides'] });
            void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ride_interests' },
        () => {
          if (!disposed) {
            void queryClient.invalidateQueries({ queryKey: ['my-interests'] });
            void queryClient.invalidateQueries({ queryKey: ['ride-interests'] });
            void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        () => {
          if (!disposed) void queryClient.invalidateQueries({ queryKey: ['conversations'] });
        }
      )
      .subscribe();

    return () => {
      disposed = true;
      cleanupRealtimeChannel(client, channel);
    };
  }, [userId, queryClient]);

  useConversationRealtimeSync(userId, activeConversationId);
}

/**
 * Subscribes only to live messages for the active conversation so pages inside
 * AppShell do not create duplicate user-level Realtime channels.
 */
export function useConversationRealtimeSync(
  userId: string | undefined,
  activeConversationId: string | undefined
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId || !activeConversationId) return;

    if (isRuntimeDemoActive() || !hasSupabaseConfig || !supabase) {
      return subscribeDemoStore(() => {
        void queryClient.invalidateQueries({ queryKey: ['messages', activeConversationId] });
        void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      });
    }

    const client = supabase;
    let disposed = false;

    const msgChannel = client
      .channel(nextChannelName(`wheego-conv-${activeConversationId}`))
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${activeConversationId}`,
        },
        () => {
          if (!disposed) {
            void queryClient.invalidateQueries({ queryKey: ['messages', activeConversationId] });
            void queryClient.invalidateQueries({ queryKey: ['conversations'] });
          }
        }
      )
      .subscribe();

    return () => {
      disposed = true;
      cleanupRealtimeChannel(client, msgChannel);
    };
  }, [userId, activeConversationId, queryClient]);
}
