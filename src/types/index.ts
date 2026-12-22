export type PaymentProvider = 'STRIPE' | 'PAYSTACK' | 'MONIFY' | 'FLUTTERWAVE' | 'MANUAL_TRANSFER';

export type UserRole = 'RENTER' | 'LANDLORD' | 'AGENT' | 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  propertyType: 'APARTMENT' | 'HOUSE' | 'CONDO' | 'TOWNHOUSE' | 'STUDIO' | 'ROOM';
  listingType: 'RENT' | 'SALE';
  price: number;
  currency: string;
  bedrooms: number;
  bathrooms: number;
  squareFeet?: number;
  availableFrom: Date;
  availableTo?: Date;
  features: string[];
  amenities?: string[];
  neighborhood?: string;
  yearBuilt?: number;
  parkingSpaces?: number;
  images: PropertyImage[];
  landlordId: string;
  landlord?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
  agentId?: string;
  agent?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
  status: 'DRAFT' | 'PUBLISHED' | 'RENTED' | 'SOLD' | 'ARCHIVED';
  views: number;
  favorites: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertyImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  order: number;
}

export interface RentScore {
  id: string;
  userId: string;
  score: number;
  maxScore: number;
  band: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  factors: RentScoreFactor[];
  reportUrl?: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface RentScoreFactor {
  name: string;
  score: number;
  maxScore: number;
  weight: number;
  description: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  attachments: MessageAttachment[];
  readAt?: Date;
  createdAt: Date;
}

export interface MessageAttachment {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
}

export interface Conversation {
  id: string;
  subject: string;
  participants: ConversationParticipant[];
  lastMessage?: Message;
  unreadCount: number;
  contextType?: 'PROPERTY' | 'APPLICATION' | 'SUPPORT' | 'GENERAL';
  contextId?: string;
  contextLabel?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationParticipant {
  id: string;
  userId: string;
  displayName: string;
  role: UserRole;
  avatar?: string;
  readThrough?: number;
  archivedAt?: Date;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  category: 'MESSAGE' | 'APPLICATION' | 'PAYMENT' | 'DOCUMENT' | 'SYSTEM' | 'MARKETING';
  ctaPath?: string;
  ctaLabel?: string;
  readAt?: Date;
  createdAt: Date;
}

export interface Application {
  id: string;
  propertyId: string;
  renterId: string;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  moveInDate: Date;
  monthlyIncome: number;
  employmentStatus: string;
  employerName?: string;
  references: Reference[];
  documents: ApplicationDocument[];
  rentScoreId?: string;
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reference {
  name: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface ApplicationDocument {
  id: string;
  name: string;
  type: 'IDENTITY' | 'INCOME_PROOF' | 'BANK_STATEMENT' | 'REFERENCE_LETTER' | 'OTHER';
  url: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: Date;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  type: 'RENT' | 'DEPOSIT' | 'APPLICATION_FEE' | 'RENT_SCORE' | 'SUBSCRIPTION';
  provider: PaymentProvider;
  referenceId?: string;
  referenceType?: 'PROPERTY' | 'APPLICATION' | 'RENT_SCORE' | 'SUBSCRIPTION';
  stripePaymentIntentId?: string;
  paystackReference?: string;
  monifyReference?: string;
  gatewayReference?: string;
  checkoutUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  completedAt?: Date;
  paidAt?: Date;
}

export interface Document {
  id: string;
  userId: string;
  name: string;
  type: 'LEASE' | 'IDENTITY' | 'INCOME_PROOF' | 'BANK_STATEMENT' | 'REFERENCE' | 'INSURANCE' | 'OTHER';
  category: 'PERSONAL' | 'PROPERTY' | 'APPLICATION' | 'LEGAL';
  url: string;
  fileSize: number;
  mimeType: string;
  expiresAt?: Date;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: PropertyFilters;
  alertFrequency: 'INSTANT' | 'DAILY' | 'WEEKLY';
  isActive: boolean;
  lastAlertAt?: Date;
  createdAt: Date;
}

export interface PropertyFilters {
  query?: string;
  city?: string;
  state?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  maxBedrooms?: number;
  minBathrooms?: number;
  maxBathrooms?: number;
  propertyTypes?: Property['propertyType'][];
  listingType?: Property['listingType'];
  availableFrom?: Date;
  availableTo?: Date;
  features?: string[];
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'oldest' | 'popularity';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface FormFieldError {
  field: string;
  message: string;
}

export interface ValidationError extends Error {
  errors: FormFieldError[];
}