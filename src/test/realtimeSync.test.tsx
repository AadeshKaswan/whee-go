import React, { StrictMode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mocks = vi.hoisted(() => {
  type MockChannel = {
    topic: string;
    subscribed: boolean;
    handlers: Array<{ event: string; filter: Record<string, unknown>; cb: () => void }>;
    on: (event: string, filter: Record<string, unknown>, cb: () => void) => MockChannel;
    subscribe: () => MockChannel;
    teardown: () => void;
  };

  const activeChannels = new Map<string, MockChannel>();
  const createdChannels: MockChannel[] = [];
  const removedChannels: MockChannel[] = [];

  const channel = vi.fn((topic: string) => {
    const existing = activeChannels.get(topic);
    if (existing) return existing;

    const chan: MockChannel = {
      topic,
      subscribed: false,
      handlers: [],
      on(event, filter, cb) {
        if (this.subscribed) {
          throw new Error(`cannot add postgres_changes callbacks for realtime:${topic} after subscribe()`);
        }
        this.handlers.push({ event, filter, cb });
        return this;
      },
      subscribe() {
        this.subscribed = true;
        return this;
      },
      teardown() {
        activeChannels.delete(this.topic);
      },
    };
    activeChannels.set(topic, chan);
    createdChannels.push(chan);
    return chan;
  });

  // Simulate RealtimeClient.removeChannel() async teardown (channel stays in map until microtask resolves)
  const removeChannel = vi.fn(async (chan: MockChannel) => {
    removedChannels.push(chan);
    await Promise.resolve();
    activeChannels.delete(chan.topic);
    return 'ok';
  });

  const reset = () => {
    activeChannels.clear();
    createdChannels.length = 0;
    removedChannels.length = 0;
    channel.mockClear();
    removeChannel.mockClear();
  };

  return { channel, removeChannel, activeChannels, createdChannels, removedChannels, reset };
});

vi.mock('@/lib/supabase', () => ({
  hasSupabaseConfig: true,
  supabase: {
    channel: mocks.channel,
    removeChannel: mocks.removeChannel,
  },
}));

import { useRealtimeSync, useConversationRealtimeSync } from '@/hooks/useRealtimeSync';
import { enterDemoSession, exitDemoSession, resetDemoState } from '@/lib/demo/engine';

function TestWrapper({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(() => new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function UserSyncHarness({ userId }: { userId?: string }) {
  useRealtimeSync(userId);
  return null;
}

function AppAndMessagesHarness({ userId, convId }: { userId?: string; convId?: string }) {
  useRealtimeSync(userId);
  useConversationRealtimeSync(userId, convId);
  return null;
}

describe('useRealtimeSync & useConversationRealtimeSync', () => {
  beforeEach(() => {
    mocks.reset();
    exitDemoSession();
    resetDemoState();
  });

  it('registers all postgres_changes listeners before subscribe() and removes channel on unmount', async () => {
    const { unmount } = render(
      <TestWrapper>
        <UserSyncHarness userId="user-123" />
      </TestWrapper>
    );

    expect(mocks.channel).toHaveBeenCalledTimes(1);
    const created = mocks.createdChannels[0];
    expect(created.topic).toMatch(/^wheego-user-user-123-/);
    expect(created.subscribed).toBe(true);
    expect(created.handlers).toHaveLength(4);

    unmount();
    expect(mocks.removeChannel).toHaveBeenCalledTimes(1);
    expect(mocks.removeChannel).toHaveBeenCalledWith(created);
  });

  it('handles React StrictMode double-mount without calling .on() after subscribe()', async () => {
    const { unmount } = render(
      <StrictMode>
        <TestWrapper>
          <UserSyncHarness userId="user-strict" />
        </TestWrapper>
      </StrictMode>
    );

    expect(mocks.createdChannels.length).toBeGreaterThanOrEqual(2);
    expect(mocks.createdChannels.every((c) => c.subscribed && c.handlers.length === 4)).toBe(true);
    expect(mocks.removeChannel).toHaveBeenCalled();

    unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(mocks.removeChannel).toHaveBeenCalledTimes(mocks.createdChannels.length);
  });

  it('prevents duplicate user channels when AppShell and MessagesPage both mount, and swaps only conversation channel', () => {
    const { rerender, unmount } = render(
      <TestWrapper>
        <AppAndMessagesHarness userId="user-123" convId="conv-1" />
      </TestWrapper>
    );

    const userChannels = mocks.createdChannels.filter((c) => c.topic.startsWith('wheego-user-'));
    const convChannels = mocks.createdChannels.filter((c) => c.topic.startsWith('wheego-conv-'));
    expect(userChannels).toHaveLength(1);
    expect(convChannels).toHaveLength(1);
    expect(convChannels[0].topic).toMatch(/^wheego-conv-conv-1-/);

    rerender(
      <TestWrapper>
        <AppAndMessagesHarness userId="user-123" convId="conv-2" />
      </TestWrapper>
    );

    // User channel stays untouched; only conversation channel rotates
    expect(mocks.createdChannels.filter((c) => c.topic.startsWith('wheego-user-'))).toHaveLength(1);
    expect(mocks.createdChannels.filter((c) => c.topic.startsWith('wheego-conv-'))).toHaveLength(2);
    expect(mocks.removeChannel).toHaveBeenCalledWith(convChannels[0]);

    // Logout removes remaining channels and creates none
    rerender(
      <TestWrapper>
        <AppAndMessagesHarness userId={undefined} convId="conv-2" />
      </TestWrapper>
    );
    expect(mocks.removeChannel).toHaveBeenCalledTimes(3);

    unmount();
  });

  it('uses demo BroadcastChannel in runtime Demo Mode and creates zero Supabase Realtime channels', () => {
    enterDemoSession('demo-user-aarav');

    const { unmount } = render(
      <TestWrapper>
        <AppAndMessagesHarness userId="demo-user-aarav" convId="demo-conv-1" />
      </TestWrapper>
    );

    expect(mocks.channel).not.toHaveBeenCalled();
    expect(mocks.removeChannel).not.toHaveBeenCalled();

    unmount();
    expect(mocks.removeChannel).not.toHaveBeenCalled();
  });

  it('tears down channels safely even if removeChannel resolves with timed out or rejects', async () => {
    mocks.removeChannel.mockResolvedValueOnce('timed out').mockRejectedValueOnce(new Error('socket closed'));

    const { rerender, unmount } = render(
      <TestWrapper>
        <UserSyncHarness userId="user-a" />
      </TestWrapper>
    );

    expect(mocks.activeChannels.size).toBe(1);

    rerender(
      <TestWrapper>
        <UserSyncHarness userId="user-b" />
      </TestWrapper>
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    // First channel was torn down despite 'timed out'; only user-b channel remains active
    expect(mocks.activeChannels.size).toBe(1);

    unmount();
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    // Second channel was torn down despite rejection; zero channels remain
    expect(mocks.activeChannels.size).toBe(0);
  });
});
