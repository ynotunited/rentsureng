export const APP_NAME = 'RentSure';
export const APP_DESCRIPTION = 'Your trusted rental platform for finding and managing properties';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  PROPERTIES: '/properties',
  PROPERTY_DETAIL: (id: string) => `/properties/${id}`,
  DASHBOARD: '/dashboard',
  LANDLORD_DASHBOARD: '/dashboard/landlord',
  RENTER_DASHBOARD: '/dashboard/renter',
  AGENT_DASHBOARD: '/dashboard/agent',
  ADMIN_DASHBOARD: '/dashboard/admin',
  MESSAGES: '/messages',
  NOTIFICATIONS: '/notifications',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  SAVED_PROPERTIES: '/saved-properties',
  APPLICATIONS: '/applications',
  RENT_SCORE: '/rent-score',
  DOCUMENTS: '/documents',
  PAYMENTS: '/payments',
  SETTINGS_ACCOUNT: '/settings/account',
  SETTINGS_NOTIFICATIONS: '/settings/notifications',
  SETTINGS_SECURITY: '/settings/security',
  SETTINGS_BILLING: '/settings/billing',
} as const;

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    SIGNUP: '/api/auth/signup',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
    REFRESH: '/api/auth/refresh',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    VERIFY_EMAIL: '/api/auth/verify-email',
  },
  PROPERTIES: {
    LIST: '/api/properties',
    CREATE: '/api/properties',
    DETAIL: (id: string) => `/api/properties/${id}`,
    UPDATE: (id: string) => `/api/properties/${id}`,
    DELETE: (id: string) => `/api/properties/${id}`,
    FAVORITE: (id: string) => `/api/properties/${id}/favorite`,
    IMAGES: (id: string) => `/api/properties/${id}/images`,
  },
  APPLICATIONS: {
    LIST: '/api/applications',
    CREATE: '/api/applications',
    GET: (id: string) => `/api/applications/${id}`,
    DETAIL: (id: string) => `/api/applications/${id}`,
    UPDATE: (id: string) => `/api/applications/${id}`,
    UPDATE_STATUS: (id: string) => `/api/applications/${id}/status`,
    WITHDRAW: (id: string) => `/api/applications/${id}/withdraw`,
    DOCUMENTS: (id: string) => `/api/applications/${id}/documents`,
    UPLOAD_DOCUMENT: (id: string) => `/api/applications/${id}/documents`,
  },
  MESSAGES: {
    LIST: '/api/messages/conversations',
    CONVERSATIONS: '/api/messages/conversations',
    CREATE_CONVERSATION: '/api/messages/conversations',
    CONVERSATION: (id: string) => `/api/messages/conversations/${id}`,
    MESSAGES: (conversationId: string) => `/api/messages/conversations/${conversationId}/messages`,
    SEND: (conversationId: string) => `/api/messages/conversations/${conversationId}/messages`,
    READ: (conversationId: string) => `/api/messages/conversations/${conversationId}/read`,
    ARCHIVE: (conversationId: string) => `/api/messages/conversations/${conversationId}/archive`,
    RECIPIENTS: '/api/messages/recipients',
  },
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    MARK_READ: (id: string) => `/api/notifications/${id}/read`,
    MARK_ALL_READ: '/api/notifications/read-all',
  },
  RENT_SCORE: {
    GET: '/api/rent-score',
    PURCHASE: '/api/rent-score/purchase',
    SHARE: '/api/rent-score/share',
    REPORT: (id: string) => `/api/rent-score/${id}/report`,
    REFRESH: '/api/rent-score/refresh',
  },
  DOCUMENTS: {
    LIST: '/api/documents',
    UPLOAD: '/api/documents',
    DETAIL: (id: string) => `/api/documents/${id}`,
    DELETE: (id: string) => `/api/documents/${id}`,
    VERIFY: (id: string) => `/api/documents/${id}/verify`,
  },
  PAYMENTS: {
    LIST: '/api/payments',
    CREATE_INTENT: '/api/payments/create-intent',
    CONFIRM: '/api/payments/confirm',
    WEBHOOK: '/api/payments/webhook',
  },
  USERS: {
    PROFILE: '/api/users/profile',
    UPDATE_PROFILE: '/api/users/profile',
    AVATAR: '/api/users/avatar',
    PREFERENCES: '/api/users/preferences',
    SAVED_PROPERTIES: '/api/users/saved-properties',
    UPLOAD_AVATAR: '/api/users/avatar',
  },
  SAVED_SEARCHES: {
    LIST: '/api/saved-searches',
    CREATE: '/api/saved-searches',
    UPDATE: (id: string) => `/api/saved-searches/${id}`,
    DELETE: (id: string) => `/api/saved-searches/${id}`,
  },
  ADMIN: {
    STATS: '/api/admin/stats',
    USERS: '/api/admin/users',
    PROPERTIES: '/api/admin/properties',
    APPLICATIONS: '/api/admin/applications',
    REPORTS: '/api/admin/reports',
    USER_ACTION: (userId: string, action: string) => `/api/admin/users/${userId}/${action}`,
  },
  LANDLORD: {
    STATS: '/api/landlord/stats',
    PROPERTIES: '/api/landlord/properties',
    APPLICATIONS: '/api/landlord/applications',
    ANALYTICS: '/api/landlord/analytics',
    PROPERTY_ACTION: (id: string, action: string) => `/api/landlord/properties/${id}/${action}`,
    APPLICATION_ACTION: (id: string, action: string) => `/api/landlord/applications/${id}/${action}`,
  },
  AGENT: {
    STATS: '/api/agent/stats',
    PROPERTIES: '/api/agent/properties',
    APPLICATIONS: '/api/agent/applications',
    ANALYTICS: '/api/agent/analytics',
    PROPERTY_ACTION: (id: string, action: string) => `/api/agent/properties/${id}/${action}`,
  },
  RENTER: {
    STATS: '/api/renter/stats',
    SAVED_PROPERTIES: '/api/renter/saved-properties',
    APPLICATIONS: '/api/renter/applications',
    MESSAGES: '/api/renter/messages',
    SAVE_PROPERTY: (id: string) => `/api/renter/saved-properties/${id}`,
    UNSAVE_PROPERTY: (id: string) => `/api/renter/saved-properties/${id}`,
  },
} as const;

export const USER_ROLES = ['RENTER', 'LANDLORD', 'AGENT', 'ADMIN', 'STAFF'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PROPERTY_TYPES = [
  'APARTMENT',
  'HOUSE',
  'CONDO',
  'TOWNHOUSE',
  'STUDIO',
  'ROOM',
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const LISTING_TYPES = ['RENT', 'SALE'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const PROPERTY_STATUSES = [
  'DRAFT',
  'PUBLISHED',
  'RENTED',
  'SOLD',
  'ARCHIVED',
] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const APPLICATION_STATUSES = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'WITHDRAWN',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const PAYMENT_STATUSES = [
  'PENDING',
  'COMPLETED',
  'FAILED',
  'REFUNDED',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_TYPES = [
  'RENT',
  'DEPOSIT',
  'APPLICATION_FEE',
  'RENT_SCORE',
  'SUBSCRIPTION',
] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const PAYMENT_PROVIDERS = ['STRIPE', 'PAYSTACK', 'MONIFY', 'FLUTTERWAVE', 'MANUAL_TRANSFER'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_PROVIDER_LABELS: Record<PaymentProvider, string> = {
  STRIPE: 'Stripe (Card/Bank)',
  PAYSTACK: 'Paystack (Card/Bank/USSD)',
  MONIFY: 'Monify (Bank Transfer/Card)',
  FLUTTERWAVE: 'Flutterwave (Card/Bank/Mobile Money)',
  MANUAL_TRANSFER: 'Manual Bank Transfer',
} as const;

export const PAYMENT_PROVIDER_CURRENCIES: Record<PaymentProvider, string[]> = {
  STRIPE: ['USD', 'NGN', 'EUR', 'GBP'],
  PAYSTACK: ['NGN', 'USD', 'GHS', 'ZAR', 'KES'],
  MONIFY: ['NGN'],
  FLUTTERWAVE: ['NGN', 'USD', 'GHS', 'KES', 'UGX', 'RWF', 'TZS', 'ZAR', 'XOF', 'XAF'],
  MANUAL_TRANSFER: ['NGN'],
} as const;

export const DOCUMENT_TYPES = [
  'LEASE',
  'IDENTITY',
  'INCOME_PROOF',
  'BANK_STATEMENT',
  'REFERENCE',
  'INSURANCE',
  'OTHER',
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_CATEGORIES = [
  'PERSONAL',
  'PROPERTY',
  'APPLICATION',
  'LEGAL',
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const NOTIFICATION_TYPES = ['INFO', 'SUCCESS', 'WARNING', 'ERROR'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_CATEGORIES = [
  'MESSAGE',
  'APPLICATION',
  'PAYMENT',
  'DOCUMENT',
  'SYSTEM',
  'MARKETING',
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export const RENT_SCORE_BANDS = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'] as const;
export type RentScoreBand = (typeof RENT_SCORE_BANDS)[number];

export const MESSAGE_TYPES = ['TEXT', 'IMAGE', 'FILE', 'SYSTEM'] as const;
export type MessageType = (typeof MESSAGE_TYPES)[number];

export const CONVERSATION_CONTEXT_TYPES = [
  'PROPERTY',
  'APPLICATION',
  'SUPPORT',
  'GENERAL',
] as const;
export type ConversationContextType = (typeof CONVERSATION_CONTEXT_TYPES)[number];

export const ALERT_FREQUENCIES = ['INSTANT', 'DAILY', 'WEEKLY'] as const;
export type AlertFrequency = (typeof ALERT_FREQUENCIES)[number];

export const SORT_OPTIONS = [
  'price_asc',
  'price_desc',
  'newest',
  'oldest',
  'popularity',
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.pdf', '.doc', '.docx'],
} as const;

export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  PHONE_MAX_LENGTH: 20,
  BIO_MAX_LENGTH: 500,
  MESSAGE_MAX_LENGTH: 5000,
  PROPERTY_TITLE_MAX_LENGTH: 100,
  PROPERTY_DESCRIPTION_MAX_LENGTH: 5000,
} as const;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: '/',
} as const;

export const SESSION_COOKIE_NAME = 'rentsure_session';
export const REFRESH_TOKEN_COOKIE_NAME = 'rentsure_refresh';

export const CACHE_TAGS = {
  PROPERTIES: 'properties',
  PROPERTY: (id: string) => `property-${id}`,
  APPLICATIONS: 'applications',
  APPLICATION: (id: string) => `application-${id}`,
  CONVERSATIONS: 'conversations',
  CONVERSATION: (id: string) => `conversation-${id}`,
  NOTIFICATIONS: 'notifications',
  RENT_SCORE: 'rent-score',
  DOCUMENTS: 'documents',
  USER_PROFILE: 'user-profile',
  SAVED_SEARCHES: 'saved-searches',
} as const;

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}