export type { ApiResponse, PaginatedResponse, ApiError } from './api';

// User types
export interface User {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  accountType: 'WORKER' | 'CLIENT' | 'BOTH' | 'ADMIN' | 'APPRENTICE';
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  trustScore: number;
  locationVerified: boolean;
  latitude: number | null;
  longitude: number | null;
}

// Profile types
export interface WorkerProfile {
  id: string;
  userId: string;
  headline: string;
  bio: string;
  yearsExperience: number;
  hourlyRate: number | null;
  availability: string;
  isAvailable: boolean;
  completedJobs: number;
  totalEarnings: number;
  averageRating: number;
  reviewCount: number;
  skills: Skill[];
  portfolio: PortfolioItem[];
}

export interface ClientProfile {
  id: string;
  userId: string;
  companyName: string | null;
  companySize: string | null;
  industry: string | null;
  website: string | null;
  about: string | null;
  jobsPosted: number;
  totalSpent: number;
  averageRating: number;
  reviewCount: number;
}

// Skill types
export interface Skill {
  id: string;
  name: string;
  categoryId: string | null;
}

// Portfolio item
export interface PortfolioItem {
  id: string;
  workerId: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  link: string | null;
}

// Job types
export interface Job {
  id: string;
  reference: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  stateId: string;
  lgaId: string;
  wardId: string | null;
  communityId: string | null;
  radiusKm: number;
  minBudget: number | null;
  maxBudget: number | null;
  paymentType: 'FIXED' | 'HOURLY' | 'NEGOTIABLE';
  negotiable: boolean;
  experienceLevel: 'ENTRY' | 'INTERMEDIATE' | 'EXPERT' | null;
  workersNeeded: number;
  availability: string | null;
  deadline: string | null;
  duration: string | null;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  visibility: 'STANDARD' | 'FEATURED' | 'URGENT' | 'SPONSORED';
  isFeatured: boolean;
  isUrgent: boolean;
  isSponsored: boolean;
  viewCount: number;
  applicationCount: number;
  client: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  skills: Skill[];
  attachments: JobAttachment[];
}

export interface JobAttachment {
  id: string;
  url: string;
  type: string;
  name: string | null;
}

// Application types
export interface Application {
  id: string;
  jobId: string;
  workerId: string;
  coverLetter: string | null;
  proposedAmount: number | null;
  status: 'SUBMITTED' | 'SHORTLISTED' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  createdAt: string;
  job: {
    id: string;
    title: string;
    slug: string;
  };
  worker: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

// Review types
export interface Review {
  id: string;
  jobId: string | null;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string | null;
  photos: string[];
  createdAt: string;
  reviewer: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

// Message types
export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  type: 'TEXT' | 'IMAGE' | 'VOICE' | 'FILE';
  content: string | null;
  mediaUrl: string | null;
  isEncrypted: boolean;
  readAt: string | null;
  sender: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface MessageThread {
  id: string;
  jobId: string | null;
  clientId: string;
  workerId: string;
  lastMessageAt: string | null;
  messages: Message[];
  client: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
  worker: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

// Wallet/Payment types
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  availableBalance: number;
  currency: 'NGN' | 'USD';
  bankName?: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  accountName: string | null;
  recipientCode: string | null;
  payoutProvider?: string | null;
  payoutAccountId?: string | null;
}

export interface Transaction {
  id: string;
  reference: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'ESCROW_DEPOSIT' | 'ESCROW_RELEASE' | 'COMMISSION' | 'SUBSCRIPTION' | 'FEATURED_LISTING' | 'REFUND';
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  amount: number;
  currency: 'NGN' | 'USD';
  provider: 'PAYSTACK' | 'STRIPE' | 'MANUAL';
  providerRef: string | null;
  metadata: Record<string, any>;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
  job: {
    id: string;
    title: string;
    slug: string;
  } | null;
}

// Subscription types
export interface Subscription {
  id: string;
  userId: string;
  plan: 'FREE' | 'PROFESSIONAL' | 'BUSINESS';
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'PENDING';
  amount: number;
  currency: 'NGN' | 'USD';
  startsAt: string | null;
  endsAt: string | null;
  providerRef: string | null;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'JOB_ALERT' | 'APPLICATION' | 'MESSAGE' | 'PAYMENT' | 'REVIEW' | 'VERIFICATION' | 'SYSTEM';
  title: string;
  body: string;
  data: Record<string, any>;
  readAt: string | null;
  createdAt: string;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: keyof any;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

// Location types
export interface Location {
  id: string;
  name: string;
  level: 'STATE' | 'LGA' | 'WARD' | 'COMMUNITY';
  parentId: string | null;
  stateId: string | null;
  lgaId: string | null;
  wardId: string | null;
  communityId: string | null;
  latitude: number | null;
  longitude: number | null;
}

// API route constants
export const API_ROUTES = {
  // Auth
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    REQUEST_OTP: '/auth/request-otp',
    VERIFY_OTP: '/auth/verify-otp',
  },

  // Users
  USERS: {
    ME: '/users/me',
    UPDATE_ME: '/users/me',
    PUBLIC_PROFILE: (id: string) => `/users/public-profile/${id}`,
    UPDATE_LOCATION: '/users/location',
    UPDATE_WORKER_PROFILE: '/users/worker-profile',
    UPDATE_CLIENT_PROFILE: '/users/client-profile',
    ADD_SKILL: '/users/skills',
    REMOVE_SKILL: '/users/skills/:skillId',
    ADD_PORTFOLIO: '/users/portfolio',
    REMOVE_PORTFOLIO: '/users/portfolio/:itemId',
    DASHBOARD_STATS: '/users/dashboard-stats',
    SAVED_JOBS: '/users/saved-jobs',
    SAVE_JOB: '/users/saved-jobs/:jobId',
    UNSAVE_JOB: '/users/saved-jobs/:jobId',
    RECENTLY_VIEWED: '/users/recently-viewed',
    SAVED_SEARCHES: '/users/saved-searches',
    CREATE_SAVED_SEARCH: '/users/saved-searches',
    DELETE_SAVED_SEARCH: '/users/saved-searches/:id',
  },

  // Jobs
  JOBS: {
    LIST: '/jobs',
    FEATURED: '/jobs/featured',
    MINE: (clientId: string) => `/jobs/my-jobs/${clientId}`,
    CREATE: '/jobs',
    FIND_ONE: (id: string) => `/jobs/${id}`,
    UPDATE: '/jobs',
    PUBLISH: '/jobs/publish',
    UPDATE_STATUS: '/jobs/status',
    REMOVE: '/jobs',
    INCREMENT_APPLICATIONS: '/jobs/:jobId/application-count',
    RECOMMENDED: '/jobs/recommended',
  },

  // Applications
  APPLICATIONS: {
    APPLY: '/applications',
    MINE: (workerId: string) => `/applications/my-applications/${workerId}`,
    FOR_JOB: (jobId: string) => `/applications/job/${jobId}`,
    FIND_ONE: (id: string) => `/applications/${id}`,
    UPDATE: '/applications',
    UPDATE_STATUS: '/applications/status',
    WITHDRAW: '/applications/withdraw',
    SHORTLIST: '/applications/shortlist',
  },

  // Messages
  MESSAGES: {
    THREADS: '/messages/threads',
    CREATE_THREAD: '/messages/threads',
    THREAD: (id: string) => `/messages/threads/${id}`,
    MESSAGES: (threadId: string) => `/messages/threads/${threadId}/messages`,
    SEND: (threadId: string) => `/messages/threads/${threadId}/messages`,
    MARK_READ: (threadId: string) => `/messages/threads/${threadId}/read`,
    UNREAD_COUNT: '/messages/unread-count',
  },

  // Reviews
  REVIEWS: {
    CREATE: '/reviews',
    FOR_USER: (userId: string) => `/reviews/user/${userId}`,
    FOR_JOB: (jobId: string) => `/reviews/job/${jobId}`,
    REMOVE: '/reviews/:id',
    SUMMARY: (userId: string) => `/reviews/summary/${userId}`,
  },

  // Payments/Wallet
  PAYMENTS: {
    WALLET: '/payments/wallet',
    FUND_WALLET: '/payments/fund-wallet',
    WITHDRAW: '/payments/withdraw',
    TRANSACTIONS: '/payments/transactions',
    ESCROW_DEPOSIT: '/payments/escrow-deposit',
    RELEASE_ESCROW: '/payments/release-escrow',
    REFUND: '/payments/refund',
    SUBSCRIBE: '/payments/subscribe',
    VERIFY_SUBSCRIPTION: '/payments/verify-subscription',
    SUBSCRIPTION: '/payments/subscription',
    FEATURED_LISTING: '/payments/featured-listing',
    VERIFY_FEATURED: '/payments/verify-featured',
  },

  // Trust & Safety
  TRUST: {
    REPORT: '/trust/report',
    MY_DISPUTES: '/trust/my-disputes',
    ALL_DISPUTES: '/trust/all-disputes',
    CREATE_DISPUTE: '/trust/disputes',
    RESOLVE_DISPUTE: '/trust/disputes/resolve',
    MY_BADGES: '/trust/my-badges',
    PENDING_VERIFICATIONS: '/trust/pending-verifications',
    REVIEW_VERIFICATION: '/trust/review-verification',
    CREATE_REPORT: '/trust/reports',
    ALL_REPORTS: '/trust/all-reports',
    UPDATE_REPORT_STATUS: '/trust/reports/status',
    AUDIT_LOGS: '/trust/audit-logs',
    UPDATE_USER_STATUS: '/trust/users/status',
  },

  // Admin
  ADMIN: {
    OVERVIEW: '/admin/overview',
    USERS: '/admin/users',
    UPDATE_USER_STATUS: '/admin/users/:id/status',
    JOBS: '/admin/jobs',
    UPDATE_JOB_STATUS: '/admin/jobs/:id/status',
    TRANSACTIONS: '/admin/transactions',
    SUBSCRIPTIONS: '/admin/subscriptions',
    AUDIT_LOGS: '/admin/audit-logs',
    SETTINGS: '/admin/settings',
    SETTING: (key: string) => `/admin/settings/${key}`,
  },

  // External jobs
  EXTERNAL_JOBS: {
    FEEDS: '/external-jobs/feeds',
    CREATE_FEED: '/external-jobs/feeds',
    TOGGLE_FEED: '/external-jobs/feeds/:id/toggle',
    SYNC_FEED: '/external-jobs/feeds/:id/sync',
    IMPORT_JOB: '/external-jobs/import',
    LIST_EXTERNAL: '/external-jobs',
  },
};

// Helper to build full URLs
export const buildUrl = (route: string, params?: Record<string, string>): string => {
  let url = route;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, value);
    });
  }
  return url;
};

// DTO types for services
export type CreateApplicationDto = any;
export type UpdateApplicationDto = any;
export type ApplicationsQueryDto = any;
export type CreateJobDto = any;
export type JobQueryDto = any;
export type UpdateJobDto = any;
export type JobStatus = any;
export type JobVisibility = any;
export type Report = any;
export type Dispute = any;
export type ReportStatus = any;
