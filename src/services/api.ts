import { supabase, hasSupabaseConfig } from '@/lib/supabase';
import { demoEngine, exitDemoSession, isRuntimeDemoActive, toPublicMember } from '@/lib/demo/engine';
import type {
  AccountStatus,
  AccountType,
  AdminMetrics,
  AppNotification,
  AuditLog,
  BlockedUser,
  ChatMessage,
  Connection,
  Conversation,
  DashboardStats,
  FeedbackCategory,
  PlatformFeedback,
  PlatformSettings,
  PublicMemberProfile,
  ReportStatus,
  Review,
  RideInterest,
  RideRequest,
  TransportPreference,
  UserProfile,
  UserReport,
  VerificationDocument,
} from '@/types/domain';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });
}

function mapSupabaseProfile(row: Record<string, unknown>, adminRow?: { role?: string } | null): UserProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    universityEmail: String(row.university_email ?? ''),
    universityIdNumber: String(row.university_id_number ?? ''),
    phoneNumber: String(row.phone_number ?? ''),
    avatarUrl: (row.avatar_url as string | null) ?? null,
    accountType: row.account_type as AccountType,
    department: String(row.department ?? ''),
    semester: (row.semester as string | null) ?? null,
    designation: (row.designation as string | null) ?? null,
    verificationStatus: row.verification_status as UserProfile['verificationStatus'],
    accountStatus: (row.account_status as AccountStatus) ?? 'ACTIVE',
    sharePhoneWithConnections: Boolean(row.share_phone_with_connections),
    emailDomainVerified: Boolean(row.email_domain_verified),
    isDemo: Boolean(row.is_demo),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
    isAdmin: Boolean(adminRow),
    adminRole: adminRow?.role as UserProfile['adminRole'],
  };
}

function mapPublicProfile(row: Record<string, unknown>): PublicMemberProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    avatarUrl: (row.avatar_url as string | null) ?? null,
    accountType: row.account_type as AccountType,
    department: String(row.department ?? ''),
    semester: (row.semester as string | null) ?? null,
    designation: (row.designation as string | null) ?? null,
    verificationStatus: row.verification_status as PublicMemberProfile['verificationStatus'],
    accountStatus: (row.account_status as AccountStatus) ?? 'ACTIVE',
    isDemo: Boolean(row.is_demo),
    createdAt: String(row.created_at),
  };
}

async function ensureActiveSession(
  session: { access_token: string; refresh_token: string } | null
): Promise<void> {
  if (!supabase) return;
  if (!session?.access_token || !session?.refresh_token) {
    await supabase.auth.signOut();
    throw new Error('Authentication session unavailable after sign-in. Please try again.');
  }

  const { data: currentSession } = await supabase.auth.getSession();
  if (currentSession.session?.access_token !== session.access_token) {
    const { error: setErr } = await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });
    if (setErr) {
      await supabase.auth.signOut();
      throw new Error(`Failed to persist authentication session: ${setErr.message}`);
    }
  }
}

async function fetchProfileByUserId(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;

  const { data: profileRow, error: profErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (profErr) {
    throw new Error(`Failed to load member profile: ${profErr.message}`);
  }
  if (!profileRow) return null;

  const { data: adminRow, error: adminErr } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (adminErr) {
    throw new Error(`Failed to verify member role: ${adminErr.message}`);
  }

  return mapSupabaseProfile(profileRow, adminRow);
}

async function uploadUserAvatar(userId: string, file: File): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
  if (uploadErr) return null;
  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

export const wheegoApi = {
  isDemoMode(): boolean {
    return !hasSupabaseConfig || isRuntimeDemoActive();
  },

  async getSessionUser(): Promise<UserProfile | null> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.getCurrentUser();

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;

    const { data: authData, error } = await supabase.auth.getUser();
    if (error || !authData.user) return null;

    return fetchProfileByUserId(authData.user.id);
  },

  async login(email: string, password: string): Promise<UserProfile> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.login(email, password);

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) throw new Error(error?.message ?? 'Login failed');

    await ensureActiveSession(data.session);

    let profile: UserProfile | null;
    try {
      profile = await fetchProfileByUserId(data.user.id);
    } catch (err) {
      await supabase.auth.signOut();
      throw err;
    }

    if (!profile) {
      await supabase.auth.signOut();
      throw new Error('Member profile not found');
    }
    if (profile.accountStatus === 'SUSPENDED') {
      await supabase.auth.signOut();
      throw new Error('Your account has been suspended by an administrator.');
    }
    return profile;
  },

  async register(input: {
    fullName: string;
    universityEmail: string;
    universityIdNumber: string;
    phoneNumber: string;
    password: string;
    department: string;
    accountType: AccountType;
    semester?: string;
    designation?: string;
    avatarFile?: File | null;
  }): Promise<{ user: UserProfile | null; requiresEmailOtp: boolean }> {
    if (isRuntimeDemoActive() || !supabase) {
      const avatarDataUrl = input.avatarFile ? await fileToDataUrl(input.avatarFile) : null;
      const user = demoEngine.register({ ...input, avatarDataUrl });
      return { user, requiresEmailOtp: false };
    }

    const trimmedEmail = input.universityEmail.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          university_id_number: input.universityIdNumber.trim(),
          phone_number: input.phoneNumber.trim(),
          account_type: input.accountType,
          department: input.department.trim(),
          semester: input.accountType === 'student' ? (input.semester?.trim() ?? null) : null,
          designation: input.accountType === 'faculty' ? (input.designation?.trim() ?? null) : null,
        },
      },
    });
    if (error || !data.user) throw new Error(error?.message ?? 'Registration failed');

    const requiresEmailOtp = !data.session;
    let profile: UserProfile | null = null;

    if (!requiresEmailOtp && data.session) {
      await ensureActiveSession(data.session);
      if (input.avatarFile) {
        const avatarUrl = await uploadUserAvatar(data.user.id, input.avatarFile);
        if (avatarUrl) {
          await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', data.user.id);
        }
      }
      profile = await fetchProfileByUserId(data.user.id);
    }

    return { user: profile, requiresEmailOtp };
  },

  async verifyEmailOtp(
    email: string,
    token: string,
    avatarFile?: File | null
  ): Promise<UserProfile | null> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.getCurrentUser();
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: token.trim(),
      type: 'signup',
    });
    if (error) throw new Error(error.message);

    if (data.session && data.user) {
      await ensureActiveSession(data.session);
      if (avatarFile) {
        const avatarUrl = await uploadUserAvatar(data.user.id, avatarFile);
        if (avatarUrl) {
          await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', data.user.id);
        }
      }
      return fetchProfileByUserId(data.user.id);
    }
    return this.getSessionUser();
  },

  async resendSignupOtp(email: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) return;
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    if (error) throw new Error(error.message);
  },

  async sendPasswordReset(email: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      // Demo mode intentionally explains password reset requires live Supabase Auth email provider
      throw new Error('Password reset emails require a live Supabase Auth connection. In Demo Mode, use the quick demo switcher or preset credentials.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(error.message);
  },

  async updatePassword(newPassword: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      throw new Error('Password changes require a live Supabase Auth connection.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },

  async logout(): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      exitDemoSession();
      return;
    }
    await supabase.auth.signOut();
  },

  async submitVerificationId(file: File): Promise<VerificationDocument> {
    if (isRuntimeDemoActive() || !supabase) {
      const dataUrl = await fileToDataUrl(file);
      return demoEngine.submitVerificationDocument(dataUrl, file.name);
    }

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${authData.user.id}/${Date.now()}-${safeName}`;
    const { error: uploadErr } = await supabase.storage.from('verification-documents').upload(path, file);
    if (uploadErr) throw new Error(uploadErr.message);

    const { data, error } = await supabase
      .from('verification_documents')
      .insert({
        user_id: authData.user.id,
        private_file_path: path,
        submission_status: 'PENDING',
      })
      .select('*')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Failed to record verification submission');
    return {
      id: data.id,
      userId: data.user_id,
      privateFilePath: data.private_file_path,
      submissionStatus: data.submission_status,
      reviewedBy: data.reviewed_by,
      reviewedAt: data.reviewed_at,
      rejectionReason: data.rejection_reason,
      createdAt: data.created_at,
    };
  },

  async getMyVerificationDocs(): Promise<VerificationDocument[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.getMyVerificationDocs();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return [];

    const { data, error } = await supabase
      .from('verification_documents')
      .select('*')
      .eq('user_id', authData.user.id)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    const docs: VerificationDocument[] = [];
    for (const row of data) {
      const { data: signed } = await supabase.storage
        .from('verification-documents')
        .createSignedUrl(row.private_file_path, 300);
      docs.push({
        id: row.id,
        userId: row.user_id,
        privateFilePath: row.private_file_path,
        submissionStatus: row.submission_status,
        reviewedBy: row.reviewed_by,
        reviewedAt: row.reviewed_at,
        rejectionReason: row.rejection_reason,
        createdAt: row.created_at,
        signedPreviewUrl: signed?.signedUrl,
      });
    }
    return docs;
  },

  async listRides(): Promise<RideRequest[]> {
    if (isRuntimeDemoActive() || !supabase) {
      const current = demoEngine.getCurrentUser();
      return demoEngine.listRides(current?.id ?? null);
    }

    // Trigger server-side expiry sweep safely before listing
    await supabase.rpc('expire_overdue_rides');

    const { data: authData } = await supabase.auth.getUser();
    const uid = authData.user?.id ?? null;

    const { data: ridesData, error } = await supabase
      .from('ride_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !ridesData) throw new Error(error?.message ?? 'Failed to fetch rides');

    const creatorIds = Array.from(new Set(ridesData.map((r) => r.creator_id)));
    const { data: creators } = creatorIds.length
      ? await supabase.from('public_member_profiles').select('*').in('id', creatorIds)
      : { data: [] };

    const creatorMap = new Map<string, PublicMemberProfile>();
    for (const c of creators ?? []) creatorMap.set(c.id, mapPublicProfile(c));

    const rideIds = ridesData.map((r) => r.id);
    const { data: conns } = rideIds.length
      ? await supabase.from('connections').select('ride_id, status').in('ride_id', rideIds)
      : { data: [] };

    const { data: myInterests } =
      uid && rideIds.length
        ? await supabase.from('ride_interests').select('*').eq('user_id', uid).in('ride_id', rideIds)
        : { data: [] };

    return ridesData.map((r) => {
      const acceptedCount = (conns ?? []).filter(
        (c) => c.ride_id === r.id && (r.status === 'COMPLETED' ? c.status === 'COMPLETED' : c.status === 'ACTIVE')
      ).length;
      const myInt = (myInterests ?? []).find((i) => i.ride_id === r.id);
      return {
        id: r.id,
        creatorId: r.creator_id,
        startingLocation: r.starting_location,
        destination: r.destination,
        departureAt: r.departure_at,
        maxGroupSize: r.max_group_size,
        confirmationDeadline: r.confirmation_deadline,
        transportPreference: r.transport_preference,
        additionalMessage: r.additional_message,
        status: r.status,
        completedAt: r.completed_at,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        creator: creatorMap.get(r.creator_id),
        acceptedCount,
        myInterest: myInt
          ? {
              id: myInt.id,
              rideId: myInt.ride_id,
              userId: myInt.user_id,
              status: myInt.status,
              createdAt: myInt.created_at,
              updatedAt: myInt.updated_at,
            }
          : null,
      };
    });
  },

  async getRideById(rideId: string): Promise<RideRequest | null> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.getRideById(rideId);
    const all = await this.listRides();
    return all.find((r) => r.id === rideId) ?? null;
  },

  async createRide(input: {
    startingLocation: string;
    destination: string;
    departureAt: string;
    maxGroupSize: number;
    deadlineMinutes: number;
    transportPreference: TransportPreference;
    additionalMessage?: string;
  }): Promise<RideRequest> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.createRide(input);

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');

    const deadlineIso = new Date(Date.now() + input.deadlineMinutes * 60_000).toISOString();
    const { data, error } = await supabase
      .from('ride_requests')
      .insert({
        creator_id: authData.user.id,
        starting_location: input.startingLocation.trim(),
        destination: input.destination.trim(),
        departure_at: input.departureAt,
        max_group_size: input.maxGroupSize,
        confirmation_deadline: deadlineIso,
        transport_preference: input.transportPreference,
        additional_message: input.additionalMessage?.trim() || null,
        status: 'ACTIVE',
      })
      .select('*')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Could not create ride');
    const created = await this.getRideById(data.id);
    if (!created) throw new Error('Created ride could not be loaded');
    return created;
  },

  async updateRide(
    rideId: string,
    patch: Partial<Pick<RideRequest, 'startingLocation' | 'destination' | 'departureAt' | 'transportPreference' | 'additionalMessage'>>
  ): Promise<RideRequest> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.updateRide(rideId, patch);

    const dbPatch: Record<string, unknown> = {};
    if (patch.startingLocation !== undefined) dbPatch.starting_location = patch.startingLocation;
    if (patch.destination !== undefined) dbPatch.destination = patch.destination;
    if (patch.departureAt !== undefined) dbPatch.departure_at = patch.departureAt;
    if (patch.transportPreference !== undefined) dbPatch.transport_preference = patch.transportPreference;
    if (patch.additionalMessage !== undefined) dbPatch.additional_message = patch.additionalMessage;

    const { error } = await supabase.from('ride_requests').update(dbPatch).eq('id', rideId);
    if (error) throw new Error(error.message);
    const updated = await this.getRideById(rideId);
    if (!updated) throw new Error('Ride not found');
    return updated;
  },

  async expressInterest(rideId: string): Promise<RideInterest> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.expressInterest(rideId);
    const { data, error } = await supabase.rpc('create_ride_interest', { p_ride_id: rideId });
    if (error || !data) throw new Error(error?.message ?? 'Failed to send interest request');
    return {
      id: data.id,
      rideId: data.ride_id,
      userId: data.user_id,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async acceptInterest(interestId: string): Promise<string> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.acceptInterest(interestId);
    const { data, error } = await supabase.rpc('accept_ride_interest', { p_interest_id: interestId });
    if (error || !data) throw new Error(error?.message ?? 'Failed to accept request');
    return String(data);
  },

  async declineInterest(interestId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.declineInterest(interestId);
      return;
    }
    const { error } = await supabase.rpc('decline_ride_interest', { p_interest_id: interestId });
    if (error) throw new Error(error.message);
  },

  async withdrawInterest(interestId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.withdrawInterest(interestId);
      return;
    }
    const { error } = await supabase.rpc('withdraw_ride_interest', { p_interest_id: interestId });
    if (error) throw new Error(error.message);
  },

  async completeRide(rideId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.completeRide(rideId);
      return;
    }
    const { error } = await supabase.rpc('complete_ride', { p_ride_id: rideId });
    if (error) throw new Error(error.message);
  },

  async cancelRide(rideId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.cancelRide(rideId);
      return;
    }
    const { error } = await supabase.rpc('cancel_ride', { p_ride_id: rideId });
    if (error) throw new Error(error.message);
  },

  async listRideInterests(rideId: string): Promise<RideInterest[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listRideInterests(rideId);
    const { data, error } = await supabase
      .from('ride_interests')
      .select('*')
      .eq('ride_id', rideId)
      .order('created_at', { ascending: false });
    if (error || !data) return [];

    const userIds = Array.from(new Set(data.map((i) => i.user_id)));
    const { data: members } = userIds.length
      ? await supabase.from('public_member_profiles').select('*').in('id', userIds)
      : { data: [] };
    const map = new Map<string, PublicMemberProfile>();
    for (const m of members ?? []) map.set(m.id, mapPublicProfile(m));

    return data.map((i) => ({
      id: i.id,
      rideId: i.ride_id,
      userId: i.user_id,
      status: i.status,
      createdAt: i.created_at,
      updatedAt: i.updated_at,
      member: map.get(i.user_id),
    }));
  },

  async listMyInterests(): Promise<RideInterest[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listMyInterests();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return [];
    const { data, error } = await supabase
      .from('ride_interests')
      .select('*')
      .eq('user_id', authData.user.id)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    const rides = await this.listRides();
    const rideMap = new Map(rides.map((r) => [r.id, r]));
    return data.map((i) => ({
      id: i.id,
      rideId: i.ride_id,
      userId: i.user_id,
      status: i.status,
      createdAt: i.created_at,
      updatedAt: i.updated_at,
      ride: rideMap.get(i.ride_id),
    }));
  },

  async listMyConnections(): Promise<Connection[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listMyConnections();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return [];
    const { data, error } = await supabase
      .from('connections')
      .select('*')
      .or(`creator_id.eq.${authData.user.id},member_id.eq.${authData.user.id}`)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    const rides = await this.listRides();
    const rideMap = new Map(rides.map((r) => [r.id, r]));
    const convs = await this.listConversations();

    const memberIds = Array.from(new Set(data.flatMap((c) => [c.creator_id, c.member_id])));
    const { data: members } = memberIds.length
      ? await supabase.from('public_member_profiles').select('*').in('id', memberIds)
      : { data: [] };
    const memberMap = new Map((members ?? []).map((m) => [m.id, mapPublicProfile(m)]));

    return data.map((c) => {
      const otherId = c.creator_id === authData.user!.id ? c.member_id : c.creator_id;
      const conv = convs.find((cv) => cv.rideId === c.ride_id && cv.otherParticipant?.id === otherId);
      return {
        id: c.id,
        rideId: c.ride_id,
        creatorId: c.creator_id,
        memberId: c.member_id,
        status: c.status,
        createdAt: c.created_at,
        ride: rideMap.get(c.ride_id),
        creator: memberMap.get(c.creator_id),
        member: memberMap.get(c.member_id),
        conversationId: conv?.id,
      };
    });
  },

  async listConversations(): Promise<Conversation[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listConversations();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return [];

    const { data: memberships } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', authData.user.id);
    const convIds = (memberships ?? []).map((m) => m.conversation_id);
    if (convIds.length === 0) return [];

    const { data: convs } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('created_at', { ascending: false });
    if (!convs) return [];

    const { data: allMembers } = await supabase
      .from('conversation_members')
      .select('*')
      .in('conversation_id', convIds);

    const otherIds = Array.from(
      new Set((allMembers ?? []).filter((m) => m.user_id !== authData.user!.id).map((m) => m.user_id))
    );
    const { data: profiles } = otherIds.length
      ? await supabase.from('public_member_profiles').select('*').in('id', otherIds)
      : { data: [] };
    const profMap = new Map((profiles ?? []).map((p) => [p.id, mapPublicProfile(p)]));

    const rides = await this.listRides();
    const rideMap = new Map(rides.map((r) => [r.id, r]));

    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .in('conversation_id', convIds)
      .order('created_at', { ascending: false });

    return convs.map((c) => {
      const otherId = (allMembers ?? []).find(
        (m) => m.conversation_id === c.id && m.user_id !== authData.user!.id
      )?.user_id;
      const convMsgs = (msgs ?? []).filter((m) => m.conversation_id === c.id);
      const latest = convMsgs[0];
      const unreadCount = convMsgs.filter((m) => m.sender_id !== authData.user!.id && !m.read_at).length;
      return {
        id: c.id,
        rideId: c.ride_id,
        status: c.status,
        lockedAt: c.locked_at,
        createdAt: c.created_at,
        ride: rideMap.get(c.ride_id),
        otherParticipant: otherId ? profMap.get(otherId) : undefined,
        lastMessage: latest
          ? {
              id: latest.id,
              conversationId: latest.conversation_id,
              senderId: latest.sender_id,
              messageContent: latest.message_content,
              readAt: latest.read_at,
              createdAt: latest.created_at,
            }
          : null,
        unreadCount,
      };
    });
  },

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.getMessages(conversationId);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((m) => ({
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      messageContent: m.message_content,
      readAt: m.read_at,
      createdAt: m.created_at,
    }));
  },

  async sendMessage(conversationId: string, content: string): Promise<ChatMessage> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.sendMessage(conversationId, content);
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: authData.user.id,
        message_content: content.trim(),
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message ?? 'Could not send message');
    return {
      id: data.id,
      conversationId: data.conversation_id,
      senderId: data.sender_id,
      messageContent: data.message_content,
      readAt: data.read_at,
      createdAt: data.created_at,
    };
  },

  async markConversationRead(conversationId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.markConversationRead(conversationId);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return;
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .neq('sender_id', authData.user.id)
      .is('read_at', null);
  },

  async listNotifications(): Promise<AppNotification[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listNotifications();
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return data.map((n) => ({
      id: n.id,
      userId: n.user_id,
      notificationType: n.notification_type,
      title: n.title,
      message: n.message,
      relatedEntityId: n.related_entity_id,
      isRead: n.is_read,
      createdAt: n.created_at,
    }));
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.markNotificationRead(id);
      return;
    }
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  },

  async markAllNotificationsRead(): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.markAllNotificationsRead();
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', authData.user.id);
  },

  async updateOwnProfile(patch: {
    fullName: string;
    department: string;
    semester?: string;
    designation?: string;
    sharePhoneWithConnections: boolean;
    avatarFile?: File | null;
  }): Promise<UserProfile> {
    if (isRuntimeDemoActive() || !supabase) {
      const avatarUrl = patch.avatarFile ? await fileToDataUrl(patch.avatarFile) : undefined;
      return demoEngine.updateOwnProfile({ ...patch, avatarUrl });
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');

    let avatarUrl: string | undefined;
    if (patch.avatarFile) {
      const ext = patch.avatarFile.name.split('.').pop() ?? 'jpg';
      const path = `${authData.user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, patch.avatarFile, { upsert: true });
      if (!upErr) avatarUrl = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    }

    const dbUpdate: Record<string, unknown> = {
      full_name: patch.fullName.trim(),
      department: patch.department.trim(),
      semester: patch.semester?.trim() ?? null,
      designation: patch.designation?.trim() ?? null,
      share_phone_with_connections: patch.sharePhoneWithConnections,
    };
    if (avatarUrl !== undefined) dbUpdate.avatar_url = avatarUrl;

    const { error } = await supabase.from('profiles').update(dbUpdate).eq('id', authData.user.id);
    if (error) throw new Error(error.message);
    const updated = await this.getSessionUser();
    if (!updated) throw new Error('Profile could not be reloaded');
    return updated;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const user = await this.getSessionUser();
    if (!user) return { activeRidesCount: 0, pendingInterestsCount: 0, acceptedConnectionsCount: 0, upcomingJourneysCount: 0 };

    const [rides, myInterests, connections] = await Promise.all([
      this.listRides(),
      this.listMyInterests(),
      this.listMyConnections(),
    ]);

    const myActiveRides = rides.filter((r) => r.creatorId === user.id && (r.status === 'ACTIVE' || r.status === 'FULL'));
    const pendingInterestsCount = myInterests.filter((i) => i.status === 'PENDING').length;
    const activeConnections = connections.filter((c) => c.status === 'ACTIVE');
    const nowMs = Date.now();
    const upcomingFromConnections = activeConnections.filter(
      (c) => c.ride && new Date(c.ride.departureAt).getTime() > nowMs
    ).length;

    return {
      activeRidesCount: myActiveRides.length,
      pendingInterestsCount,
      acceptedConnectionsCount: activeConnections.length,
      upcomingJourneysCount: myActiveRides.length + upcomingFromConnections,
    };
  },

  async submitReview(input: { rideId: string; reviewedUserId: string; rating: number; reviewContent?: string }): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.submitReview(input);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    const { error } = await supabase.from('reviews').insert({
      ride_id: input.rideId,
      reviewer_id: authData.user.id,
      reviewed_user_id: input.reviewedUserId,
      rating: input.rating,
      review_content: input.reviewContent?.trim() || null,
    });
    if (error) throw new Error(error.message);
  },

  async listReviewsForUser(userId: string): Promise<Review[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listReviewsForUser(userId);
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .eq('reviewed_user_id', userId)
      .order('created_at', { ascending: false });
    return (data ?? []).map((r) => ({
      id: r.id,
      rideId: r.ride_id,
      reviewerId: r.reviewer_id,
      reviewedUserId: r.reviewed_user_id,
      rating: r.rating,
      reviewContent: r.review_content,
      createdAt: r.created_at,
    }));
  },

  async submitReport(input: {
    reportedUserId?: string;
    rideId?: string;
    messageId?: string;
    category: string;
    description: string;
  }): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.submitReport(input);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    const { error } = await supabase.from('reports').insert({
      reporter_id: authData.user.id,
      reported_user_id: input.reportedUserId ?? null,
      ride_id: input.rideId ?? null,
      message_id: input.messageId ?? null,
      category: input.category,
      description: input.description.trim(),
    });
    if (error) throw new Error(error.message);
  },

  async blockUser(targetUserId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.blockUser(targetUserId);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    const { error } = await supabase.from('blocked_users').insert({
      blocker_id: authData.user.id,
      blocked_user_id: targetUserId,
    });
    if (error) throw new Error(error.message);
  },

  async unblockUser(targetUserId: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.unblockUser(targetUserId);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    await supabase
      .from('blocked_users')
      .delete()
      .eq('blocker_id', authData.user.id)
      .eq('blocked_user_id', targetUserId);
  },

  async listBlockedUsers(): Promise<BlockedUser[]> {
    if (isRuntimeDemoActive() || !supabase) return demoEngine.listBlockedUsers();
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return [];
    const { data } = await supabase.from('blocked_users').select('*').eq('blocker_id', authData.user.id);
    if (!data || data.length === 0) return [];
    const ids = data.map((b) => b.blocked_user_id);
    const { data: profs } = await supabase.from('public_member_profiles').select('*').in('id', ids);
    const map = new Map((profs ?? []).map((p) => [p.id, mapPublicProfile(p)]));
    return data.map((b) => ({
      id: b.id,
      blockerId: b.blocker_id,
      blockedUserId: b.blocked_user_id,
      createdAt: b.created_at,
      blockedProfile: map.get(b.blocked_user_id),
    }));
  },

  async submitFeedback(input: { category: FeedbackCategory; subject: string; message: string }): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.submitFeedback(input);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error('Authentication required');
    const { error } = await supabase.from('platform_feedback').insert({
      user_id: authData.user.id,
      category: input.category,
      subject: input.subject.trim(),
      message: input.message.trim(),
    });
    if (error) throw new Error(error.message);
  },

  async askDriftAssistant(message: string): Promise<{ mode: 'ai' | 'faq-fallback'; reply: string }> {
    if (isRuntimeDemoActive() || !supabase) {
      return { mode: 'faq-fallback', reply: '' };
    }
    const { data, error } = await supabase.functions.invoke('drift-assistant', {
      body: { message },
    });
    if (error || !data) {
      return { mode: 'faq-fallback', reply: '' };
    }
    return {
      mode: data.mode === 'ai' ? 'ai' : 'faq-fallback',
      reply: String(data.reply ?? ''),
    };
  },

  // ================= ADMIN APIs =================
  async adminGetAllData(): Promise<{
    metrics: AdminMetrics;
    profiles: UserProfile[];
    verificationDocs: VerificationDocument[];
    rides: RideRequest[];
    reports: UserReport[];
    reviews: Review[];
    feedbacks: PlatformFeedback[];
    auditLogs: AuditLog[];
    settings: PlatformSettings;
  }> {
    if (isRuntimeDemoActive() || !supabase) {
      const d = demoEngine.adminGetAllData();
      return {
        ...d,
        metrics: {
          totalMembers: d.profiles.length,
          verifiedMembers: d.profiles.filter((p) => p.verificationStatus === 'VERIFIED').length,
          pendingVerifications: d.verificationDocs.filter((v) => v.submissionStatus === 'PENDING').length,
          activeRides: d.rides.filter((r) => r.status === 'ACTIVE' || r.status === 'FULL').length,
          completedRides: d.rides.filter((r) => r.status === 'COMPLETED').length,
          pendingReports: d.reports.filter((r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW').length,
        },
      };
    }

    const [profRes, docRes, rides, repRes, revRes, fbRes, logRes, setRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('verification_documents').select('*').order('created_at', { ascending: false }),
      this.listRides(),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('platform_feedback').select('*').order('created_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('platform_settings').select('value').eq('key', 'allowed_university_domains').maybeSingle(),
    ]);

    const profiles = (profRes.data ?? []).map((p) => mapSupabaseProfile(p));
    const profMap = new Map(profiles.map((p) => [p.id, p]));

    const verificationDocs: VerificationDocument[] = [];
    for (const d of docRes.data ?? []) {
      const { data: signed } = await supabase.storage
        .from('verification-documents')
        .createSignedUrl(d.private_file_path, 300);
      verificationDocs.push({
        id: d.id,
        userId: d.user_id,
        privateFilePath: d.private_file_path,
        submissionStatus: d.submission_status,
        reviewedBy: d.reviewed_by,
        reviewedAt: d.reviewed_at,
        rejectionReason: d.rejection_reason,
        createdAt: d.created_at,
        signedPreviewUrl: signed?.signedUrl,
        memberProfile: profMap.get(d.user_id),
      });
    }

    const reports: UserReport[] = (repRes.data ?? []).map((r) => ({
      id: r.id,
      reporterId: r.reporter_id,
      reportedUserId: r.reported_user_id,
      rideId: r.ride_id,
      messageId: r.message_id,
      category: r.category,
      description: r.description,
      status: r.status,
      moderatorNotes: r.moderator_notes,
      reviewedBy: r.reviewed_by,
      createdAt: r.created_at,
      resolvedAt: r.resolved_at,
      reporter: profMap.get(r.reporter_id) ? toPublicMember(profMap.get(r.reporter_id)!) : undefined,
      reportedUser: r.reported_user_id && profMap.get(r.reported_user_id)
        ? toPublicMember(profMap.get(r.reported_user_id)!)
        : undefined,
    }));

    const reviews: Review[] = (revRes.data ?? []).map((r) => ({
      id: r.id,
      rideId: r.ride_id,
      reviewerId: r.reviewer_id,
      reviewedUserId: r.reviewed_user_id,
      rating: r.rating,
      reviewContent: r.review_content,
      createdAt: r.created_at,
    }));

    const feedbacks: PlatformFeedback[] = (fbRes.data ?? []).map((f) => ({
      id: f.id,
      userId: f.user_id,
      category: f.category,
      subject: f.subject,
      message: f.message,
      status: f.status,
      createdAt: f.created_at,
      authorName: profMap.get(f.user_id)?.fullName,
    }));

    const auditLogs: AuditLog[] = (logRes.data ?? []).map((l) => ({
      id: l.id,
      actorId: l.actor_id,
      actorName: l.actor_id ? profMap.get(l.actor_id)?.fullName : 'System',
      action: l.action,
      entityType: l.entity_type,
      entityId: l.entity_id,
      metadata: (l.metadata as Record<string, unknown>) ?? {},
      createdAt: l.created_at,
    }));

    const rawSettings = (setRes.data?.value as { domains?: string[]; require_manual_id_verification?: boolean } | undefined) ?? {};
    const settings: PlatformSettings = {
      allowedDomains: rawSettings.domains ?? [],
      requireManualIdVerification: rawSettings.require_manual_id_verification ?? true,
    };

    return {
      metrics: {
        totalMembers: profiles.length,
        verifiedMembers: profiles.filter((p) => p.verificationStatus === 'VERIFIED').length,
        pendingVerifications: verificationDocs.filter((v) => v.submissionStatus === 'PENDING').length,
        activeRides: rides.filter((r) => r.status === 'ACTIVE' || r.status === 'FULL').length,
        completedRides: rides.filter((r) => r.status === 'COMPLETED').length,
        pendingReports: reports.filter((r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW').length,
      },
      profiles,
      verificationDocs,
      rides,
      reports,
      reviews,
      feedbacks,
      auditLogs,
      settings,
    };
  },

  async adminReviewVerification(docId: string, decision: 'VERIFIED' | 'REJECTED', reason?: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.adminReviewVerification(docId, decision, reason);
      return;
    }
    const { error } = await supabase.rpc('admin_review_verification', {
      p_doc_id: docId,
      p_decision: decision,
      p_reason: reason ?? null,
    });
    if (error) throw new Error(error.message);
  },

  async adminSetAccountStatus(targetUserId: string, status: AccountStatus, notes?: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.adminSetAccountStatus(targetUserId, status, notes);
      return;
    }
    const { error } = await supabase.rpc('admin_set_account_status', {
      p_target_user_id: targetUserId,
      p_status: status,
      p_notes: notes ?? null,
    });
    if (error) throw new Error(error.message);
  },

  async adminUpdateReport(reportId: string, status: ReportStatus, notes: string): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.adminUpdateReport(reportId, status, notes);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from('reports')
      .update({
        status,
        moderator_notes: notes,
        reviewed_by: authData.user?.id ?? null,
        resolved_at: status === 'RESOLVED' || status === 'DISMISSED' ? new Date().toISOString() : null,
      })
      .eq('id', reportId);
    if (error) throw new Error(error.message);
  },

  async adminUpdateSettings(settings: PlatformSettings): Promise<void> {
    if (isRuntimeDemoActive() || !supabase) {
      demoEngine.adminUpdateSettings(settings);
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from('platform_settings')
      .upsert({
        key: 'allowed_university_domains',
        value: {
          domains: settings.allowedDomains,
          require_manual_id_verification: settings.requireManualIdVerification,
        },
        updated_by: authData.user?.id ?? null,
        updated_at: new Date().toISOString(),
      });
    if (error) throw new Error(error.message);
  },
};
