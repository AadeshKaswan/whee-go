import type {
  AppNotification,
  AuditLog,
  BlockedUser,
  ChatMessage,
  Connection,
  Conversation,
  PlatformFeedback,
  PlatformSettings,
  Review,
  RideInterest,
  RideRequest,
  UserProfile,
  UserReport,
  VerificationDocument,
} from '@/types/domain';

export interface DemoDatabaseState {
  currentUserId: string | null;
  profiles: UserProfile[];
  passwordsByEmail: Record<string, string>;
  verificationDocs: VerificationDocument[];
  rides: RideRequest[];
  interests: RideInterest[];
  connections: Connection[];
  conversations: Conversation[];
  conversationMembers: Array<{ conversationId: string; userId: string }>;
  messages: ChatMessage[];
  notifications: AppNotification[];
  reviews: Review[];
  reports: UserReport[];
  blockedUsers: BlockedUser[];
  auditLogs: AuditLog[];
  feedbacks: PlatformFeedback[];
  settings: PlatformSettings;
}

const now = Date.now();
const min = (m: number) => new Date(now + m * 60_000).toISOString();
const hrs = (h: number) => new Date(now + h * 3_600_000).toISOString();
const agoMin = (m: number) => new Date(now - m * 60_000).toISOString();
const agoDays = (d: number) => new Date(now - d * 86_400_000).toISOString();

// Sample synthetic SVG data URI for demo ID card preview (never a real person's ID)
export const DEMO_ID_CARD_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="520" height="310" viewBox="0 0 520 310">
    <rect width="520" height="310" rx="18" fill="#fbf0c4" stroke="#4a0e1e" stroke-width="3"/>
    <rect width="520" height="68" rx="16" fill="#4a0e1e"/>
    <text x="26" y="42" fill="#f3de8a" font-family="sans-serif" font-size="20" font-weight="bold">JECRC UNIVERSITY · DEMO ID CARD</text>
    <rect x="28" y="92" width="110" height="132" rx="10" fill="#efe9dc" stroke="#800020" stroke-width="2"/>
    <circle cx="83" cy="140" r="24" fill="#800020" opacity="0.25"/>
    <path d="M48 206c6-24 22-34 35-34s29 10 35 34" fill="#800020" opacity="0.25"/>
    <text x="160" y="118" fill="#4a0e1e" font-family="sans-serif" font-size="18" font-weight="bold">Fictional Demo Member</text>
    <text x="160" y="148" fill="#5e444b" font-family="sans-serif" font-size="14">ID: DEMO-JECRC-2026-0412</text>
    <text x="160" y="174" fill="#5e444b" font-family="sans-serif" font-size="14">Dept: Computer Science &amp; Engineering</text>
    <text x="160" y="200" fill="#5e444b" font-family="sans-serif" font-size="14">Status: Sample ID for Demo Review Only</text>
    <rect x="28" y="246" width="464" height="36" rx="8" fill="#4a0e1e" opacity="0.08"/>
    <text x="42" y="269" fill="#800020" font-family="sans-serif" font-size="12" font-weight="bold">SYNTHETIC DEMO ARTIFACT — NOT A REAL UNIVERSITY DOCUMENT</text>
  </svg>
`);

export function createInitialDemoState(): DemoDatabaseState {
  // 6 Fictional University Member Profiles (Section 25)
  const profiles: UserProfile[] = [
    {
      id: 'demo-user-aarav',
      fullName: 'Aarav Sharma (Demo)',
      universityEmail: 'aarav.demo@example.edu',
      universityIdNumber: 'JU23CSE0142',
      phoneNumber: '+91 98290 00101',
      avatarUrl: null,
      accountType: 'student',
      department: 'Computer Science & Engineering',
      semester: '6th Semester',
      designation: null,
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified: true,
      isDemo: true,
      createdAt: agoDays(28),
      updatedAt: agoDays(2),
    },
    {
      id: 'demo-user-meera',
      fullName: 'Dr. Meera Rathore (Demo)',
      universityEmail: 'meera.demo@example.edu',
      universityIdNumber: 'JUFAC0089',
      phoneNumber: '+91 98290 00102',
      avatarUrl: null,
      accountType: 'faculty',
      department: 'Management & Commerce',
      semester: null,
      designation: 'Associate Professor',
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: true,
      emailDomainVerified: true,
      isDemo: true,
      createdAt: agoDays(42),
      updatedAt: agoDays(5),
    },
    {
      id: 'demo-user-kabir',
      fullName: 'Kabir Verma (Demo)',
      universityEmail: 'kabir.demo@example.edu',
      universityIdNumber: 'JU24ECE0219',
      phoneNumber: '+91 98290 00103',
      avatarUrl: null,
      accountType: 'student',
      department: 'Electronics & Communication',
      semester: '4th Semester',
      designation: null,
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified: true,
      isDemo: true,
      createdAt: agoDays(19),
      updatedAt: agoDays(1),
    },
    {
      id: 'demo-user-ananya',
      fullName: 'Ananya Joshi (Demo)',
      universityEmail: 'ananya.demo@example.edu',
      universityIdNumber: 'JU25BBA0071',
      phoneNumber: '+91 98290 00104',
      avatarUrl: null,
      accountType: 'student',
      department: 'School of Design & Business',
      semester: '2nd Semester',
      designation: null,
      verificationStatus: 'PENDING',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified: false,
      isDemo: true,
      createdAt: agoDays(2),
      updatedAt: agoMin(90),
    },
    {
      id: 'demo-user-rohan',
      fullName: 'Prof. Rohan Kulkarni (Demo)',
      universityEmail: 'rohan.demo@example.edu',
      universityIdNumber: 'JUFAC0134',
      phoneNumber: '+91 98290 00105',
      avatarUrl: null,
      accountType: 'faculty',
      department: 'Civil Engineering',
      semester: null,
      designation: 'Assistant Professor',
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified: true,
      isDemo: true,
      createdAt: agoDays(35),
      updatedAt: agoDays(3),
    },
    {
      id: 'demo-user-tara',
      fullName: 'Tara Singhania (Demo)',
      universityEmail: 'tara.demo@example.edu',
      universityIdNumber: 'JU22LAW0055',
      phoneNumber: '+91 98290 00106',
      avatarUrl: null,
      accountType: 'student',
      department: 'School of Law',
      semester: '8th Semester',
      designation: null,
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      sharePhoneWithConnections: false,
      emailDomainVerified: true,
      isDemo: true,
      createdAt: agoDays(14),
      updatedAt: agoDays(1),
      isAdmin: true,
      adminRole: 'SUPER_ADMIN',
    },
  ];

  const passwordsByEmail: Record<string, string> = {
    'aarav.demo@example.edu': 'DemoPass123',
    'meera.demo@example.edu': 'DemoPass123',
    'kabir.demo@example.edu': 'DemoPass123',
    'ananya.demo@example.edu': 'DemoPass123',
    'rohan.demo@example.edu': 'DemoPass123',
    'tara.demo@example.edu': 'DemoAdmin123',
  };

  // Verification Documents (Pending + Approved samples)
  const verificationDocs: VerificationDocument[] = [
    {
      id: 'demo-verif-1',
      userId: 'demo-user-ananya',
      privateFilePath: 'demo-user-ananya/demo-id-card.svg',
      submissionStatus: 'PENDING',
      reviewedBy: null,
      reviewedAt: null,
      rejectionReason: null,
      createdAt: agoMin(90),
      signedPreviewUrl: DEMO_ID_CARD_SVG,
    },
    {
      id: 'demo-verif-2',
      userId: 'demo-user-aarav',
      privateFilePath: 'demo-user-aarav/demo-id-card.svg',
      submissionStatus: 'VERIFIED',
      reviewedBy: 'demo-user-tara',
      reviewedAt: agoDays(27),
      rejectionReason: null,
      createdAt: agoDays(28),
      signedPreviewUrl: DEMO_ID_CARD_SVG,
    },
    {
      id: 'demo-verif-3',
      userId: 'demo-user-meera',
      privateFilePath: 'demo-user-meera/demo-id-card.svg',
      submissionStatus: 'VERIFIED',
      reviewedBy: 'demo-user-tara',
      reviewedAt: agoDays(41),
      rejectionReason: null,
      createdAt: agoDays(42),
      signedPreviewUrl: DEMO_ID_CARD_SVG,
    },
  ];

  // 8 Fictional Ride Requests (active, full, expired, completed, cancelled)
  const rides: RideRequest[] = [
    {
      id: 'demo-ride-1',
      creatorId: 'demo-user-aarav',
      startingLocation: 'JECRC University Main Gate',
      destination: 'Jaipur Railway Station',
      departureAt: hrs(3),
      maxGroupSize: 4,
      confirmationDeadline: min(45),
      transportPreference: 'Taxi',
      additionalMessage: 'Planning to leave for Jaipur Railway Station after the afternoon lab. Anyone heading the same way?',
      status: 'ACTIVE',
      completedAt: null,
      createdAt: agoMin(25),
      updatedAt: agoMin(25),
      acceptedCount: 1,
    },
    {
      id: 'demo-ride-2',
      creatorId: 'demo-user-meera',
      startingLocation: 'JECRC University Faculty Block',
      destination: 'Jaipur Airport',
      departureAt: hrs(5),
      maxGroupSize: 3,
      confirmationDeadline: min(85),
      transportPreference: 'Personal Vehicle',
      additionalMessage: 'Driving towards Sanganer / Jaipur Airport around evening. Happy to coordinate with faculty or senior students.',
      status: 'ACTIVE',
      completedAt: null,
      createdAt: agoMin(40),
      updatedAt: agoMin(40),
      acceptedCount: 0,
    },
    {
      id: 'demo-ride-3',
      creatorId: 'demo-user-kabir',
      startingLocation: 'Boys Hostel Gate 2',
      destination: 'Sindhi Camp Bus Stand',
      departureAt: hrs(2),
      maxGroupSize: 4,
      confirmationDeadline: min(18),
      transportPreference: 'Auto',
      additionalMessage: 'Heading to catch the evening bus. Looking for 2 more people to coordinate transport.',
      status: 'ACTIVE',
      completedAt: null,
      createdAt: agoMin(15),
      updatedAt: agoMin(15),
      acceptedCount: 1,
    },
    {
      id: 'demo-ride-4',
      creatorId: 'demo-user-rohan',
      startingLocation: 'JECRC University',
      destination: 'Hawa Mahal',
      departureAt: hrs(22),
      maxGroupSize: 4,
      confirmationDeadline: hrs(6),
      transportPreference: 'Taxi',
      additionalMessage: 'Weekend morning heritage walk towards old city / Hawa Mahal.',
      status: 'ACTIVE',
      completedAt: null,
      createdAt: agoMin(60),
      updatedAt: agoMin(60),
      acceptedCount: 0,
    },
    {
      id: 'demo-ride-5',
      creatorId: 'demo-user-tara',
      startingLocation: 'Sitapura Circle',
      destination: 'Jaipur Junction',
      departureAt: hrs(4),
      maxGroupSize: 2,
      confirmationDeadline: min(35),
      transportPreference: 'Taxi',
      additionalMessage: 'Quick evening commute towards Jaipur Junction.',
      status: 'FULL',
      completedAt: null,
      createdAt: agoMin(50),
      updatedAt: agoMin(10),
      acceptedCount: 1,
    },
    {
      id: 'demo-ride-6',
      creatorId: 'demo-user-kabir',
      startingLocation: 'JECRC University',
      destination: 'Jaipur City',
      departureAt: hrs(1),
      maxGroupSize: 3,
      confirmationDeadline: agoMin(12),
      transportPreference: 'Auto',
      additionalMessage: 'Afternoon trip towards MI Road / Jaipur City.',
      status: 'EXPIRED',
      completedAt: null,
      createdAt: agoMin(95),
      updatedAt: agoMin(12),
      acceptedCount: 0,
    },
    {
      id: 'demo-ride-7',
      creatorId: 'demo-user-aarav',
      startingLocation: 'JECRC University',
      destination: 'Jaipur Airport',
      departureAt: agoDays(2),
      maxGroupSize: 3,
      confirmationDeadline: agoDays(2),
      transportPreference: 'Taxi',
      additionalMessage: 'Morning airport ride completed smoothly.',
      status: 'COMPLETED',
      completedAt: agoDays(2),
      createdAt: agoDays(3),
      updatedAt: agoDays(2),
      acceptedCount: 1,
    },
    {
      id: 'demo-ride-8',
      creatorId: 'demo-user-rohan',
      startingLocation: 'Hostel',
      destination: 'Jaipur Railway Station',
      departureAt: agoDays(1),
      maxGroupSize: 4,
      confirmationDeadline: agoDays(1),
      transportPreference: 'Other',
      additionalMessage: 'Schedule changed; cancelled earlier.',
      status: 'CANCELLED',
      completedAt: null,
      createdAt: agoDays(2),
      updatedAt: agoDays(1),
      acceptedCount: 0,
    },
  ];

  const interests: RideInterest[] = [
    {
      id: 'demo-int-1',
      rideId: 'demo-ride-1',
      userId: 'demo-user-kabir',
      status: 'ACCEPTED',
      createdAt: agoMin(20),
      updatedAt: agoMin(18),
    },
    {
      id: 'demo-int-2',
      rideId: 'demo-ride-1',
      userId: 'demo-user-rohan',
      status: 'PENDING',
      createdAt: agoMin(10),
      updatedAt: agoMin(10),
    },
    {
      id: 'demo-int-3',
      rideId: 'demo-ride-3',
      userId: 'demo-user-aarav',
      status: 'ACCEPTED',
      createdAt: agoMin(12),
      updatedAt: agoMin(9),
    },
    {
      id: 'demo-int-4',
      rideId: 'demo-ride-5',
      userId: 'demo-user-aarav',
      status: 'ACCEPTED',
      createdAt: agoMin(40),
      updatedAt: agoMin(35),
    },
    {
      id: 'demo-int-5',
      rideId: 'demo-ride-7',
      userId: 'demo-user-meera',
      status: 'ACCEPTED',
      createdAt: agoDays(3),
      updatedAt: agoDays(2),
    },
  ];

  const connections: Connection[] = [
    {
      id: 'demo-conn-1',
      rideId: 'demo-ride-1',
      creatorId: 'demo-user-aarav',
      memberId: 'demo-user-kabir',
      status: 'ACTIVE',
      createdAt: agoMin(18),
    },
    {
      id: 'demo-conn-2',
      rideId: 'demo-ride-3',
      creatorId: 'demo-user-kabir',
      memberId: 'demo-user-aarav',
      status: 'ACTIVE',
      createdAt: agoMin(9),
    },
    {
      id: 'demo-conn-3',
      rideId: 'demo-ride-5',
      creatorId: 'demo-user-tara',
      memberId: 'demo-user-aarav',
      status: 'ACTIVE',
      createdAt: agoMin(35),
    },
    {
      id: 'demo-conn-4',
      rideId: 'demo-ride-7',
      creatorId: 'demo-user-aarav',
      memberId: 'demo-user-meera',
      status: 'COMPLETED',
      createdAt: agoDays(2),
    },
  ];

  // 3 Fictional Conversations (2 open, 1 locked after completion)
  const conversations: Conversation[] = [
    {
      id: 'demo-conv-1',
      rideId: 'demo-ride-1',
      status: 'OPEN',
      lockedAt: null,
      createdAt: agoMin(18),
      unreadCount: 0,
    },
    {
      id: 'demo-conv-2',
      rideId: 'demo-ride-3',
      status: 'OPEN',
      lockedAt: null,
      createdAt: agoMin(9),
      unreadCount: 1,
    },
    {
      id: 'demo-conv-3',
      rideId: 'demo-ride-7',
      status: 'LOCKED',
      lockedAt: agoDays(2),
      createdAt: agoDays(3),
      unreadCount: 0,
    },
  ];

  const conversationMembers = [
    { conversationId: 'demo-conv-1', userId: 'demo-user-aarav' },
    { conversationId: 'demo-conv-1', userId: 'demo-user-kabir' },
    { conversationId: 'demo-conv-2', userId: 'demo-user-kabir' },
    { conversationId: 'demo-conv-2', userId: 'demo-user-aarav' },
    { conversationId: 'demo-conv-3', userId: 'demo-user-aarav' },
    { conversationId: 'demo-conv-3', userId: 'demo-user-meera' },
  ];

  const messages: ChatMessage[] = [
    {
      id: 'demo-msg-1',
      conversationId: 'demo-conv-1',
      senderId: 'demo-user-aarav',
      messageContent: 'Hi Kabir! Glad we are heading to Jaipur Railway Station around the same time.',
      readAt: agoMin(16),
      createdAt: agoMin(17),
    },
    {
      id: 'demo-msg-2',
      conversationId: 'demo-conv-1',
      senderId: 'demo-user-kabir',
      messageContent: 'Hey Aarav, shall we meet near the Main Gate canopy 10 minutes before departure?',
      readAt: agoMin(14),
      createdAt: agoMin(15),
    },
    {
      id: 'demo-msg-3',
      conversationId: 'demo-conv-2',
      senderId: 'demo-user-kabir',
      messageContent: 'Confirmed for Sindhi Camp! Let me know once you finish your class.',
      readAt: null,
      createdAt: agoMin(7),
    },
    {
      id: 'demo-msg-4',
      conversationId: 'demo-conv-3',
      senderId: 'demo-user-meera',
      messageContent: 'Reached Terminal 2 on time. Thanks for coordinating!',
      readAt: agoDays(2),
      createdAt: agoDays(2),
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'demo-notif-1',
      userId: 'demo-user-aarav',
      notificationType: 'NEW_INTEREST',
      title: 'New Interest Request (Demo)',
      message: 'Prof. Rohan Kulkarni (Demo) is interested in your ride to Jaipur Railway Station.',
      relatedEntityId: 'demo-ride-1',
      isRead: false,
      createdAt: agoMin(10),
    },
    {
      id: 'demo-notif-2',
      userId: 'demo-user-aarav',
      notificationType: 'NEW_MESSAGE',
      title: 'New Private Message (Demo)',
      message: 'Kabir Verma (Demo) sent a message about Sindhi Camp Bus Stand.',
      relatedEntityId: 'demo-conv-2',
      isRead: false,
      createdAt: agoMin(7),
    },
    {
      id: 'demo-notif-3',
      userId: 'demo-user-aarav',
      notificationType: 'VERIFICATION_APPROVED',
      title: 'Demo Verification Approved',
      message: 'Your fictional demo account is marked VERIFIED for testing ride coordination.',
      relatedEntityId: 'demo-verif-2',
      isRead: true,
      createdAt: agoDays(27),
    },
  ];

  const reviews: Review[] = [
    {
      id: 'demo-rev-1',
      rideId: 'demo-ride-7',
      reviewerId: 'demo-user-aarav',
      reviewedUserId: 'demo-user-meera',
      rating: 5,
      reviewContent: 'Punctual coordination and clear meeting point near the main gate.',
      createdAt: agoDays(2),
    },
  ];

  const reports: UserReport[] = [
    {
      id: 'demo-rep-1',
      reporterId: 'demo-user-kabir',
      reportedUserId: 'demo-user-rohan',
      rideId: 'demo-ride-8',
      messageId: null,
      category: 'Misleading Ride Info',
      description: 'Sample demo report for admin moderation review queue.',
      status: 'OPEN',
      moderatorNotes: null,
      reviewedBy: null,
      createdAt: agoDays(1),
      resolvedAt: null,
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'demo-audit-1',
      actorId: 'demo-user-tara',
      actorName: 'Tara Singhania (Demo)',
      action: 'VERIFICATION_VERIFIED',
      entityType: 'verification_documents',
      entityId: 'demo-verif-2',
      metadata: { target_user_id: 'demo-user-aarav', note: 'Initial demo seed' },
      createdAt: agoDays(27),
    },
  ];

  const feedbacks: PlatformFeedback[] = [
    {
      id: 'demo-fb-1',
      userId: 'demo-user-kabir',
      category: 'feature',
      subject: 'Campus shuttle stop presets',
      message: 'Adding Hostels and Main Gate as quick starting location chips is super helpful!',
      status: 'ACKNOWLEDGED',
      createdAt: agoDays(3),
      authorName: 'Kabir Verma (Demo)',
    },
  ];

  return {
    currentUserId: null,
    profiles,
    passwordsByEmail,
    verificationDocs,
    rides,
    interests,
    connections,
    conversations,
    conversationMembers,
    messages,
    notifications,
    reviews,
    reports,
    blockedUsers: [],
    auditLogs,
    feedbacks,
    settings: {
      allowedDomains: [],
      requireManualIdVerification: true,
    },
  };
}
