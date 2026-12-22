'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PaymentProviderSelector } from '@/components/payment/provider-selector';
import { UnifiedPaymentForm } from '@/components/payment/unified-payment-form';
import { initializePayment, verifyPayment, PAYMENT_PROVIDER_CONFIGS, PaymentProvider, getRentScorePackages } from '@/lib/payments/unified-payment';
import { API_ROUTES } from '@/lib/constants';

interface RentScore {
  id: string;
  score: number;
  status: string;
  purchasedAt: Date;
  expiresAt?: Date;
  packageType: string;
  sharedWith: Array<{
    id: string;
    applicationId: string;
    propertyTitle: string;
    sharedAt: Date;
  }>;
}

export default function RentScorePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [rentScore, setRentScore] = useState<RentScore | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseStep, setPurchaseStep] = useState<'select' | 'provider' | 'payment' | 'complete'>('select');
  const [selectedPackage, setSelectedPackage] = useState<'basic' | 'premium' | 'pro'>('basic');
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>('STRIPE');
  const [shareApplicationId, setShareApplicationId] = useState('');
  const [applications, setApplications] = useState<Array<{
    id: string;
    propertyTitle: string;
    status: string;
  }>>([]);
  const [paymentParams, setPaymentParams] = useState<any>(null);

  // Check for success return from any provider
  useEffect(() => {
    const success = searchParams.get('success');
    const provider = searchParams.get('provider') as PaymentProvider | null;

    if (success === 'true') {
      setPurchaseStep('complete');
      setTimeout(() => {
        loadRentScore();
        setPurchaseStep('select');
        router.replace('/app/dashboard/renter/rent-score');
      }, 2000);
    }
  }, [searchParams, router]);

  useEffect(() => {
    loadRentScore();
    loadApplications();
  }, []);

  const loadRentScore = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        id: string;
        score: number;
        status: string;
        purchasedAt: string;
        expiresAt?: string;
        packageType: string;
        sharedWith: Array<{
          id: string;
          applicationId: string;
          propertyTitle: string;
          sharedAt: string;
        }>;
      }>(API_ROUTES.RENT_SCORE.GET);

      if (response.success && response.data) {
        setRentScore({
          ...response.data,
          purchasedAt: new Date(response.data.purchasedAt),
          expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined,
          sharedWith: response.data.sharedWith.map(s => ({
            ...s,
            sharedAt: new Date(s.sharedAt),
          })),
        });
      } else if (response.error?.includes('not found')) {
        setRentScore(null);
      } else {
        setError(response.error || 'Failed to load rent score');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      const response = await api.get<{
        items: Array<{
          id: string;
          propertyTitle: string;
          status: string;
        }>;
      }>(API_ROUTES.APPLICATIONS.LIST);

      if (response.success && response.data) {
        setApplications(response.data.items.filter((a: any) =>
          ['SUBMITTED', 'UNDER_REVIEW'].includes(a.status)
        ));
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    }
  };

  const handlePurchaseInit = async () => {
    setIsPurchasing(true);
    setError(null);

    try {
      // Determine currency based on provider
      const packages = getRentScorePackages(selectedProvider === 'STRIPE' ? 'USD' : 'NGN');
      const pkg = packages[selectedPackage];

      const params = {
        amount: pkg.price,
        currency: selectedProvider === 'STRIPE' ? 'USD' : 'NGN',
        type: 'RENT_SCORE' as const,
        referenceId: selectedPackage,
        referenceType: 'RENT_SCORE' as const,
        metadata: {
          package: selectedPackage,
          packageName: pkg.name,
          email: '', // Will be filled from user profile
          customerName: '', // Will be filled from user profile
        },
        provider: selectedProvider,
        customerEmail: '', // Will be filled from user profile
        customerName: '', // Will be filled from user profile
      };

      setPaymentParams(params);
      setPurchaseStep('payment');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize payment');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleProviderSelect = (provider: PaymentProvider) => {
    setSelectedProvider(provider);
    setPurchaseStep('payment');
  };

  const handleBackToProviderSelect = () => {
    setPurchaseStep('provider');
    setPaymentParams(null);
  };

  const handleBackToPackageSelect = () => {
    setPurchaseStep('select');
    setPaymentParams(null);
  };

  const handlePaymentSuccess = (provider: PaymentProvider, reference: string) => {
    setPurchaseStep('complete');
    setTimeout(() => {
      loadRentScore();
      setPurchaseStep('select');
      setPaymentParams(null);
    }, 2000);
  };

  const handlePaymentError = (err: string) => {
    setError(err);
  };

  const handleShare = async () => {
    if (!shareApplicationId || !rentScore) return;

    try {
      const response = await api.post(API_ROUTES.RENT_SCORE.SHARE, {
        rentScoreId: rentScore.id,
        applicationId: shareApplicationId,
      });

      if (response.success) {
        setShareApplicationId('');
        loadRentScore();
      } else {
        setError(response.error || 'Failed to share rent score');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleRefresh = async () => {
    if (!rentScore) return;

    try {
      const response = await api.post(API_ROUTES.RENT_SCORE.REFRESH);
      if (response.success) {
        loadRentScore();
      } else {
        setError(response.error || 'Failed to refresh rent score');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  if (isLoading) {
    return (
      <MainLayout title="Rent Score" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Get packages for current provider
  const currency = selectedProvider === 'STRIPE' ? 'USD' : 'NGN';
  const packages = getRentScorePackages(currency);

  return (
    <MainLayout title="Rent Score" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-2xl font-bold text-slate-900">Rent Score</h1>
            <p className="text-slate-500 mt-1">Your rental credibility score for faster approvals</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Current Rent Score */}
          {rentScore ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Score Card */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Your Rent Score</CardTitle>
                  <CardDescription>
                    Package: {packages[rentScore.packageType as keyof typeof packages]?.name || rentScore.packageType} •
                    Last updated: {rentScore.purchasedAt.toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="relative w-48 h-48 mx-auto mb-4">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="120"
                          cy="120"
                          r="100"
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth="12"
                        />
                        <circle
                          cx="120"
                          cy="120"
                          r="100"
                          fill="none"
                          stroke={
                            rentScore.score >= 70 ? '#22c55e' :
                            rentScore.score >= 50 ? '#f59e0b' : '#ef4444'
                          }
                          strokeWidth="12"
                          strokeDasharray={2 * Math.PI * 100}
                          strokeDashoffset={2 * Math.PI * 100 * (1 - rentScore.score / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-4xl font-bold text-slate-900">{rentScore.score}</span>
                      </div>
                    </div>
                    <p className="text-slate-600">
                      {rentScore.score >= 70 ? 'Excellent' :
                       rentScore.score >= 50 ? 'Good' : 'Needs Improvement'}
                    </p>
                  </div>
                  <div className="lg:w-1/2 pl-8 border-l border-border">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-slate-500">Status</p>
                        <Badge variant={rentScore.status === 'ACTIVE' ? 'success' : 'warning'}>
                          {rentScore.status}
                        </Badge>
                      </div>
                      {rentScore.expiresAt && (
                        <div>
                          <p className="text-sm text-slate-500">Expires</p>
                          <p className="font-medium text-slate-900">
                            {rentScore.expiresAt.toLocaleDateString()}
                            {new Date() > rentScore.expiresAt && (
                              <span className="ml-2 text-sm text-red-600">(Expired)</span>
                            )}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-slate-500">Shared With</p>
                        <p className="font-medium text-slate-900">{rentScore.sharedWith.length} applications</p>
                      </div>
                      <div className="flex gap-3 pt-4 border-t border-border">
                        <Button onClick={handleRefresh} variant="outline">
                          Refresh Score
                        </Button>
                        <Button onClick={() => setShareApplicationId(applications[0]?.id || '')} variant="outline">
                          Share Score
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* What This Means */}
              <Card>
                <CardHeader>
                  <CardTitle>What This Means</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-sm text-slate-600">
                      A rent score of <span className="font-semibold">{rentScore.score}</span> puts you in the
                      <span className="font-semibold">
                        {rentScore.score >= 70 ? 'top tier' : rentScore.score >= 50 ? 'good range' : 'needs improvement'}
                      </span>
                      for rental applications.
                    </p>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Landlords see verified income & employment
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Rental history confirmed
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Background check passed
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Shared Applications */}
            {rentScore.sharedWith.length > 0 && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Shared With Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rentScore.sharedWith.map((share) => (
                      <div
                        key={share.id}
                        className="p-4 bg-slate-50 rounded-xl border border-border"
                      >
                        <p className="font-medium text-slate-900">{share.propertyTitle}</p>
                        <p className="text-sm text-slate-500">Shared: {share.sharedAt.toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              )}

            </>

            ) : (
            // No rent score - show purchase options
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">No Rent Score Yet</h2>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">
                Get your Rent Score to stand out to landlords and speed up your rental applications.
                Verified income, employment, and rental history in one trusted score.
              </p>
            </div>
          )}

          {/* Purchase Packages */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">
              {rentScore ? 'Upgrade Your Package' : 'Choose Your Package'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(Object.entries(packages) as [string, { name: string; priceDisplay: string; features: string[] }][]).map(([key, pkg]) => (
                <Card
                  key={key}
                  className={`relative ${selectedPackage === key ? 'border-rentsure-blue ring-2 ring-rentsure-blue' : ''}`}
                  onClick={() => { setSelectedPackage(key as 'basic' | 'premium' | 'pro'); setPurchaseStep('select'); }}
                >
                  {selectedPackage === key && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-rentsure-blue text-white rounded-full flex items-center justify-center text-xs">
                      ✓
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{pkg.name}</CardTitle>
                    <CardDescription className="text-3xl font-bold text-slate-900">{pkg.priceDisplay}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ul className="space-y-2">
                      {pkg.features.map((feature: string, i: number) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                          <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Button
                      className="w-full"
                      variant={selectedPackage === key ? 'default' : 'outline'}
                      onClick={() => { setSelectedPackage(key as 'basic' | 'premium' | 'pro'); setPurchaseStep('provider'); }}
                      disabled={isPurchasing}
                    >
                      {isPurchasing ? 'Processing...' : rentScore ? 'Upgrade' : 'Continue'}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>

          {/* Provider Selection Step */}
          {purchaseStep === 'provider' && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">Select Payment Method</h2>
              <PaymentProviderSelector
                amount={packages[selectedPackage].price}
                currency={currency}
                selectedProvider={selectedProvider}
                onProviderChange={handleProviderSelect}
              />
              <Button variant="ghost" className="w-full mt-4" onClick={handleBackToPackageSelect}>
                Back to Packages
              </Button>
            </div>
          )}

          {/* Payment Step */}
          {purchaseStep === 'payment' && paymentParams && (
            <UnifiedPaymentForm
              params={paymentParams}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
              onBack={handleBackToProviderSelect}
              submitButtonText={`Pay ${packages[selectedPackage].priceDisplay}`}
            />
          )}

          {/* Complete Step */}
          {purchaseStep === 'complete' && (
            <Card className="max-w-md mx-auto mb-8 border-green-200">
              <CardContent className="py-12 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Purchase Successful!</h3>
                <p className="text-slate-500">Your Rent Score is being processed. It will be available shortly.</p>
              </CardContent>
            </Card>
          )}

          {/* Share Score Section */}
          {rentScore && applications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Share Your Rent Score</CardTitle>
                <CardDescription>Share with pending applications to boost approval chances</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Select value={shareApplicationId} onValueChange={setShareApplicationId}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select an application to share with" />
                    </SelectTrigger>
                    <SelectContent>
                      {applications.map((app) => (
                        <SelectItem key={app.id} value={app.id}>
                          {app.propertyTitle} ({app.status})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleShare} disabled={!shareApplicationId}>
                    Share Score
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  );
}