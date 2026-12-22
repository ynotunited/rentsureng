'use client';

import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return stripePromise;
}

export interface PaymentIntentData {
  clientSecret: string;
  paymentIntentId: string;
}

export interface CreatePaymentIntentParams {
  amount: number;
  currency: string;
  type: 'RENT_SCORE' | 'APPLICATION_FEE' | 'DEPOSIT' | 'RENT' | 'SUBSCRIPTION';
  referenceId: string;
  referenceType: 'PROPERTY' | 'APPLICATION' | 'RENT_SCORE' | 'SUBSCRIPTION';
  metadata?: Record<string, string>;
}

export async function createPaymentIntent(params: CreatePaymentIntentParams): Promise<PaymentIntentData> {
  const response = await fetch('/api/payments/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || 'Failed to create payment intent');
  }

  return data.data;
}

export async function confirmPayment(
  stripe: Stripe,
  clientSecret: string,
  paymentMethodId?: string
) {
  if (paymentMethodId) {
    return stripe.confirmPayment({
      clientSecret,
      confirmParams: {
        payment_method: paymentMethodId,
      },
      redirect: 'if_required',
    });
  }

  return stripe.confirmPayment({
    clientSecret,
    redirect: 'if_required',
  });
}

export const RENT_SCORE_PACKAGES = {
  basic: {
    id: 'basic',
    name: 'Basic',
    price: 2900, // in cents
    priceDisplay: '$29',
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
    price: 4900,
    priceDisplay: '$49',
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
    price: 7900,
    priceDisplay: '$79',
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

export type RentScorePackageId = keyof typeof RENT_SCORE_PACKAGES;

export function getRentScorePackage(id: RentScorePackageId) {
  return RENT_SCORE_PACKAGES[id];
}

export function formatAmount(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}