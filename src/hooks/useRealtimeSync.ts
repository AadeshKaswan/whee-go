import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase, hasSupabaseConfig } from '@/lib/supabase';
import { isRuntimeDemoActive, subscribeDemoStore } from '@/lib/demo/engine';

/**
 * Manages scoped Realtime subscriptions (or Demo BroadcastChannel sync)
 * and unsubscribes cleanly on unmount.
 */
export function useRealtimeSync(userId: string | undefined, activeConversationId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    if (isRuntimeDemoActive() || !hasSupabaseConfig || !supabase) {
      const unsub = subscribeDemoStore(() => {
        void queryClient.invalidateQueries({ queryKey: ['rides'] });
        void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        void queryClient.invalidateQueries({ queryKey: ['conversations'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        if (activeConversationId) {
          void queryClient.invalidateQueries({ queryKey: ['messages', activeConversationId] });
        }
      });
      return unsub;
    }

    const channel = supabase
      .channel(`wheego-user-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        () => void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ride_requests' },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['rides'] });
          void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ride_interests' },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['my-interests'] });
          void queryClient.invalidateQueries({ queryKey: ['ride-interests'] });
          void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        () => void queryClient.invalidateQueries({ queryKey: ['conversations'] })
      )
      .subscribe();

    let msgChannel: ReturnType<typeof supabase.channel> | null = null;
    if (activeConversationId) {
      msgChannel = supabase
        .channel(`wheego-conv-${activeConversationId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${activeConversationId}`,
          },
          () => {
            void queryClient.invalidateQueries({ queryKey: ['messages', activeConversationId] });
            void queryClient.invalidateQueries({ queryKey: ['conversations'] });
          }
        )
        .subscribe();
    }

    return () => {
      void supabase?.removeChannel(channel);
      if (msgChannel) void supabase?.removeChannel(msgChannel);
    };
  }, [userId, activeConversationId, queryClient]);
}
