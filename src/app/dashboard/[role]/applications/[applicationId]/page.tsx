'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getStripe, createPaymentIntent, formatAmount } from '@/lib/stripe/client';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

interface Application {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyPrice: number;
  propertyImages: string[];
  status: string;
  submittedAt: Date;
  reviewedAt?: Date;
  moveInDate?: Date;
  rentScore?: {
    id: string;
    score: number;
    purchasedAt: Date;
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    uploadedAt: Date;
  }>;
  applicant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
  landlord?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  messages: Array<{
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    createdAt: Date;
  }>;
}

export default function ApplicationDetail() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const applicationId = params.applicationId as string;

  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [newMessage, setNewMessage] = useState('');
  const [paymentClientSecret, setPaymentClientSecret] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Check for payment success return from Stripe
  useEffect(() => {
    if (searchParams.get('payment_success') === 'true') {
      setActiveTab('overview');
      router.replace(`/app/dashboard/applications/${applicationId}`);
      loadApplication();
    }
  }, [searchParams, router, applicationId]);

  useEffect(() => {
    loadApplication();
  }, [applicationId]);

  const loadApplication = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        id: string;
        propertyId: string;
        propertyTitle: string;
        propertyCity: string;
        propertyPrice: number;
        propertyImages: string[];
        status: string;
        submittedAt: string;
        reviewedAt?: string;
        moveInDate?: string;
        rentScore?: {
          id: string;
          score: number;
          purchasedAt: string;
        };
        documents: Array<{
          id: string;
          name: string;
          type: string;
          url: string;
          uploadedAt: string;
        }>;
        applicant: {
          id: string;
          name: string;
          email: string;
          phone: string;
          avatar?: string;
        };
        landlord?: {
          id: string;
          name: string;
          email: string;
          avatar?: string;
        };
        messages: Array<{
          id: string;
          content: string;
          senderId: string;
          senderName: string;
          createdAt: string;
        }>;
      }>(API_ROUTES.APPLICATIONS.GET(applicationId));

      if (response.success && response.data) {
        setApplication({
          ...response.data,
          submittedAt: new Date(response.data.submittedAt),
          reviewedAt: response.data.reviewedAt ? new Date(response.data.reviewedAt) : undefined,
          moveInDate: response.data.moveInDate ? new Date(response.data.moveInDate) : undefined,
          rentScore: response.data.rentScore ? {
            ...response.data.rentScore,
            purchasedAt: new Date(response.data.rentScore.purchasedAt),
          } : undefined,
          documents: response.data.documents.map(d => ({
            ...d,
            uploadedAt: new Date(d.uploadedAt),
          })),
          messages: response.data.messages.map(m => ({
            ...m,
            createdAt: new Date(m.createdAt),
          })),
        });
      } else {
        setError(response.error || 'Failed to load application');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!application) return;

    try {
      const response = await api.patch(API_ROUTES.APPLICATIONS.UPDATE_STATUS(applicationId), {
        status: newStatus,
      });

      if (response.success) {
        setApplication(prev => prev ? { ...prev, status: newStatus, reviewedAt: new Date() } : null);
      } else {
        setError(response.error || 'Failed to update status');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleWithdraw = async () => {
    if (!application || !confirm('Are you sure you want to withdraw this application?')) return;

    try {
      const response = await api.post(API_ROUTES.APPLICATIONS.WITHDRAW(applicationId));
      if (response.success) {
        router.push('/app/dashboard/applications');
      } else {
        setError(response.error || 'Failed to withdraw application');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !application) return;

    try {
      const response = await api.post<{
        id: string;
        content: string;
        senderId: string;
        senderName: string;
        createdAt: string;
      }>(API_ROUTES.MESSAGES.SEND(applicationId), {
        content: newMessage.trim(),
        type: 'APPLICATION',
      });

      if (response.success && response.data) {
        const newMsg = {
          id: response.data.id,
          content: response.data.content,
          senderId: response.data.senderId,
          senderName: response.data.senderName,
          createdAt: new Date(response.data.createdAt),
        };
        setApplication(prev => prev ? {
          ...prev,
          messages: [...prev.messages, newMsg]
        } : null);
        setNewMessage('');
      } else {
        setError(response.error || 'Failed to send message');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleDocumentUpload = async (file: File) => {
    if (!application) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post<{
        id: string;
        name: string;
        type: string;
        url: string;
        uploadedAt: string;
      }>(API_ROUTES.APPLICATIONS.UPLOAD_DOCUMENT(applicationId), formData);
      if (response.success && response.data) {
        const newDoc = {
          id: response.data.id,
          name: response.data.name,
          type: response.data.type,
          url: response.data.url,
          uploadedAt: new Date(response.data.uploadedAt),
        };
        setApplication(prev => prev ? {
          ...prev,
          documents: [...prev.documents, newDoc]
        } : null);
      } else {
        setError(response.error || 'Failed to upload document');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleInitiatePayment = async () => {
    if (!application) return;

    setIsProcessingPayment(true);
    setError(null);

    try {
      // Application fee is typically $50
      const data = await createPaymentIntent({
        amount: 5000, // $50 in cents
        currency: 'usd',
        type: 'APPLICATION_FEE',
        referenceId: applicationId,
        referenceType: 'APPLICATION',
        metadata: {
          applicationId,
          propertyTitle: application.propertyTitle,
        },
      });

      setPaymentClientSecret(data.clientSecret);
      setActiveTab('payment');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize payment');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const getStatusVariant = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'> = {
      SUBMITTED: 'default',
      UNDER_REVIEW: 'warning',
      APPROVED: 'success',
      REJECTED: 'destructive',
      WITHDRAWN: 'secondary',
      DRAFT: 'info',
    };
    return variants[status] || 'default';
  };

  const getStatusActions = () => {
    if (!application) return [];

    const actions = [];

    // For landlords/agents
    if (application.status === 'SUBMITTED' || application.status === 'UNDER_REVIEW') {
      actions.push(
        <Button
          key="review"
          variant="outline"
          onClick={() => handleStatusChange('UNDER_REVIEW')}
        >
          Mark Under Review
        </Button>
      );
      actions.push(
        <Button
          key="approve"
          onClick={() => handleStatusChange('APPROVED')}
        >
          Approve
        </Button>
      );
      actions.push(
        <Button
          key="reject"
          variant="destructive"
          onClick={() => handleStatusChange('REJECTED')}
        >
          Reject
        </Button>
      );
    }

    // For applicants
    if (application.status !== 'APPROVED' && application.status !== 'WITHDRAWN') {
      actions.push(
        <Button
          key="withdraw"
          variant="ghost"
          onClick={handleWithdraw}
          className="text-rose-600 hover:text-rose-700"
        >
          Withdraw Application
        </Button>
      );
    }

    return actions;
  };

  if (isLoading) {
    return (
      <MainLayout title="Application Detail" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading application...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !application) {
    return (
      <MainLayout title="Application Detail" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Application Not Found</h1>
            <p className="text-slate-500 mb-4">{error || 'The application could not be loaded.'}</p>
            <Button onClick={() => router.back()}>Go Back</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title={`Application: ${application.propertyTitle}`} showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{application.propertyTitle}</h1>
                <p className="text-slate-500">{application.propertyCity} • ${application.propertyPrice.toLocaleString()}/mo</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={getStatusVariant(application.status)} className="text-base px-4 py-2">
                  {application.status}
                </Badge>
                {application.rentScore && (
                  <Badge variant="info" className="text-base px-4 py-2 bg-rentsure-blue/10 text-rentsure-blue">
                    Rent Score: {application.rentScore.score}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="documents">Documents ({application.documents.length})</TabsTrigger>
              <TabsTrigger value="messages">Messages ({application.messages.length})</TabsTrigger>
              <TabsTrigger value="payment">Payment</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Property Info */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Property Details</CardTitle>
                    <CardDescription>Information about the rental property</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-slate-500 text-sm">Property Type</p>
                        <p className="font-medium text-slate-900">Apartment</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Bedrooms</p>
                        <p className="font-medium text-slate-900">2</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Bathrooms</p>
                        <p className="font-medium text-slate-900">2</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Square Feet</p>
                        <p className="font-medium text-slate-900">1,200</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-slate-500 text-sm mb-2">Description</p>
                      <p className="text-slate-700">Beautiful modern apartment in prime location with easy access to public transportation, shopping, and dining. Features updated kitchen with stainless steel appliances, in-unit laundry, and private balcony.</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Applicant Info */}
                <Card>
                  <CardHeader>
                    <CardTitle>Applicant Information</CardTitle>
                    <CardDescription>Details about the applicant</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={application.applicant.avatar || ''} alt={application.applicant.name} />
                        <AvatarFallback className="bg-rentsure-blue/10 text-rentsure-blue text-2xl">
                          {application.applicant.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-slate-900">{application.applicant.name}</h3>
                        <p className="text-slate-500">{application.applicant.email}</p>
                        <p className="text-slate-500">{application.applicant.phone}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-slate-500 text-sm">Submitted</p>
                        <p className="font-medium text-slate-900">{application.submittedAt.toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Desired Move-in</p>
                        <p className="font-medium text-slate-900">{application.moveInDate ? application.moveInDate.toLocaleDateString() : 'Not specified'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].map((status, index) => (
                        <div key={status} className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].indexOf(application.status) >= index
                                ? 'bg-rentsure-blue text-white'
                                : 'bg-slate-200 text-slate-400'
                            }`}
                          >
                            {index + 1}
                          </div>
                          <span className={`font-medium ${['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].indexOf(application.status) >= index ? 'text-slate-900' : 'text-slate-500'}`}>
                            {status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-border space-y-3">
                      {getStatusActions()}
                    </div>
                  </CardContent>
                </Card>

                {/* Landlord Info */}
                {application.landlord && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Property Owner</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={application.landlord!.avatar || ''} alt={application.landlord!.name} />
                          <AvatarFallback className="bg-slate-100 text-slate-600">
                            {application.landlord!.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-slate-900">{application.landlord!.name}</p>
                          <p className="text-slate-500 text-sm">{application.landlord!.email}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Rent Score */}
                {application.rentScore && (
                  <Card className="bg-rentsure-blue/5 border-rentsure-blue/20">
                    <CardHeader>
                      <CardTitle className="text-rentsure-blue">Rent Score</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="text-4xl font-bold text-rentsure-blue mb-2">{application.rentScore.score}</div>
                      <p className="text-slate-600">Purchased on {application.rentScore.purchasedAt.toLocaleDateString()}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Application Documents</h2>
              <Button onClick={() => document.getElementById('doc-upload')?.click()}>
                Upload Document
              </Button>
            </div>

            <input
              id="doc-upload"
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => e.target.files?.[0] && handleDocumentUpload(e.target.files[0])}
              className="hidden"
            />

            {application.documents.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <svg className="w-12 h-12 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-slate-500">No documents uploaded yet</p>
                  <p className="text-sm text-slate-400 mt-1">Upload required documents like ID, proof of income, references</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {application.documents.map((doc) => (
                  <Card key={doc.id}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                          <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{doc.name}</p>
                          <p className="text-sm text-slate-500">{doc.type.toUpperCase()} • Uploaded {doc.uploadedAt.toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')}>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                          </svg>
                        </Button>
                        <Button variant="ghost" size="icon">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment" className="space-y-6">
            <PaymentTab
              application={application}
              clientSecret={paymentClientSecret}
              isProcessing={isProcessingPayment}
              onInitiatePayment={handleInitiatePayment}
              onPaymentSuccess={() => {
                setPaymentClientSecret(null);
                loadApplication();
              }}
            />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <div className="border border-border rounded-2xl overflow-hidden bg-white">
              <div className="h-[400px] overflow-y-auto p-4 space-y-4">
                {application.messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <p>No messages yet. Start the conversation below.</p>
                  </div>
                ) : (
                  application.messages.map((message) => (
                    <div key={message.id} className="flex gap-3">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src="" alt={message.senderName} />
                        <AvatarFallback className="bg-slate-100 text-slate-600 text-sm">
                          {message.senderName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-slate-900">{message.senderName}</span>
                          <time className="text-xs text-slate-400">{message.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                        </div>
                        <p className="text-slate-700">{message.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 border-t border-border">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button type="submit" disabled={!newMessage.trim()}>
                    Send
                  </Button>
                </form>
              </div>
            </div>
          </TabsContent>
        </div>
      </div>
    </MainLayout>
  );
}

// Payment Tab Component
function PaymentTab({
  application,
  clientSecret,
  isProcessing,
  onInitiatePayment,
  onPaymentSuccess,
}: {
  application: Application | null;
  clientSecret: string | null;
  isProcessing: boolean;
  onInitiatePayment: () => void;
  onPaymentSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if application fee is already paid (mock check)
  const isPaid = false; // In real app, check application.paymentStatus

  if (!application) return null;

  // If already paid, show success state
  if (isPaid) {
    return (
      <Card className="max-w-2xl mx-auto border-green-200">
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Application Fee Paid</h3>
          <p className="text-slate-500">Your application fee has been processed successfully.</p>
        </CardContent>
      </Card>
    );
  }

  // If we have a client secret, show the payment form
  if (clientSecret) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!stripe || !elements) return;

      setIsSubmitting(true);
      setError(null);

      try {
        const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/app/dashboard/applications/${application.id}?payment_success=true`,
          },
          redirect: 'if_required',
        });

        if (stripeError) {
          setError(stripeError.message || 'Payment failed');
        } else if (paymentIntent?.status === 'succeeded' || paymentIntent?.status === 'processing') {
          onPaymentSuccess();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Payment failed');
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Application Fee Payment</CardTitle>
          <CardDescription>Secure payment via Stripe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex justify-between">
              <span>Application Fee for {application.propertyTitle}</span>
              <span className="font-bold">$50.00</span>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Elements stripe={getStripe()} options={{ clientSecret }}>
              <PaymentElementForm
                isProcessing={isSubmitting}
                submitButtonText="Pay $50.00"
                error={error}
              />
            </Elements>
          </form>
          <Button variant="ghost" className="w-full" onClick={() => onInitiatePayment()} disabled={isSubmitting}>
            Cancel Payment
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Initial state - show payment button
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Application Fee Required</CardTitle>
        <CardDescription>Pay the application fee to submit your application for review</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-slate-50 rounded-xl">
          <div className="flex justify-between">
            <span>Application Fee for {application.propertyTitle}</span>
            <span className="font-bold text-xl">$50.00</span>
          </div>
          <p className="text-sm text-slate-500 mt-2">This fee covers the cost of processing your application including background and credit checks.</p>
        </div>
        <Button
          className="w-full"
          onClick={onInitiatePayment}
          disabled={isProcessing}
        >
          {isProcessing ? 'Initializing...' : 'Pay Application Fee ($50)'}
        </Button>
      </CardContent>
    </Card>
  );
}

function PaymentElementForm({
  isProcessing,
  submitButtonText,
  error,
}: {
  isProcessing: boolean;
  submitButtonText: string;
  error: string | null;
}) {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/app/dashboard/applications/${(window as any).__APPLICATION_ID__}?payment_success=true`,
      },
      redirect: 'if_required',
    });

    // Errors/success handled by parent
  };

  return (
    <div className="space-y-4">
      <PaymentElement
        options={{
          layout: 'tabs',
        }}
      />
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}
      <Button
        type="submit"
        className="w-full"
        disabled={isProcessing || !stripe}
        onClick={handleSubmit}
      >
        {isProcessing ? 'Processing...' : submitButtonText}
      </Button>
    </div>
  );
}