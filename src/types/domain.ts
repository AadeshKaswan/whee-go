export type AccountType = 'student' | 'faculty';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED';
export type TransportPreference = 'Taxi' | 'Auto' | 'Personal Vehicle' | 'Other';
export type RideStatus = 'ACTIVE' | 'FULL' | 'EXPIRED' | 'CANCELLED' | 'COMPLETED';
export type InterestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN';
export type ConnectionStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED';
export type ConversationStatus = 'OPEN' | 'LOCKED';
export type ReportStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
export type AdminRole = 'SUPER_ADMIN' | 'MODERATOR' | 'VERIFIER';
export type FeedbackCategory = 'general' | 'bug' | 'feature' | 'ux';

export interface PublicMemberProfile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  accountType: AccountType;
  department: string;
  semester: string | null;
  designation: string | null;
  verificationStatus: VerificationStatus;
  accountStatus: AccountStatus;
  isDemo: boolean;
  createdAt: string;
}

export interface UserProfile extends PublicMemberProfile {
  universityEmail: string;
  universityIdNumber: string;
  phoneNumber: string;
  sharePhoneWithConnections: boolean;
  emailDomainVerified: boolean;
  updatedAt: string;
  isAdmin?: boolean;
  adminRole?: AdminRole;
}

export interface VerificationDocument {
  id: string;
  userId: string;
  privateFilePath: string;
  submissionStatus: VerificationStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  signedPreviewUrl?: string;
  memberProfile?: UserProfile;
}

export interface RideRequest {
  id: string;
  creatorId: string;
  startingLocation: string;
  destination: string;
  departureAt: string; // ISO UTC
  maxGroupSize: number; // includes creator
  confirmationDeadline: string; // ISO UTC
  transportPreference: TransportPreference;
  additionalMessage: string | null;
  status: RideStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  creator?: PublicMemberProfile;
  acceptedCount: number;
  myInterest?: RideInterest | null;
}

export interface RideInterest {
  id: string;
  rideId: string;
  userId: string;
  status: InterestStatus;
  createdAt: string;
  updatedAt: string;
  member?: PublicMemberProfile;
  ride?: RideRequest;
}

export interface Connection {
  id: string;
  rideId: string;
  creatorId: string;
  memberId: string;
  status: ConnectionStatus;
  createdAt: string;
  ride?: RideRequest;
  creator?: PublicMemberProfile;
  member?: PublicMemberProfile;
  conversationId?: string;
  otherPhoneIfConsented?: string | null;
}

export interface Conversation {
  id: string;
  rideId: string;
  status: ConversationStatus;
  lockedAt: string | null;
  createdAt: string;
  ride?: RideRequest;
  otherParticipant?: PublicMemberProfile;
  lastMessage?: ChatMessage | null;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  messageContent: string;
  readAt: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  notificationType: string;
  title: string;
  message: string;
  relatedEntityId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  rideId: string;
  reviewerId: string;
  reviewedUserId: string;
  rating: number;
  reviewContent: string | null;
  createdAt: string;
  reviewer?: PublicMemberProfile;
  reviewedUser?: PublicMemberProfile;
}

export interface UserReport {
  id: string;
  reporterId: string;
  reportedUserId: string | null;
  rideId: string | null;
  messageId: string | null;
  category: string;
  description: string;
  status: ReportStatus;
  moderatorNotes: string | null;
  reviewedBy: string | null;
  createdAt: string;
  resolvedAt: string | null;
  reporter?: PublicMemberProfile;
  reportedUser?: PublicMemberProfile;
}

export interface BlockedUser {
  id: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: string;
  blockedProfile?: PublicMemberProfile;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorName?: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface PlatformFeedback {
  id: string;
  userId: string;
  category: FeedbackCategory;
  subject: string;
  message: string;
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED';
  createdAt: string;
  authorName?: string;
}

export interface PlatformSettings {
  allowedDomains: string[];
  requireManualIdVerification: boolean;
}

export interface DashboardStats {
  activeRidesCount: number;
  pendingInterestsCount: number;
  acceptedConnectionsCount: number;
  upcomingJourneysCount: number;
}

export interface AdminMetrics {
  totalMembers: number;
  verifiedMembers: number;
  pendingVerifications: number;
  activeRides: number;
  completedRides: number;
  pendingReports: number;
}
