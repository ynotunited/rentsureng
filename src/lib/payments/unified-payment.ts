'use client';

import { PaymentProvider } from '@/types';
import { PAYMENT_PROVIDER_LABELS, PAYMENT_PROVIDER_CURRENCIES } from '@/lib/constants';
import { getStripe, CreatePaymentIntentParams, RENT_SCORE_PACKAGES } from '@/lib/stripe/client';
import { getPaystack, createPaystackPayment, verifyPaystackPayment, CreatePaystackPaymentParams, RENT_SCORE_PACKAGES_NGN, formatAmountNGN } from '@/lib/paystack/client';
import { getMonify, createMonifyPayment, verifyMonifyPayment, CreateMonifyPaymentParams, RENT_SCORE_PACKAGES_NGN_MONIFY } from '@/lib/monify/client';

export interface UnifiedPaymentParams {
  amount: number;
  currency: string;
  type: 'RENT_SCORE' | 'APPLICATION_FEE' | 'DEPOSIT' | 'RENT' | 'SUBSCRIPTION';
  referenceId: string;
  referenceType: 'PROPERTY' | 'APPLICATION' | 'RENT_SCORE' | 'SUBSCRIPTION';
  metadata?: Record<string, string>;
  customerEmail?: string;
  customerName?: string;
  provider: PaymentProvider;
}

export interface UnifiedPaymentResult {
  provider: PaymentProvider;
  clientSecret?: string; // Stripe
  paymentIntentId?: string; // Stripe
  reference?: string; // Paystack/Monify
  accessCode?: string; // Paystack
  authorizationUrl?: string; // Paystack
  checkoutUrl?: string; // Monify
  transactionReference?: string; // Monify
}

export interface PaymentProviderConfig {
  id: PaymentProvider;
  label: string;
  supportedCurrencies: string[];
  icon: string;
  description: string;
}

export const PAYMENT_PROVIDER_CONFIGS: PaymentProviderConfig[] = [
  {
    id: 'STRIPE',
    label: PAYMENT_PROVIDER_LABELS.STRIPE,
    supportedCurrencies: PAYMENT_PROVIDER_CURRENCIES.STRIPE,
    icon: '💳',
    description: 'International cards, Apple Pay, Google Pay',
  },
  {
    id: 'PAYSTACK',
    label: PAYMENT_PROVIDER_LABELS.PAYSTACK,
    supportedCurrencies: PAYMENT_PROVIDER_CURRENCIES.PAYSTACK,
    icon: '🇳🇬',
    description: 'Nigerian cards, bank transfer, USSD, mobile money',
  },
  {
    id: 'MONIFY',
    label: PAYMENT_PROVIDER_LABELS.MONIFY,
    supportedCurrencies: PAYMENT_PROVIDER_CURRENCIES.MONIFY,
    icon: '🏦',
    description: 'Bank transfer, card payments, USSD',
  },
  {
    id: 'FLUTTERWAVE',
    label: PAYMENT_PROVIDER_LABELS.FLUTTERWAVE,
    supportedCurrencies: PAYMENT_PROVIDER_CURRENCIES.FLUTTERWAVE,
    icon: '🌍',
    description: 'Cards, bank transfer, mobile money across Africa',
  },
  {
    id: 'MANUAL_TRANSFER',
    label: PAYMENT_PROVIDER_LABELS.MANUAL_TRANSFER,
    supportedCurrencies: PAYMENT_PROVIDER_CURRENCIES.MANUAL_TRANSFER,
    icon: '🏛️',
    description: 'Manual bank transfer with verification',
  },
];

export function getPaymentProviderConfig(provider: PaymentProvider): PaymentProviderConfig {
  return PAYMENT_PROVIDER_CONFIGS.find(p => p.id === provider) || PAYMENT_PROVIDER_CONFIGS[0];
}

export function getAvailableProviders(currency: string = 'NGN'): PaymentProviderConfig[] {
  return PAYMENT_PROVIDER_CONFIGS.filter(p => p.supportedCurrencies.includes(currency));
}

export function getRentScorePackages(currency: string = 'USD') {
  if (currency === 'NGN') {
    return RENT_SCORE_PACKAGES_NGN;
  }
  return RENT_SCORE_PACKAGES;
}

export function getRentScorePackage(currency: string, packageId: string) {
  const packages = getRentScorePackages(currency);
  return packages[packageId as keyof typeof packages];
}

export async function initializePayment(
  params: UnifiedPaymentParams
): Promise<UnifiedPaymentResult> {
  const { provider, ...restParams } = params;

  switch (provider) {
    case 'STRIPE': {
      const stripeParams: CreatePaymentIntentParams = {
        amount: restParams.amount,
        currency: restParams.currency.toLowerCase(),
        type: restParams.type,
        referenceId: restParams.referenceId,
        referenceType: restParams.referenceType,
        metadata: restParams.metadata,
      };

      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stripeParams),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create Stripe payment intent');
      }

      return {
        provider: 'STRIPE',
        clientSecret: data.data.clientSecret,
        paymentIntentId: data.data.paymentIntentId,
      };
    }

    case 'PAYSTACK': {
      const paystackParams: CreatePaystackPaymentParams = {
        amount: restParams.amount,
        currency: restParams.currency,
        email: restParams.customerEmail || '',
        type: restParams.type,
        referenceId: restParams.referenceId,
        referenceType: restParams.referenceType,
        metadata: restParams.metadata,
        callbackUrl: `${window.location.origin}/dashboard/renter/rent-score?provider=paystack&success=true`,
        channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
      };

      const data = await createPaystackPayment(paystackParams);

      return {
        provider: 'PAYSTACK',
        reference: data.reference,
        accessCode: data.accessCode,
        authorizationUrl: data.authorizationUrl,
      };
    }

    case 'MONIFY': {
      const monifyParams: CreateMonifyPaymentParams = {
        amount: restParams.amount,
        currency: restParams.currency,
        customerName: restParams.customerName || '',
        customerEmail: restParams.customerEmail || '',
        paymentReference: restParams.referenceId,
        paymentDescription: `${restParams.type} - ${restParams.referenceType}`,
        type: restParams.type,
        referenceId: restParams.referenceId,
        referenceType: restParams.referenceType,
        metadata: restParams.metadata,
        redirectUrl: `${window.location.origin}/dashboard/renter/rent-score?provider=monify&success=true`,
        paymentMethods: ['CARD', 'ACCOUNT_TRANSFER', 'USSD'],
      };

      const data = await createMonifyPayment(monifyParams);

      return {
        provider: 'MONIFY',
        reference: data.transactionReference,
        checkoutUrl: data.checkoutUrl,
        transactionReference: data.transactionReference,
      };
    }

    case 'FLUTTERWAVE':
      // TODO: Implement Flutterwave
      throw new Error('Flutterwave payment provider not yet implemented');

    case 'MANUAL_TRANSFER':
      // For manual transfer, we just create a payment record with pending status
      // The user will be shown bank details to transfer to
      return {
        provider: 'MANUAL_TRANSFER',
        reference: `MANUAL_${Date.now()}`,
      };

    default:
      throw new Error(`Unsupported payment provider: ${provider}`);
  }
}

export async function verifyPayment(
  provider: PaymentProvider,
  reference: string
): Promise<{ success: boolean; status: string; data?: any }> {
  switch (provider) {
    case 'STRIPE': {
      const response = await fetch(`/api/payments/verify?provider=stripe&paymentIntentId=${reference}`);
      const data = await response.json();
      return { success: data.success, status: data.data?.status || 'unknown', data: data.data };
    }

    case 'PAYSTACK': {
      const data = await verifyPaystackPayment(reference);
      return {
        success: data.status,
        status: data.data.status,
        data: data.data,
      };
    }

    case 'MONIFY': {
      const data = await verifyMonifyPayment(reference);
      return {
        success: data.requestSuccessful,
        status: data.responseBody.status,
        data: data.responseBody,
      };
    }

    case 'FLUTTERWAVE':
      throw new Error('Flutterwave verification not yet implemented');

    case 'MANUAL_TRANSFER':
      // Manual transfer requires admin verification
      return { success: false, status: 'PENDING_VERIFICATION' };

    default:
      throw new Error(`Unsupported payment provider: ${provider}`);
  }
}

export function formatAmount(amount: number, currency: string, provider: PaymentProvider): string {
  if (currency === 'NGN' && (provider === 'PAYSTACK' || provider === 'MONIFY')) {
    return formatAmountNGN(amount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / (currency === 'NGN' ? 100 : 100));
}

// Re-export Paystack and Monify functions for convenience
export { getPaystack, createPaystackPayment, verifyPaystackPayment, openPaystackPayment } from '@/lib/paystack/client';
export { getMonify, createMonifyPayment, verifyMonifyPayment, openMonifyPayment } from '@/lib/monify/client';
export { getStripe } from '@/lib/stripe/client';

export type { PaymentProvider } from '@/types';