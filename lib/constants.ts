export * from './api';
export * from './types';

// API base URL - override if needed
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Default pagination settings
export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 20,
};

// Feature flags
export const FEATURES = {
  ENABLED: {
    PAYMENTS: true,
    NOTIFICATIONS: true,
    MESSAGING: true,
    REVIEWS: true,
    MATCHING: true,
    EXTERNAL_FEEDS: true,
  },
  DISABLED: {
    PAYMENTS: false,
    NOTIFICATIONS: false,
    MESSAGING: false,
    REVIEWS: false,
    MATCHING: false,
    EXTERNAL_FEEDS: false,
  },
};

// Status labels
export const STATUS_LABELS = {
  job: {
    DRAFT: 'Draft',
    PENDING_REVIEW: 'Pending Review',
    OPEN: 'Open',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  },
  application: {
    SUBMITTED: 'Submitted',
    SHORTLISTED: 'Shortlisted',
    INTERVIEW: 'Interview',
    ACCEPTED: 'Accepted',
    REJECTED: 'Rejected',
    WITHDRAWN: 'Withdrawn',
  },
  transaction: {
    PENDING: 'Pending',
    SUCCESS: 'Success',
    FAILED: 'Failed',
    REFUNDED: 'Refunded',
  },
  dispute: {
    OPEN: 'Open',
    UNDER_REVIEW: 'Under Review',
    RESOLVED: 'Resolved',
    CLOSED: 'Closed',
  },
  reviewRating: {
    ONE: '1 Star',
    TWO: '2 Stars',
    THREE: '3 Stars',
    FOUR: '4 Stars',
    FIVE: '5 Stars',
  },
};

// Notification types
export const NOTIFICATION_TYPES = {
  JOB_ALERT: 'JOB_ALERT',
  APPLICATION: 'APPLICATION',
  MESSAGE: 'MESSAGE',
  PAYMENT: 'PAYMENT',
  REVIEW: 'REVIEW',
  VERIFICATION: 'VERIFICATION',
  SYSTEM: 'SYSTEM',
};

// Payment types
export const PAYMENT_TYPES = {
  DEPOSIT: 'DEPOSIT',
  WITHDRAWAL: 'WITHDRAWAL',
  ESCROW_DEPOSIT: 'ESCROW_DEPOSIT',
  ESCROW_RELEASE: 'ESCROW_RELEASE',
  COMMISSION: 'COMMISSION',
  SUBSCRIPTION: 'SUBSCRIPTION',
  FEATURED_LISTING: 'FEATURED_LISTING',
  REFUND: 'REFUND',
};

// Currency
export const CURRENCIES = ['NGN', 'USD'];

// Default values
export const DEFAULTS = {
  RATING_STARS: 5,
  NOTIFICATION_HOURS: 24,
  SEARCH_DEBOUNCE_MS: 300,
};

// API endpoint prefixes
export const API_ENDPOINTS = {
  AUTH: '/auth',
  USERS: '/users',
  JOBS: '/jobs',
  APPLICATIONS: '/applications',
  MESSAGES: '/messages',
  REVIEWS: '/reviews',
  PAYMENTS: '/payments',
  TRUST: '/trust',
  ADMIN: '/admin',
  EXTERNAL_JOBS: '/external-jobs',
};
