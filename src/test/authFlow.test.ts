import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => {
  const auth = {
    signUp: vi.fn(),
    verifyOtp: vi.fn(),
    signInWithPassword: vi.fn(),
    getSession: vi.fn(),
    setSession: vi.fn(),
    getUser: vi.fn(),
    signOut: vi.fn(),
  };

  const profilesQuery = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn(),
  };
  profilesQuery.select.mockReturnValue(profilesQuery);
  profilesQuery.update.mockReturnValue(profilesQuery);
  profilesQuery.eq.mockReturnValue(profilesQuery);

  const storageBucket = {
    upload: vi.fn(),
    getPublicUrl: vi.fn(),
  };
  const storage = {
    from: vi.fn(() => storageBucket),
  };

  const adminUsersQuery = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn(),
  };
  adminUsersQuery.select.mockReturnValue(adminUsersQuery);
  adminUsersQuery.eq.mockReturnValue(adminUsersQuery);

  const from = vi.fn((table: string) => {
    if (table === 'profiles') return profilesQuery;
    if (table === 'admin_users') return adminUsersQuery;
    throw new Error(`Unexpected table queried in authFlow test: ${table}`);
  });

  return { auth, profilesQuery, adminUsersQuery, storage, storageBucket, from };
});

vi.mock('@/lib/supabase', () => ({
  hasSupabaseConfig: true,
  supabase: {
    auth: mocks.auth,
    from: mocks.from,
    storage: mocks.storage,
  },
}));

import { wheegoApi } from '@/services/api';

const sampleProfileRow = {
  id: 'd31939d4-70dd-4950-81da-7887309256b4',
  full_name: 'Aarav Sharma',
  university_email: 'aarav@jecrcu.edu.in',
  university_id_number: 'JU24CS001',
  phone_number: '+91 98290 00001',
  avatar_url: null,
  account_type: 'student',
  department: 'CSE',
  semester: '6th Semester',
  designation: null,
  verification_status: 'PENDING',
  account_status: 'ACTIVE',
  share_phone_with_connections: false,
  email_domain_verified: false,
  is_demo: false,
  created_at: '2026-11-28T12:00:00.000Z',
  updated_at: '2026-11-28T12:00:00.000Z',
};

describe('Supabase Login & Profile Retrieval Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.profilesQuery.select.mockReturnValue(mocks.profilesQuery);
    mocks.profilesQuery.update.mockReturnValue(mocks.profilesQuery);
    mocks.profilesQuery.eq.mockReturnValue(mocks.profilesQuery);
    mocks.adminUsersQuery.select.mockReturnValue(mocks.adminUsersQuery);
    mocks.adminUsersQuery.eq.mockReturnValue(mocks.adminUsersQuery);
    mocks.auth.signOut.mockResolvedValue({ error: null });
    mocks.auth.setSession.mockResolvedValue({ data: { session: null, user: null }, error: null });
    mocks.storageBucket.upload.mockResolvedValue({ error: null });
    mocks.storageBucket.getPublicUrl.mockReturnValue({ data: { publicUrl: 'https://cdn.example/avatar.png' } });
  });

  it('loads and maps profile + admin role cleanly when login and profile query succeed', async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'tok-123', refresh_token: 'ref-123' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok-123', refresh_token: 'ref-123' } },
      error: null,
    });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({ data: sampleProfileRow, error: null });
    mocks.adminUsersQuery.maybeSingle.mockResolvedValue({ data: { role: 'SUPER_ADMIN' }, error: null });

    const profile = await wheegoApi.login(' aarav@jecrcu.edu.in ', 'Secret123');

    expect(mocks.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'aarav@jecrcu.edu.in',
      password: 'Secret123',
    });
    expect(mocks.auth.getUser).not.toHaveBeenCalled();
    expect(profile.id).toBe(sampleProfileRow.id);
    expect(profile.fullName).toBe('Aarav Sharma');
    expect(profile.verificationStatus).toBe('PENDING');
    expect(profile.accountStatus).toBe('ACTIVE');
    expect(profile.isAdmin).toBe(true);
    expect(profile.adminRole).toBe('SUPER_ADMIN');
  });

  it('syncs session immediately via setSession if storage getSession lags after signInWithPassword', async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'fresh-token', refresh_token: 'fresh-refresh' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({ data: sampleProfileRow, error: null });
    mocks.adminUsersQuery.maybeSingle.mockResolvedValue({ data: null, error: null });

    const profile = await wheegoApi.login('aarav@jecrcu.edu.in', 'Secret123');

    expect(mocks.auth.setSession).toHaveBeenCalledWith({
      access_token: 'fresh-token',
      refresh_token: 'fresh-refresh',
    });
    expect(profile.isAdmin).toBe(false);
    expect(profile.adminRole).toBeUndefined();
  });

  it('surfaces PostgreSQL permission/query errors instead of masking them as Member profile not found', async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'tok-123', refresh_token: 'ref-123' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok-123', refresh_token: 'ref-123' } },
      error: null,
    });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({
      data: null,
      error: { code: '42501', message: 'permission denied for table profiles' },
    });

    await expect(wheegoApi.login('aarav@jecrcu.edu.in', 'Secret123')).rejects.toThrow(
      /Failed to load member profile: permission denied for table profiles/
    );
    expect(mocks.auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('throws Member profile not found and cleans up session when profiles returns zero rows', async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'tok-123', refresh_token: 'ref-123' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok-123', refresh_token: 'ref-123' } },
      error: null,
    });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({ data: null, error: null });

    await expect(wheegoApi.login('aarav@jecrcu.edu.in', 'Secret123')).rejects.toThrow(
      'Member profile not found'
    );
    expect(mocks.auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('rejects suspended accounts and signs them out', async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'tok-123', refresh_token: 'ref-123' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'tok-123', refresh_token: 'ref-123' } },
      error: null,
    });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({
      data: { ...sampleProfileRow, account_status: 'SUSPENDED' },
      error: null,
    });
    mocks.adminUsersQuery.maybeSingle.mockResolvedValue({ data: null, error: null });

    await expect(wheegoApi.login('aarav@jecrcu.edu.in', 'Secret123')).rejects.toThrow(
      /suspended by an administrator/i
    );
    expect(mocks.auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('returns null without hitting getUser when getSessionUser finds no active session', async () => {
    mocks.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });

    const profile = await wheegoApi.getSessionUser();
    expect(profile).toBeNull();
    expect(mocks.auth.getUser).not.toHaveBeenCalled();
  });

  it('completes signup -> OTP verification -> profile retrieval -> login without premature anon INSERT', async () => {
    mocks.auth.signUp.mockResolvedValue({
      data: { user: { id: sampleProfileRow.id }, session: null },
      error: null,
    });

    const regResult = await wheegoApi.register({
      fullName: ' Aarav Sharma ',
      universityEmail: ' Aarav@Jecrcu.edu.in ',
      universityIdNumber: ' JU24CS001 ',
      phoneNumber: ' +91 98290 00001 ',
      password: 'Password123',
      department: ' CSE ',
      accountType: 'student',
      semester: ' 6th Semester ',
    });

    expect(regResult).toEqual({ user: null, requiresEmailOtp: true });
    expect(mocks.auth.signUp).toHaveBeenCalledWith({
      email: 'aarav@jecrcu.edu.in',
      password: 'Password123',
      options: {
        data: {
          full_name: 'Aarav Sharma',
          university_id_number: 'JU24CS001',
          phone_number: '+91 98290 00001',
          account_type: 'student',
          department: 'CSE',
          semester: '6th Semester',
          designation: null,
        },
      },
    });
    expect(mocks.profilesQuery.insert).not.toHaveBeenCalled();

    mocks.auth.verifyOtp.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'otp-token', refresh_token: 'otp-refresh' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'otp-token', refresh_token: 'otp-refresh' } },
      error: null,
    });
    mocks.profilesQuery.maybeSingle.mockResolvedValue({ data: sampleProfileRow, error: null });
    mocks.adminUsersQuery.maybeSingle.mockResolvedValue({ data: null, error: null });

    const verifiedProfile = await wheegoApi.verifyEmailOtp('Aarav@Jecrcu.edu.in', '123456');
    expect(mocks.auth.verifyOtp).toHaveBeenCalledWith({
      email: 'aarav@jecrcu.edu.in',
      token: '123456',
      type: 'signup',
    });
    expect(verifiedProfile?.id).toBe(sampleProfileRow.id);
    expect(verifiedProfile?.verificationStatus).toBe('PENDING');

    mocks.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: sampleProfileRow.id },
        session: { access_token: 'login-token', refresh_token: 'login-refresh' },
      },
      error: null,
    });
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'login-token', refresh_token: 'login-refresh' } },
      error: null,
    });

    const loggedInProfile = await wheegoApi.login('aarav@jecrcu.edu.in', 'Password123');
    expect(loggedInProfile.id).toBe(sampleProfileRow.id);
  });
});
