'use client';

import { loadScript } from './utils';

let monifyPromise: Promise<any> | null = null;

export function getMonify(): Promise<any> {
  if (!monifyPromise) {
    monifyPromise = loadMonify();
  }
  return monifyPromise;
}

async function loadMonify(): Promise<any> {
  // Monify SDK loads as a global Monify object
  if (typeof window !== 'undefined' && (window as any).Monify) {
    return (window as any).Monify;
  }

  await loadScript('https://sdk.monify.com/v1/monify.js');

  if (typeof window !== 'undefined' && (window as any).Monify) {
    return (window as any).Monify;
  }

  throw new Error('Monify failed to load');
}

export interface MonifyPaymentData {
  transactionReference: string;
  checkoutUrl: string;
  authorizationUrl: string;
}

export interface CreateMonifyPaymentParams {
  amount: number; // in kobo
  currency: string; // NGN
  customerName: string;
  customerEmail: string;
  paymentReference: string;
  paymentDescription: string;
  type: 'RENT_SCORE' | 'APPLICATION_FEE' | 'DEPOSIT' | 'RENT' | 'SUBSCRIPTION';
  referenceId: string;
  referenceType: 'PROPERTY' | 'APPLICATION' | 'RENT_SCORE' | 'SUBSCRIPTION';
  metadata?: Record<string, string>;
  redirectUrl?: string;
  paymentMethods?: string[]; // ['CARD', 'ACCOUNT_TRANSFER', 'USSD']
  incomeSplitConfig?: Array<{
    subAccountCode: string;
    feePercentage: number;
    splitAmount?: number;
  }>;
}

export async function createMonifyPayment(
  params: CreateMonifyPaymentParams
): Promise<MonifyPaymentData> {
  const response = await fetch('/api/payments/monify/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to initialize Monify payment');
  }

  return data.data;
}

export interface MonifyVerifyResponse {
  requestSuccessful: boolean;
  responseMessage: string;
  responseCode: string;
  responseBody: {
    transactionReference: string;
    amount: number;
    currency: string;
    paymentReference: string;
    paymentDescription: string;
    status: string;
    paymentMethod: string;
    paidOn: string;
    customer: {
      name: string;
      email: string;
    };
    metadata: Record<string, unknown>;
    settlementAmount: number;
    appFee: number;
  };
}

export async function verifyMonifyPayment(transactionReference: string): Promise<MonifyVerifyResponse> {
  const response = await fetch(`/api/payments/monify/verify?transactionReference=${transactionReference}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to verify Monify payment');
  }

  return data.data;
}

export function openMonifyPayment(
  monify: any,
  params: {
    apiKey: string;
    contractCode: string;
    amount: number;
    currency: string;
    customerName: string;
    customerEmail: string;
    paymentReference: string;
    paymentDescription: string;
    redirectUrl: string;
    paymentMethods?: string[];
    metadata?: Record<string, unknown>;
    incomeSplitConfig?: Array<{
      subAccountCode: string;
      feePercentage: number;
      splitAmount?: number;
    }>;
    onComplete: (response: any) => void;
    onClose: () => void;
  }
) {
  const config = {
    apiKey: params.apiKey,
    contractCode: params.contractCode,
    amount: params.amount,
    currency: params.currency,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    paymentReference: params.paymentReference,
    paymentDescription: params.paymentDescription,
    redirectUrl: params.redirectUrl,
    paymentMethods: params.paymentMethods || ['CARD', 'ACCOUNT_TRANSFER'],
    metadata: params.metadata,
    incomeSplitConfig: params.incomeSplitConfig,
    onComplete: params.onComplete,
    onClose: params.onClose,
  };

  monify.initialize(config);
  monify.open();
}

export const RENT_SCORE_PACKAGES_NGN_MONIFY = {
  basic: {
    id: 'basic',
    name: 'Basic',
    price: 1500000, // in kobo (₦15,000)
    priceDisplay: '₦15,000',
    durationDays: 30,
    features: [
      'Credit score verification',
      'Income verification',
      'Rental history check',
      'Valid for 30 days',
    ],
    maxShares: 3,
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 2500000, // ₦25,000
    priceDisplay: '₦25,000',
    durationDays: 60,
    features: [
      'Everything in Basic',
      'Background check',
      'Employment verification',
      'Priority support',
      'Valid for 60 days',
    ],
    maxShares: 10,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 4000000, // ₦40,000
    priceDisplay: '₦40,000',
    durationDays: 90,
    features: [
      'Everything in Premium',
      'Identity verification',
      'Bank statement analysis',
      'Detailed credit report',
      'Valid for 90 days',
      'Share with unlimited applications',
    ],
    maxShares: -1, // unlimited
  },
} as const;

export type RentScorePackageId = keyof typeof RENT_SCORE_PACKAGES_NGN_MONIFY;

export function getRentScorePackageMonify(id: RentScorePackageId) {
  return RENT_SCORE_PACKAGES_NGN_MONIFY[id];
}

export function formatAmountNGN(amount: number): string {
  // amount is in kobo
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100);
}