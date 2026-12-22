'use client';

import { loadScript } from './utils';

let paystackPromise: Promise<any> | null = null;

export function getPaystack(): Promise<any> {
  if (!paystackPromise) {
    paystackPromise = loadPaystack();
  }
  return paystackPromise;
}

async function loadPaystack(): Promise<any> {
  // Paystack inline JS loads as a global `PaystackPop` object
  if (typeof window !== 'undefined' && (window as any).PaystackPop) {
    return (window as any).PaystackPop;
  }

  await loadScript('https://js.paystack.co/v1/inline.js');

  if (typeof window !== 'undefined' && (window as any).PaystackPop) {
    return (window as any).PaystackPop;
  }

  throw new Error('Paystack failed to load');
}

export interface PaystackPaymentData {
  reference: string;
  accessCode: string;
  authorizationUrl: string;
}

export interface CreatePaystackPaymentParams {
  amount: number; // in kobo (smallest currency unit)
  currency: string; // NGN, USD, GHS, ZAR, KES
  email: string;
  type: 'RENT_SCORE' | 'APPLICATION_FEE' | 'DEPOSIT' | 'RENT' | 'SUBSCRIPTION';
  referenceId: string;
  referenceType: 'PROPERTY' | 'APPLICATION' | 'RENT_SCORE' | 'SUBSCRIPTION';
  metadata?: Record<string, string>;
  callbackUrl?: string;
  channels?: string[]; // ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']
}

export async function createPaystackPayment(
  params: CreatePaystackPaymentParams
): Promise<PaystackPaymentData> {
  const response = await fetch('/api/payments/paystack/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to initialize Paystack payment');
  }

  return data.data;
}

export interface PaystackVerifyResponse {
  status: boolean;
  data: {
    reference: string;
    amount: number;
    currency: string;
    status: string;
    gatewayResponse: string;
    paidAt: string;
    channel: string;
    ipAddress: string;
    metadata: Record<string, unknown>;
    customer: {
      email: string;
      id: number;
    };
    authorization: {
      authorizationCode: string;
      bin: string;
      last4: string;
      expMonth: string;
      expYear: string;
      channel: string;
      cardType: string;
      bank: string;
      countryCode: string;
      brand: string;
      reusable: boolean;
      signature: string;
    };
  };
}

export async function verifyPaystackPayment(reference: string): Promise<PaystackVerifyResponse> {
  const response = await fetch(`/api/payments/paystack/verify?reference=${reference}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to verify Paystack payment');
  }

  return data.data;
}

export function openPaystackPayment(
  paystack: any,
  params: {
    key: string; // public key
    email: string;
    amount: number;
    currency: string;
    reference: string;
    callbackUrl?: string;
    channels?: string[];
    metadata?: Record<string, unknown>;
    onSuccess: (reference: string) => void;
    onClose: () => void;
  }
) {
  const handler = paystack.setup({
    key: params.key,
    email: params.email,
    amount: params.amount,
    currency: params.currency,
    reference: params.reference,
    callback: function (response: any) {
      // This is called after successful payment
      // We still need to verify on the server
      params.onSuccess(response.reference);
    },
    onClose: function () {
      params.onClose();
    },
    channels: params.channels,
    metadata: params.metadata,
  });

  handler.openIframe();
}

export const RENT_SCORE_PACKAGES_NGN = {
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

export type RentScorePackageId = keyof typeof RENT_SCORE_PACKAGES_NGN;

export function getRentScorePackageNGN(id: RentScorePackageId) {
  return RENT_SCORE_PACKAGES_NGN[id];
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