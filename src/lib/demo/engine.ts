import { createInitialDemoState, DEMO_ID_CARD_SVG, type DemoDatabaseState } from './seed';
import { hasSupabaseConfig } from '@/lib/supabase';
import type {
  AccountStatus,
  AccountType,
  FeedbackCategory,
  PlatformSettings,
  PublicMemberProfile,
  ReportStatus,
  RideRequest,
  TransportPreference,
  UserProfile,
  VerificationStatus,
} from '@/types/domain';

const STORAGE_KEY = 'wheego_demo_db_v1';
const DEMO_SESSION_FLAG_KEY = 'wheego_demo_session_active_v1';
const CHANNEL_NAME = 'wheego_demo_sync_v1';

export function isRuntimeDemoActive(): boolean {
  if (!hasSupabaseConfig) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DEMO_SESSION_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function enterDemoSession(userId = 'demo-user-aarav'): UserProfile {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DEMO_SESSION_FLAG_KEY, 'true');
    } catch {
      // Ignore storage write errors in restricted environments
    }
  }
  return demoEngine.loginAsDemoAccount(userId);
}

export function exitDemoSession(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(DEMO_SESSION_FLAG_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  demoEngine.logout();
}

type Listener = () => void;
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = () => {
    listeners.forEach((fn) => fn());
  };
}

export function subscribeDemoStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChange() {
  listeners.forEach((fn) => fn());
  channel?.postMessage({ updatedAt: Date.now() });
}

export function loadDemoState(): DemoDatabaseState {
  if (typeof window === 'undefined') return createInitialDemoState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDemoState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as DemoDatabaseState;
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoDatabaseState): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  notifyChange();
}

export function resetDemoState(): DemoDatabaseState {
  const initial = createInitialDemoState();
  saveDemoState(initial);
  return initial;
}

export function toPublicMember(p: UserProfile): PublicMemberProfile {
  return {
    id: p.id,
    fullName: p.fullName,
    avatarUrl: p.avatarUrl,
    accountType: p.accountType,
    department: p.department,
    semester: p.semester,
    designation: p.designation,
    verificationStatus: p.verificationStatus,
    accountStatus: p.accountStatus,
    isDemo: p.isDemo,
    createdAt: p.createdAt,
  };
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

export function expireOverdueRidesInDemo(state: DemoDatabaseState): number {
  const nowMs = Date.now();
  let expiredCount = 0;

  for (const ride of state.rides) {
    if (ride.status === 'ACTIVE' && new Date(ride.confirmationDeadline).getTime() <= nowMs) {
      ride.status = 'EXPIRED';
      ride.updatedAt = new Date().toISOString();
      expiredCount++;

      const alreadyNotified = state.notifications.some(
        (n) => n.userId === ride.creatorId && n.notificationType === 'RIDE_EXPIRED' && n.relatedEntityId === ride.id
      );
      if (!alreadyNotified) {
        state.notifications.unshift({
          id: uid('notif'),
          userId: ride.creatorId,
          notificationType: 'RIDE_EXPIRED',
          title: 'Ride Request Expired',
          message: `Your ride request to ${ride.destination} reached its confirmation deadline.`,
          relatedEntityId: ride.id,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  return expiredCount;
}

function requireAuth(state: DemoDatabaseState): UserProfile {
  if (!state.currentUserId) throw new Error('Authentication required');
  const user = state.profiles.find((p) => p.id === state.currentUserId);
  if (!user) throw new Error('User profile not found');
  if (user.accountStatus === 'SUSPENDED') {
    throw new Error('Your account has been suspended by an administrator.');
  }
  return user;
}

function requireVerified(user: UserProfile) {
  if (user.verificationStatus !== 'VERIFIED') {
    throw new Error('Your university ID must be VERIFIED before publishing or joining rides.');
  }
}

function requireAdmin(user: UserProfile) {
  if (!user.isAdmin) {
    throw new Error('Forbidden: administrator privileges required.');
  }
}

export const demoEngine = {
  getCurrentUser(): UserProfile | null {
    const state = loadDemoState();
    expireOverdueRidesInDemo(state);
    if (!state.currentUserId) return null;
    return state.profiles.find((p) => p.id === state.currentUserId) ?? null;
  },

  login(email: string, password: string): UserProfile {
    const state = loadDemoState();
    const normalized = email.trim().toLowerCase();
    const profile = state.profiles.find((p) => p.universityEmail.toLowerCase() === normalized);
    if (!profile || state.passwordsByEmail[normalized] !== password) {
      throw new Error('Invalid email or password');
    }
    if (profile.accountStatus === 'SUSPENDED') {
      throw new Error('This account is currently suspended. Contact an administrator.');
    }
    state.currentUserId = profile.id;
    saveDemoState(state);
    return profile;
  },

  loginAsDemoAccount(userId: string): UserProfile {
    const state = loadDemoState();
    const profile = state.profiles.find((p) => p.id === userId);
    if (!profile) throw new Error('Demo account not found');
    state.currentUserId = profile.id;
    saveDemoState(state);
    return profile;
  },

  register(input: {
    fullName: string;
    universityEmail: string;
    universityIdNumber: string;
    phoneNumber: string;
    password: string;
    department: string;
    accountType: AccountType;
    semester?: string;
    designation?: string;
    avatarDataUrl?: string | null;
  }): UserProfile {
    const state = loadDemoState();
    const normalized = input.universityEmail.trim().toLowerCase();
    if (state.profiles.some((p) => p.universityEmail.toLowerCase() === normalized)) {
      throw new Error('An account with this email address already exists');
    }

    const domain = normalized.split('@')[1] ?? '';
    const allowedDomains = state.settings.allowedDomains;
    const emailDomainVerified =
      allowedDomains.length > 0 && allowedDomains.some((d) => d.toLowerCase() === domain);

    const nowIso = new Date().toISOString();
    const newProfile: UserProfile = {
      id: uid('demo-user'),
      fullName: input.fullName.trim(),
      universityEmail: normalized,
      universityIdNumber: input.universityIdNumber.trim(),
      phoneNumber: input.phoneNumber.trim(),
      avatarUrl: input.avatarDataUrl ?? null,
      accountType: input.accountType,
      department: input.department.trim(),
      semester: input.accountType === 'student' ? input.semester?.trim() ?? null : null,
      designation: input.accountType === 'faculty' ? input.designation?.trim() ?? null : null,
      verificationStatus: 'PENDING', // NEVER auto-verified on signup
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    state.profiles.push(newProfile);
    state.passwordsByEmail[normalized] = input.password;
    state.currentUserId = newProfile.id;
    saveDemoState(state);
    return newProfile;
  },

  logout(): void {
    const state = loadDemoState();
    state.currentUserId = null;
    saveDemoState(state);
  },

  submitVerificationDocument(previewDataUrl: string, fileName: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const nowIso = new Date().toISOString();

    const doc = {
      id: uid('verif'),
      userId: user.id,
      privateFilePath: `${user.id}/${Date.now()}-${fileName}`,
      submissionStatus: 'PENDING' as VerificationStatus,
      reviewedBy: null,
      reviewedAt: null,
      rejectionReason: null,
      createdAt: nowIso,
      signedPreviewUrl: previewDataUrl || DEMO_ID_CARD_SVG,
    };

    state.verificationDocs.unshift(doc);
    user.verificationStatus = 'PENDING';
    user.updatedAt = nowIso;

    // Notify admins
    for (const admin of state.profiles.filter((p) => p.isAdmin)) {
      state.notifications.unshift({
        id: uid('notif'),
        userId: admin.id,
        notificationType: 'VERIFICATION_SUBMITTED',
        title: 'New ID Verification Submission',
        message: `${user.fullName} submitted a university ID card for review.`,
        relatedEntityId: doc.id,
        isRead: false,
        createdAt: nowIso,
      });
    }

    saveDemoState(state);
    return doc;
  },

  getMyVerificationDocs() {
    const state = loadDemoState();
    const user = requireAuth(state);
    return state.verificationDocs.filter((d) => d.userId === user.id);
  },

  createRide(input: {
    startingLocation: string;
    destination: string;
    departureAt: string;
    maxGroupSize: number;
    deadlineMinutes: number;
    transportPreference: TransportPreference;
    additionalMessage?: string;
  }): RideRequest {
    const state = loadDemoState();
    const user = requireAuth(state);
    requireVerified(user);

    const depMs = new Date(input.departureAt).getTime();
    if (Number.isNaN(depMs) || depMs <= Date.now() + 60_000) {
      throw new Error('Departure date and time (IST) must be in the future');
    }

    const nowMs = Date.now();
    const deadlineIso = new Date(nowMs + input.deadlineMinutes * 60_000).toISOString();
    const nowIso = new Date(nowMs).toISOString();

    const ride: RideRequest = {
      id: uid('ride'),
      creatorId: user.id,
      startingLocation: input.startingLocation.trim(),
      destination: input.destination.trim(),
      departureAt: input.departureAt,
      maxGroupSize: input.maxGroupSize,
      confirmationDeadline: deadlineIso,
      transportPreference: input.transportPreference,
      additionalMessage: input.additionalMessage?.trim() || null,
      status: 'ACTIVE',
      completedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      acceptedCount: 0,
    };

    state.rides.unshift(ride);
    saveDemoState(state);
    return this.enrichRide(state, ride, user.id);
  },

  updateRide(rideId: string, patch: Partial<Pick<RideRequest, 'startingLocation' | 'destination' | 'departureAt' | 'transportPreference' | 'additionalMessage'>>) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.creatorId !== user.id) throw new Error('Only the ride creator can edit this ride');
    if (ride.status !== 'ACTIVE') throw new Error('Only active rides can be edited');

    if (patch.departureAt && new Date(patch.departureAt).getTime() <= Date.now()) {
      throw new Error('Departure time must be in the future');
    }

    Object.assign(ride, patch, { updatedAt: new Date().toISOString() });
    saveDemoState(state);
    return this.enrichRide(state, ride, user.id);
  },

  enrichRide(state: DemoDatabaseState, ride: RideRequest, viewerId: string | null): RideRequest {
    const creator = state.profiles.find((p) => p.id === ride.creatorId);
    const activeConns = state.connections.filter((c) => c.rideId === ride.id && c.status === 'ACTIVE');
    const completedConns = state.connections.filter((c) => c.rideId === ride.id && c.status === 'COMPLETED');
    const acceptedCount = ride.status === 'COMPLETED' ? completedConns.length : activeConns.length;
    const myInterest = viewerId
      ? state.interests.find((i) => i.rideId === ride.id && i.userId === viewerId) ?? null
      : null;

    return {
      ...ride,
      acceptedCount,
      creator: creator ? toPublicMember(creator) : undefined,
      myInterest,
    };
  },

  listRides(viewerId: string | null): RideRequest[] {
    const state = loadDemoState();
    const changed = expireOverdueRidesInDemo(state);
    if (changed > 0) saveDemoState(state);

    const blockedIds = new Set<string>();
    if (viewerId) {
      for (const b of state.blockedUsers) {
        if (b.blockerId === viewerId) blockedIds.add(b.blockedUserId);
        if (b.blockedUserId === viewerId) blockedIds.add(b.blockerId);
      }
    }

    return state.rides
      .filter((r) => !blockedIds.has(r.creatorId))
      .map((r) => this.enrichRide(state, r, viewerId));
  },

  getRideById(rideId: string): RideRequest | null {
    const state = loadDemoState();
    if (expireOverdueRidesInDemo(state) > 0) saveDemoState(state);
    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) return null;
    return this.enrichRide(state, ride, state.currentUserId);
  },

  expressInterest(rideId: string) {
    const state = loadDemoState();
    expireOverdueRidesInDemo(state);
    const user = requireAuth(state);
    requireVerified(user);

    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.creatorId === user.id) throw new Error('You cannot join your own ride');
    if (ride.status !== 'ACTIVE') throw new Error(`This ride is ${ride.status.toLowerCase()} and not accepting interests`);
    if (new Date(ride.confirmationDeadline).getTime() <= Date.now()) {
      ride.status = 'EXPIRED';
      saveDemoState(state);
      throw new Error('This ride request has expired');
    }

    const activeConns = state.connections.filter((c) => c.rideId === rideId && c.status === 'ACTIVE').length;
    if (activeConns + 1 >= ride.maxGroupSize) {
      ride.status = 'FULL';
      saveDemoState(state);
      throw new Error('This ride group has reached maximum capacity');
    }

    const existing = state.interests.find((i) => i.rideId === rideId && i.userId === user.id);
    const nowIso = new Date().toISOString();
    let result;
    if (existing) {
      if (existing.status === 'PENDING' || existing.status === 'ACCEPTED') {
        throw new Error('You have already expressed interest in this ride');
      }
      if (existing.status === 'DECLINED') {
        throw new Error('Your previous request for this ride was declined');
      }
      existing.status = 'PENDING';
      existing.updatedAt = nowIso;
      result = existing;
    } else {
      result = {
        id: uid('int'),
        rideId,
        userId: user.id,
        status: 'PENDING' as const,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.interests.push(result);
    }

    state.notifications.unshift({
      id: uid('notif'),
      userId: ride.creatorId,
      notificationType: 'NEW_INTEREST',
      title: 'New Interest Request',
      message: `${user.fullName} is interested in your ride to ${ride.destination}`,
      relatedEntityId: rideId,
      isRead: false,
      createdAt: nowIso,
    });

    saveDemoState(state);
    return result;
  },

  acceptInterest(interestId: string): string {
    const state = loadDemoState();
    expireOverdueRidesInDemo(state);
    const user = requireAuth(state);

    const interest = state.interests.find((i) => i.id === interestId);
    if (!interest) throw new Error('Interest request not found');

    const ride = state.rides.find((r) => r.id === interest.rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.creatorId !== user.id) throw new Error('Only the ride creator can accept interest requests');
    if (ride.status !== 'ACTIVE') throw new Error(`Cannot accept interest when ride is ${ride.status}`);
    if (interest.status !== 'PENDING') throw new Error('Only PENDING requests can be accepted');

    const activeConns = state.connections.filter((c) => c.rideId === ride.id && c.status === 'ACTIVE').length;
    if (activeConns + 1 >= ride.maxGroupSize) {
      ride.status = 'FULL';
      saveDemoState(state);
      throw new Error('Maximum group size reached');
    }

    const nowIso = new Date().toISOString();
    interest.status = 'ACCEPTED';
    interest.updatedAt = nowIso;

    const existingConn = state.connections.find((c) => c.rideId === ride.id && c.memberId === interest.userId);
    if (existingConn) {
      existingConn.status = 'ACTIVE';
    } else {
      state.connections.push({
        id: uid('conn'),
        rideId: ride.id,
        creatorId: ride.creatorId,
        memberId: interest.userId,
        status: 'ACTIVE',
        createdAt: nowIso,
      });
    }

    // Create 1:1 conversation if none exists
    let conv = state.conversations.find(
      (c) =>
        c.rideId === ride.id &&
        state.conversationMembers.some((m) => m.conversationId === c.id && m.userId === ride.creatorId) &&
        state.conversationMembers.some((m) => m.conversationId === c.id && m.userId === interest.userId)
    );
    if (!conv) {
      conv = {
        id: uid('conv'),
        rideId: ride.id,
        status: 'OPEN',
        lockedAt: null,
        createdAt: nowIso,
        unreadCount: 0,
      };
      state.conversations.push(conv);
      state.conversationMembers.push(
        { conversationId: conv.id, userId: ride.creatorId },
        { conversationId: conv.id, userId: interest.userId }
      );
    }

    if (activeConns + 2 >= ride.maxGroupSize) {
      ride.status = 'FULL';
    }
    ride.updatedAt = nowIso;

    state.notifications.unshift({
      id: uid('notif'),
      userId: interest.userId,
      notificationType: 'INTEREST_ACCEPTED',
      title: 'Connection Accepted!',
      message: `${user.fullName} accepted your request for ${ride.destination}. You can now message them.`,
      relatedEntityId: conv.id,
      isRead: false,
      createdAt: nowIso,
    });

    saveDemoState(state);
    return conv.id;
  },

  declineInterest(interestId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const interest = state.interests.find((i) => i.id === interestId);
    if (!interest) throw new Error('Interest request not found');
    const ride = state.rides.find((r) => r.id === interest.rideId);
    if (!ride || ride.creatorId !== user.id) throw new Error('Only the ride creator can decline requests');
    if (interest.status !== 'PENDING') throw new Error('Only PENDING requests can be declined');

    const nowIso = new Date().toISOString();
    interest.status = 'DECLINED';
    interest.updatedAt = nowIso;

    state.notifications.unshift({
      id: uid('notif'),
      userId: interest.userId,
      notificationType: 'INTEREST_DECLINED',
      title: 'Request Declined',
      message: `Your request for the ride to ${ride.destination} was declined.`,
      relatedEntityId: ride.id,
      isRead: false,
      createdAt: nowIso,
    });

    saveDemoState(state);
    return interest;
  },

  withdrawInterest(interestId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const interest = state.interests.find((i) => i.id === interestId);
    if (!interest) throw new Error('Interest request not found');

    // STRICT OWNERSHIP CHECK (Section 12)
    if (interest.userId !== user.id) {
      throw new Error('Forbidden: only the member who submitted this interest may withdraw it');
    }
    if (interest.status !== 'PENDING' && interest.status !== 'ACCEPTED') {
      throw new Error(`Interest cannot be withdrawn from status ${interest.status}`);
    }

    const ride = state.rides.find((r) => r.id === interest.rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.status === 'COMPLETED' || ride.status === 'CANCELLED') {
      throw new Error(`Cannot withdraw from a ${ride.status.toLowerCase()} ride`);
    }

    const wasAccepted = interest.status === 'ACCEPTED';
    const nowIso = new Date().toISOString();
    interest.status = 'WITHDRAWN';
    interest.updatedAt = nowIso;

    if (wasAccepted) {
      const conn = state.connections.find((c) => c.rideId === ride.id && c.memberId === user.id);
      if (conn) conn.status = 'CANCELLED';

      // Lock conversation involving this withdrawn member
      for (const conv of state.conversations) {
        if (
          conv.rideId === ride.id &&
          state.conversationMembers.some((m) => m.conversationId === conv.id && m.userId === user.id)
        ) {
          conv.status = 'LOCKED';
          conv.lockedAt = nowIso;
        }
      }

      if (ride.status === 'FULL' && new Date(ride.confirmationDeadline).getTime() > Date.now()) {
        ride.status = 'ACTIVE';
      }
    }

    state.notifications.unshift({
      id: uid('notif'),
      userId: ride.creatorId,
      notificationType: 'INTEREST_WITHDRAWN',
      title: 'Member Withdrew Interest',
      message: `${user.fullName} withdrew their interest from your ride to ${ride.destination}.`,
      relatedEntityId: ride.id,
      isRead: false,
      createdAt: nowIso,
    });

    saveDemoState(state);
    return interest;
  },

  completeRide(rideId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.creatorId !== user.id) throw new Error('Only the ride creator can complete this journey');
    if (ride.status === 'CANCELLED' || ride.status === 'COMPLETED') {
      throw new Error(`Ride is already ${ride.status}`);
    }

    const nowIso = new Date().toISOString();
    ride.status = 'COMPLETED';
    ride.completedAt = nowIso;
    ride.updatedAt = nowIso;

    for (const c of state.connections) {
      if (c.rideId === rideId && c.status === 'ACTIVE') {
        c.status = 'COMPLETED';
        state.notifications.unshift({
          id: uid('notif'),
          userId: c.memberId,
          notificationType: 'JOURNEY_COMPLETED',
          title: 'Journey Completed',
          message: `Your journey to ${ride.destination} is completed. Conversation is locked and feedback is open.`,
          relatedEntityId: rideId,
          isRead: false,
          createdAt: nowIso,
        });
      }
    }

    for (const conv of state.conversations) {
      if (conv.rideId === rideId && conv.status === 'OPEN') {
        conv.status = 'LOCKED';
        conv.lockedAt = nowIso;
      }
    }

    saveDemoState(state);
    return this.enrichRide(state, ride, user.id);
  },

  cancelRide(rideId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) throw new Error('Ride not found');
    if (ride.creatorId !== user.id && !user.isAdmin) {
      throw new Error('Only the ride creator or an administrator can cancel this ride');
    }
    if (ride.status === 'CANCELLED' || ride.status === 'COMPLETED') {
      throw new Error(`Ride is already ${ride.status}`);
    }

    const nowIso = new Date().toISOString();
    ride.status = 'CANCELLED';
    ride.updatedAt = nowIso;

    for (const c of state.connections) {
      if (c.rideId === rideId && c.status === 'ACTIVE') c.status = 'CANCELLED';
    }
    for (const conv of state.conversations) {
      if (conv.rideId === rideId && conv.status === 'OPEN') {
        conv.status = 'LOCKED';
        conv.lockedAt = nowIso;
      }
    }

    const interestedUserIds = new Set(
      state.interests
        .filter((i) => i.rideId === rideId && (i.status === 'PENDING' || i.status === 'ACCEPTED'))
        .map((i) => i.userId)
    );
    for (const targetId of interestedUserIds) {
      state.notifications.unshift({
        id: uid('notif'),
        userId: targetId,
        notificationType: 'RIDE_CANCELLED',
        title: 'Ride Cancelled',
        message: `The ride to ${ride.destination} has been cancelled.`,
        relatedEntityId: rideId,
        isRead: false,
        createdAt: nowIso,
      });
    }

    saveDemoState(state);
    return this.enrichRide(state, ride, user.id);
  },

  listRideInterests(rideId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const ride = state.rides.find((r) => r.id === rideId);
    if (!ride) return [];
    if (ride.creatorId !== user.id && !user.isAdmin) {
      return state.interests
        .filter((i) => i.rideId === rideId && i.userId === user.id)
        .map((i) => ({ ...i, member: toPublicMember(user) }));
    }
    return state.interests
      .filter((i) => i.rideId === rideId)
      .map((i) => {
        const m = state.profiles.find((p) => p.id === i.userId);
        return { ...i, member: m ? toPublicMember(m) : undefined };
      });
  },

  listMyInterests() {
    const state = loadDemoState();
    const user = requireAuth(state);
    return state.interests
      .filter((i) => i.userId === user.id)
      .map((i) => {
        const ride = state.rides.find((r) => r.id === i.rideId);
        return {
          ...i,
          ride: ride ? this.enrichRide(state, ride, user.id) : undefined,
        };
      });
  },

  listMyConnections() {
    const state = loadDemoState();
    const user = requireAuth(state);
    return state.connections
      .filter((c) => c.creatorId === user.id || c.memberId === user.id)
      .map((c) => {
        const ride = state.rides.find((r) => r.id === c.rideId);
        const creator = state.profiles.find((p) => p.id === c.creatorId);
        const member = state.profiles.find((p) => p.id === c.memberId);
        const other = c.creatorId === user.id ? member : creator;
        const conv = state.conversations.find(
          (cv) =>
            cv.rideId === c.rideId &&
            state.conversationMembers.some((m) => m.conversationId === cv.id && m.userId === c.creatorId) &&
            state.conversationMembers.some((m) => m.conversationId === cv.id && m.userId === c.memberId)
        );
        return {
          ...c,
          ride: ride ? this.enrichRide(state, ride, user.id) : undefined,
          creator: creator ? toPublicMember(creator) : undefined,
          member: member ? toPublicMember(member) : undefined,
          conversationId: conv?.id,
          otherPhoneIfConsented: other?.sharePhoneWithConnections ? other.phoneNumber : null,
        };
      });
  },

  listConversations() {
    const state = loadDemoState();
    const user = requireAuth(state);
    const myConvIds = new Set(
      state.conversationMembers.filter((m) => m.userId === user.id).map((m) => m.conversationId)
    );

    return state.conversations
      .filter((c) => myConvIds.has(c.id))
      .map((c) => {
        const members = state.conversationMembers.filter((m) => m.conversationId === c.id);
        const otherId = members.find((m) => m.userId !== user.id)?.userId;
        const other = state.profiles.find((p) => p.id === otherId);
        const ride = state.rides.find((r) => r.id === c.rideId);
        const convMsgs = state.messages
          .filter((m) => m.conversationId === c.id)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const unreadCount = convMsgs.filter((m) => m.senderId !== user.id && !m.readAt).length;
        return {
          ...c,
          ride: ride ? this.enrichRide(state, ride, user.id) : undefined,
          otherParticipant: other ? toPublicMember(other) : undefined,
          lastMessage: convMsgs[convMsgs.length - 1] ?? null,
          unreadCount,
        };
      });
  },

  getMessages(conversationId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const isMember = state.conversationMembers.some(
      (m) => m.conversationId === conversationId && m.userId === user.id
    );
    if (!isMember) {
      throw new Error('Forbidden: you are not a participant in this private conversation');
    }
    return state.messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },

  sendMessage(conversationId: string, content: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) throw new Error('Conversation not found');
    const isMember = state.conversationMembers.some(
      (m) => m.conversationId === conversationId && m.userId === user.id
    );
    if (!isMember) throw new Error('Forbidden: you are not a participant in this conversation');
    if (conv.status === 'LOCKED') {
      throw new Error('This conversation is locked because the journey has ended.');
    }

    const trimmed = content.trim();
    if (!trimmed) throw new Error('Message cannot be empty');

    const nowIso = new Date().toISOString();
    const msg = {
      id: uid('msg'),
      conversationId,
      senderId: user.id,
      messageContent: trimmed,
      readAt: null,
      createdAt: nowIso,
    };
    state.messages.push(msg);

    const otherId = state.conversationMembers.find(
      (m) => m.conversationId === conversationId && m.userId !== user.id
    )?.userId;
    if (otherId) {
      state.notifications.unshift({
        id: uid('notif'),
        userId: otherId,
        notificationType: 'NEW_MESSAGE',
        title: 'New Private Message',
        message: `${user.fullName}: ${trimmed.slice(0, 70)}`,
        relatedEntityId: conversationId,
        isRead: false,
        createdAt: nowIso,
      });
    }

    saveDemoState(state);
    return msg;
  },

  markConversationRead(conversationId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const nowIso = new Date().toISOString();
    let changed = false;
    for (const m of state.messages) {
      if (m.conversationId === conversationId && m.senderId !== user.id && !m.readAt) {
        m.readAt = nowIso;
        changed = true;
      }
    }
    if (changed) saveDemoState(state);
  },

  listNotifications() {
    const state = loadDemoState();
    const user = requireAuth(state);
    return state.notifications.filter((n) => n.userId === user.id);
  },

  markNotificationRead(notificationId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const n = state.notifications.find((item) => item.id === notificationId && item.userId === user.id);
    if (n) {
      n.isRead = true;
      saveDemoState(state);
    }
  },

  markAllNotificationsRead() {
    const state = loadDemoState();
    const user = requireAuth(state);
    for (const n of state.notifications) {
      if (n.userId === user.id) n.isRead = true;
    }
    saveDemoState(state);
  },

  updateOwnProfile(patch: {
    fullName: string;
    department: string;
    semester?: string;
    designation?: string;
    sharePhoneWithConnections: boolean;
    avatarUrl?: string | null;
  }) {
    const state = loadDemoState();
    const user = requireAuth(state);
    user.fullName = patch.fullName.trim();
    user.department = patch.department.trim();
    if (user.accountType === 'student') user.semester = patch.semester?.trim() || user.semester;
    if (user.accountType === 'faculty') user.designation = patch.designation?.trim() || user.designation;
    user.sharePhoneWithConnections = patch.sharePhoneWithConnections;
    if (patch.avatarUrl !== undefined) user.avatarUrl = patch.avatarUrl;
    user.updatedAt = new Date().toISOString();
    saveDemoState(state);
    return user;
  },

  submitReview(input: { rideId: string; reviewedUserId: string; rating: number; reviewContent?: string }) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const ride = state.rides.find((r) => r.id === input.rideId);
    if (!ride || ride.status !== 'COMPLETED') {
      throw new Error('Reviews are only available after a ride is marked completed');
    }
    const connected = state.connections.some(
      (c) =>
        c.rideId === input.rideId &&
        c.status === 'COMPLETED' &&
        ((c.creatorId === user.id && c.memberId === input.reviewedUserId) ||
          (c.memberId === user.id && c.creatorId === input.reviewedUserId))
    );
    if (!connected) {
      throw new Error('Only actual participants of this completed journey can submit a review');
    }
    const duplicate = state.reviews.some(
      (r) => r.rideId === input.rideId && r.reviewerId === user.id && r.reviewedUserId === input.reviewedUserId
    );
    if (duplicate) {
      throw new Error('You have already submitted feedback for this participant on this ride');
    }
    const rev = {
      id: uid('rev'),
      rideId: input.rideId,
      reviewerId: user.id,
      reviewedUserId: input.reviewedUserId,
      rating: input.rating,
      reviewContent: input.reviewContent?.trim() || null,
      createdAt: new Date().toISOString(),
    };
    state.reviews.unshift(rev);
    saveDemoState(state);
    return rev;
  },

  listReviewsForUser(userId: string) {
    const state = loadDemoState();
    return state.reviews
      .filter((r) => r.reviewedUserId === userId)
      .map((r) => {
        const reviewer = state.profiles.find((p) => p.id === r.reviewerId);
        return { ...r, reviewer: reviewer ? toPublicMember(reviewer) : undefined };
      });
  },

  submitReport(input: {
    reportedUserId?: string;
    rideId?: string;
    messageId?: string;
    category: string;
    description: string;
  }) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const report = {
      id: uid('rep'),
      reporterId: user.id,
      reportedUserId: input.reportedUserId ?? null,
      rideId: input.rideId ?? null,
      messageId: input.messageId ?? null,
      category: input.category,
      description: input.description.trim(),
      status: 'OPEN' as ReportStatus,
      moderatorNotes: null,
      reviewedBy: null,
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    };
    state.reports.unshift(report);
    saveDemoState(state);
    return report;
  },

  blockUser(targetUserId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    if (targetUserId === user.id) throw new Error('You cannot block yourself');
    if (!state.blockedUsers.some((b) => b.blockerId === user.id && b.blockedUserId === targetUserId)) {
      state.blockedUsers.push({
        id: uid('blk'),
        blockerId: user.id,
        blockedUserId: targetUserId,
        createdAt: new Date().toISOString(),
      });
      saveDemoState(state);
    }
  },

  unblockUser(targetUserId: string) {
    const state = loadDemoState();
    const user = requireAuth(state);
    state.blockedUsers = state.blockedUsers.filter(
      (b) => !(b.blockerId === user.id && b.blockedUserId === targetUserId)
    );
    saveDemoState(state);
  },

  listBlockedUsers() {
    const state = loadDemoState();
    const user = requireAuth(state);
    return state.blockedUsers
      .filter((b) => b.blockerId === user.id)
      .map((b) => {
        const p = state.profiles.find((prof) => prof.id === b.blockedUserId);
        return { ...b, blockedProfile: p ? toPublicMember(p) : undefined };
      });
  },

  submitFeedback(input: { category: FeedbackCategory; subject: string; message: string }) {
    const state = loadDemoState();
    const user = requireAuth(state);
    const fb = {
      id: uid('fb'),
      userId: user.id,
      category: input.category,
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: 'NEW' as const,
      createdAt: new Date().toISOString(),
      authorName: user.fullName,
    };
    state.feedbacks.unshift(fb);
    saveDemoState(state);
    return fb;
  },

  // ================= ADMIN OPERATIONS =================
  adminGetAllData() {
    const state = loadDemoState();
    const admin = requireAuth(state);
    requireAdmin(admin);
    expireOverdueRidesInDemo(state);

    const verificationDocs = state.verificationDocs.map((d) => ({
      ...d,
      memberProfile: state.profiles.find((p) => p.id === d.userId),
    }));

    const reports = state.reports.map((r) => {
      const reporter = state.profiles.find((p) => p.id === r.reporterId);
      const reported = state.profiles.find((p) => p.id === r.reportedUserId);
      return {
        ...r,
        reporter: reporter ? toPublicMember(reporter) : undefined,
        reportedUser: reported ? toPublicMember(reported) : undefined,
      };
    });

    const reviews = state.reviews.map((r) => {
      const reviewer = state.profiles.find((p) => p.id === r.reviewerId);
      const reviewed = state.profiles.find((p) => p.id === r.reviewedUserId);
      return {
        ...r,
        reviewer: reviewer ? toPublicMember(reviewer) : undefined,
        reviewedUser: reviewed ? toPublicMember(reviewed) : undefined,
      };
    });

    return {
      profiles: state.profiles,
      verificationDocs,
      rides: state.rides.map((r) => this.enrichRide(state, r, admin.id)),
      reports,
      reviews,
      feedbacks: state.feedbacks,
      auditLogs: state.auditLogs,
      settings: state.settings,
    };
  },

  adminReviewVerification(docId: string, decision: 'VERIFIED' | 'REJECTED', reason?: string) {
    const state = loadDemoState();
    const admin = requireAuth(state);
    requireAdmin(admin);

    if (decision === 'REJECTED' && (!reason || reason.trim().length < 5)) {
      throw new Error('Please provide a rejection reason of at least 5 characters');
    }

    const doc = state.verificationDocs.find((d) => d.id === docId);
    if (!doc) throw new Error('Verification submission not found');

    const nowIso = new Date().toISOString();
    doc.submissionStatus = decision;
    doc.reviewedBy = admin.id;
    doc.reviewedAt = nowIso;
    doc.rejectionReason = decision === 'REJECTED' ? reason!.trim() : null;

    const target = state.profiles.find((p) => p.id === doc.userId);
    if (target) {
      target.verificationStatus = decision;
      target.updatedAt = nowIso;
    }

    state.notifications.unshift({
      id: uid('notif'),
      userId: doc.userId,
      notificationType: decision === 'VERIFIED' ? 'VERIFICATION_APPROVED' : 'VERIFICATION_REJECTED',
      title: decision === 'VERIFIED' ? 'University ID Verified' : 'ID Verification Rejected',
      message:
        decision === 'VERIFIED'
          ? 'Your university ID card has been verified. You can now publish and join rides.'
          : `Your ID submission was rejected: ${doc.rejectionReason}`,
      relatedEntityId: doc.id,
      isRead: false,
      createdAt: nowIso,
    });

    state.auditLogs.unshift({
      id: uid('audit'),
      actorId: admin.id,
      actorName: admin.fullName,
      action: `VERIFICATION_${decision}`,
      entityType: 'verification_documents',
      entityId: doc.id,
      metadata: { target_user_id: doc.userId, reason: doc.rejectionReason },
      createdAt: nowIso,
    });

    saveDemoState(state);
    return doc;
  },

  adminSetAccountStatus(targetUserId: string, status: AccountStatus, notes?: string) {
    const state = loadDemoState();
    const admin = requireAuth(state);
    requireAdmin(admin);
    if (targetUserId === admin.id) throw new Error('Cannot suspend your own active admin account');

    const target = state.profiles.find((p) => p.id === targetUserId);
    if (!target) throw new Error('Member not found');

    const nowIso = new Date().toISOString();
    target.accountStatus = status;
    target.updatedAt = nowIso;

    state.auditLogs.unshift({
      id: uid('audit'),
      actorId: admin.id,
      actorName: admin.fullName,
      action: `ACCOUNT_STATUS_${status}`,
      entityType: 'profiles',
      entityId: targetUserId,
      metadata: { notes: notes ?? '' },
      createdAt: nowIso,
    });

    saveDemoState(state);
  },

  adminUpdateReport(reportId: string, status: ReportStatus, notes: string) {
    const state = loadDemoState();
    const admin = requireAuth(state);
    requireAdmin(admin);
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');

    const nowIso = new Date().toISOString();
    report.status = status;
    report.moderatorNotes = notes;
    report.reviewedBy = admin.id;
    report.resolvedAt = status === 'RESOLVED' || status === 'DISMISSED' ? nowIso : null;

    state.auditLogs.unshift({
      id: uid('audit'),
      actorId: admin.id,
      actorName: admin.fullName,
      action: `REPORT_${status}`,
      entityType: 'reports',
      entityId: reportId,
      metadata: { notes },
      createdAt: nowIso,
    });

    saveDemoState(state);
  },

  adminUpdateSettings(settings: PlatformSettings) {
    const state = loadDemoState();
    const admin = requireAuth(state);
    requireAdmin(admin);
    state.settings = settings;
    state.auditLogs.unshift({
      id: uid('audit'),
      actorId: admin.id,
      actorName: admin.fullName,
      action: 'UPDATE_PLATFORM_SETTINGS',
      entityType: 'platform_settings',
      entityId: 'allowed_university_domains',
      metadata: { domains: settings.allowedDomains },
      createdAt: new Date().toISOString(),
    });
    saveDemoState(state);
  },
};
