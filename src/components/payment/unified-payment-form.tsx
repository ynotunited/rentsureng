'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, Loader2, CheckCircle, CreditCard, Smartphone, Building2 } from 'lucide-react';
import {
  initializePayment,
  verifyPayment,
  getPaystack,
  openPaystackPayment,
  getMonify,
  openMonifyPayment,
  getStripe,
  formatAmount,
  type UnifiedPaymentParams,
  type UnifiedPaymentResult,
  PaymentProvider,
} from '@/lib/payments/unified-payment';
import type { PaymentIntent } from '@stripe/stripe-js';

interface UnifiedPaymentFormProps {
  params: UnifiedPaymentParams;
  onSuccess: (provider: PaymentProvider, reference: string) => void;
  onError: (error: string) => void;
  onBack: () => void;
  submitButtonText?: string;
  className?: string;
}

export function UnifiedPaymentForm({
  params,
  onSuccess,
  onError,
  onBack,
  submitButtonText = 'Pay Now',
  className,
}: UnifiedPaymentFormProps) {
  const [paymentResult, setPaymentResult] = useState<UnifiedPaymentResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [providerReady, setProviderReady] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Initialize payment on mount
  useEffect(() => {
    async function initializePaymentFlow() {
      try {
        const result = await initializePayment(params);
        if (mountedRef.current) {
          setPaymentResult(result);
          setIsLoading(false);

          // For redirect-based providers, we might not need to wait for provider ready
          if (params.provider === 'STRIPE') {
            // Stripe needs the provider loaded
            const stripe = await getStripe();
            if (stripe && mountedRef.current) {
              setProviderReady(true);
            }
          } else if (params.provider === 'PAYSTACK') {
            const paystack = await getPaystack();
            if (paystack && mountedRef.current) {
              setProviderReady(true);
            }
          } else if (params.provider === 'MONIFY') {
            const monify = await getMonify();
            if (monify && mountedRef.current) {
              setProviderReady(true);
            }
          } else {
            setProviderReady(true);
          }
        }
      } catch (err) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : 'Failed to initialize payment');
          setIsLoading(false);
        }
      }
    }

    initializePaymentFlow();
  }, [params.amount, params.currency, params.type, params.referenceId, params.provider]);

  const handleSubmit = async () => {
    if (!paymentResult) return;

    setIsProcessing(true);
    setError(null);

    try {
      if (params.provider === 'STRIPE') {
        await handleStripePayment();
      } else if (params.provider === 'PAYSTACK') {
        await handlePaystackPayment();
      } else if (params.provider === 'MONIFY') {
        await handleMonifyPayment();
      } else if (params.provider === 'MANUAL_TRANSFER') {
        handleManualTransfer();
      } else {
        throw new Error(`Unsupported provider: ${params.provider}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed';
      setError(msg);
      onError(msg);
      setIsProcessing(false);
    }
  };

  const handleStripePayment = async () => {
    if (!paymentResult) return;
    const stripe = await getStripe();
    if (!stripe || !paymentResult.clientSecret) {
      throw new Error('Stripe not loaded');
    }

    const result = await stripe.confirmPayment({
      clientSecret: paymentResult.clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard/renter/rent-score?provider=stripe&success=true`,
      },
      redirect: 'always',
    });

    const stripeError = result.error;
    const paymentIntent = (result as { paymentIntent?: PaymentIntent }).paymentIntent;

    if (stripeError) {
      throw new Error(stripeError.message || 'Payment failed');
    }

    if (paymentIntent?.status === 'succeeded' || paymentIntent?.status === 'processing') {
      onSuccess('STRIPE', paymentIntent.id);
    }
  };

  const handlePaystackPayment = async () => {
    if (!paymentResult) return;
    const paystack = await getPaystack();
    if (!paystack || !paymentResult.accessCode) {
      throw new Error('Paystack not loaded');
    }

    // Paystack uses a popup/iframe - we open it and wait for callback
    return new Promise<void>((resolve, reject) => {
      openPaystackPayment(paystack, {
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
        email: params.metadata?.email || '',
        amount: params.amount,
        currency: params.currency,
        reference: paymentResult.reference!,
        callbackUrl: `${window.location.origin}/dashboard/renter/rent-score?provider=paystack&success=true`,
        channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
        metadata: params.metadata,
        onSuccess: async (reference: string) => {
          // Verify on server
          try {
            const verification = await verifyPayment('PAYSTACK', reference);
            if (verification.success && verification.status === 'success') {
              onSuccess('PAYSTACK', reference);
              resolve();
            } else {
              reject(new Error('Payment verification failed'));
            }
          } catch {
            reject(new Error('Payment verification failed'));
          }
        },
        onClose: () => {
          reject(new Error('Payment cancelled'));
        },
      });
    });
  };

  const handleMonifyPayment = async () => {
    if (!paymentResult) return;
    const monify = await getMonify();
    if (!monify || !paymentResult.checkoutUrl) {
      throw new Error('Monify not loaded');
    }

    return new Promise<void>((resolve, reject) => {
      openMonifyPayment(monify, {
        apiKey: process.env.NEXT_PUBLIC_MONIFY_API_KEY!,
        contractCode: process.env.NEXT_PUBLIC_MONIFY_CONTRACT_CODE!,
        amount: params.amount,
        currency: params.currency,
        customerName: params.metadata?.customerName || '',
        customerEmail: params.metadata?.customerEmail || '',
        paymentReference: paymentResult.reference!,
        paymentDescription: `${params.type} - ${params.referenceType}`,
        redirectUrl: `${window.location.origin}/dashboard/renter/rent-score?provider=monify&success=true`,
        paymentMethods: ['CARD', 'ACCOUNT_TRANSFER', 'USSD'],
        metadata: params.metadata,
        onComplete: async (response: any) => {
          try {
            const transactionRef = response.transactionReference || paymentResult.transactionReference;
            const verification = await verifyPayment('MONIFY', transactionRef!);
            if (verification.success && verification.status === 'SUCCESSFUL') {
              onSuccess('MONIFY', transactionRef!);
              resolve();
            } else {
              reject(new Error('Payment verification failed'));
            }
          } catch {
            reject(new Error('Payment verification failed'));
          }
        },
        onClose: () => {
          reject(new Error('Payment cancelled'));
        },
      });
    });
  };

  const handleManualTransfer = () => {
    if (!paymentResult) return;
    // For manual transfer, we just show bank details and mark as pending
    // The actual verification happens admin-side
    onSuccess('MANUAL_TRANSFER', paymentResult.reference!);
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Payment</CardTitle>
          <CardDescription>Initializing payment...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="min-h-[200px] flex items-center justify-center">
            <div className="animate-bounce flex items-center justify-center text-slate-300">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading payment...
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!paymentResult) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Payment Error</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error || 'Failed to load payment form'}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Render provider-specific payment UI
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Complete Your Payment</CardTitle>
        <CardDescription>
          {params.provider === 'STRIPE' && 'Secure payment via Stripe'}
          {params.provider === 'PAYSTACK' && 'Secure payment via Paystack'}
          {params.provider === 'MONIFY' && 'Secure payment via Monify'}
          {params.provider === 'MANUAL_TRANSFER' && 'Manual bank transfer'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-slate-50 rounded-xl">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-slate-900">{params.metadata?.packageName || params.type}</p>
              <p className="text-sm text-slate-500">
                {params.provider === 'STRIPE' && <CreditCard className="w-4 h-4 inline mr-1" />}
                {params.provider === 'PAYSTACK' && <Smartphone className="w-4 h-4 inline mr-1" />}
                {params.provider === 'MONIFY' && <Building2 className="w-4 h-4 inline mr-1" />}
                {params.provider === 'MANUAL_TRANSFER' && <Building2 className="w-4 h-4 inline mr-1" />}
                {params.provider} • {formatAmount(params.amount, params.currency, params.provider)}
              </p>
            </div>
          </div>
        </div>

        {params.provider === 'STRIPE' && paymentResult.clientSecret && (
          <StripePaymentElement
            clientSecret={paymentResult.clientSecret}
            isProcessing={isProcessing}
            onSuccess={handleStripePayment}
            onError={onError}
          />
        )}

        {params.provider === 'PAYSTACK' && (
          <PaystackPaymentButton
            isProcessing={isProcessing}
            onClick={handleSubmit}
            submitButtonText={submitButtonText}
            error={error}
          />
        )}

        {params.provider === 'MONIFY' && (
          <MonifyPaymentButton
            isProcessing={isProcessing}
            onClick={handleSubmit}
            submitButtonText={submitButtonText}
            error={error}
          />
        )}

        {params.provider === 'MANUAL_TRANSFER' && (
          <ManualTransferDetails
            reference={paymentResult.reference!}
            amount={params.amount}
            currency={params.currency}
            onContinue={handleSubmit}
            isProcessing={isProcessing}
          />
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <Button variant="ghost" className="w-full" onClick={onBack} disabled={isProcessing}>
          Back to Payment Methods
        </Button>
      </CardContent>
    </Card>
  );
}

// Stripe Payment Element Component
function StripePaymentElement({
  clientSecret,
  isProcessing,
  onSuccess,
  onError,
}: {
  clientSecret: string;
  isProcessing: boolean;
  onSuccess: () => Promise<void>;
  onError: (error: string) => void;
}) {
  const [stripe, setStripe] = useState<any>(null);
  const [elements, setElements] = useState<any>(null);

  useEffect(() => {
    getStripe().then(setStripe);
  }, []);

  useEffect(() => {
    if (!stripe || !clientSecret) return;

    stripe.elements({ clientSecret }).then((elementsInstance: any) => {
      setElements(elementsInstance);
      const paymentElement = elementsInstance.create('payment');
      paymentElement.mount('#payment-element');
    });
  }, [stripe, clientSecret]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    try {
      await onSuccess();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div id="payment-element" className="min-h-[200px] border border-border rounded-xl p-4" />
      <Button
        type="submit"
        className="w-full"
        disabled={isProcessing || !stripe}
      >
        {isProcessing ? 'Processing...' : 'Pay Now'}
      </Button>
    </form>
  );
}

// Paystack Payment Button
function PaystackPaymentButton({
  isProcessing,
  onClick,
  submitButtonText,
  error,
}: {
  isProcessing: boolean;
  onClick: () => Promise<void>;
  submitButtonText: string;
  error: string | null;
}) {
  const handleClick = async () => {
    try {
      await onClick();
    } catch (err) {
      // Error handled by parent
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="font-medium text-green-800">Paystack Payment</p>
            <p className="text-sm text-green-600">Supports cards, bank transfer, USSD, mobile money</p>
          </div>
        </div>
      </div>
      <Button
        type="button"
        className="w-full"
        disabled={isProcessing}
        onClick={handleClick}
      >
        {isProcessing ? 'Opening Paystack...' : submitButtonText}
      </Button>
    </div>
  );
}

// Monify Payment Button
function MonifyPaymentButton({
  isProcessing,
  onClick,
  submitButtonText,
  error,
}: {
  isProcessing: boolean;
  onClick: () => Promise<void>;
  submitButtonText: string;
  error: string | null;
}) {
  const handleClick = async () => {
    try {
      await onClick();
    } catch (err) {
      // Error handled by parent
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-blue-800">Monify Payment</p>
            <p className="text-sm text-blue-600">Bank transfer, card payments, USSD</p>
          </div>
        </div>
      </div>
      <Button
        type="button"
        className="w-full"
        disabled={isProcessing}
        onClick={handleClick}
      >
        {isProcessing ? 'Opening Monify...' : submitButtonText}
      </Button>
    </div>
  );
}

// Manual Transfer Details
function ManualTransferDetails({
  reference,
  amount,
  currency,
  onContinue,
  isProcessing,
}: {
  reference: string;
  amount: number;
  currency: string;
  onContinue: () => void;
  isProcessing: boolean;
}) {
  // Format amount for display
  const displayAmount = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100);

  return (
    <div className="space-y-4">
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="font-medium text-amber-800">Manual Bank Transfer</p>
            <p className="text-sm text-amber-600">Transfer to the account below and click continue</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-border">
        <h4 className="font-medium text-slate-900">Bank Account Details</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Bank Name</p>
            <p className="font-mono text-slate-900">RentSure Trust Bank</p>
          </div>
          <div>
            <p className="text-slate-500">Account Name</p>
            <p className="font-mono text-slate-900">RentSure NGN Collections</p>
          </div>
          <div>
            <p className="text-slate-500">Account Number</p>
            <p className="font-mono text-slate-900">0123456789</p>
          </div>
          <div>
            <p className="text-slate-500">Reference</p>
            <p className="font-mono text-slate-900 bg-white px-2 py-1 rounded">{reference}</p>
          </div>
          <div className="col-span-2">
            <p className="text-slate-500">Amount</p>
            <p className="font-bold text-xl text-slate-900">{displayAmount}</p>
          </div>
        </div>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 text-sm">
        <p className="font-medium">Important:</p>
        <ul className="list-disc list-inside mt-1 space-y-1">
          <li>Include the reference <strong>{reference}</strong> in your transfer narration</li>
          <li>Transfers typically reflect within 5-30 minutes</li>
          <li>Your payment will be verified manually by our team</li>
          <li>You'll receive a confirmation email once verified</li>
        </ul>
      </div>

      <Button
        type="button"
        className="w-full"
        disabled={isProcessing}
        onClick={onContinue}
      >
        {isProcessing ? 'Verifying...' : 'I\'ve Made the Transfer'}
      </Button>
    </div>
  );
}