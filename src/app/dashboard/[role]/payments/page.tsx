'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  type: string;
  description: string;
  createdAt: Date;
  paidAt?: Date;
  paymentMethod?: {
    type: string;
    last4?: string;
    brand?: string;
  };
  relatedEntity?: {
    type: string;
    id: string;
    name: string;
  };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (typeFilter) params.append('type', typeFilter);

      const response = await api.get<{
        items: Array<{
          id: string;
          amount: number;
          currency: string;
          status: string;
          type: string;
          description: string;
          createdAt: string;
          paidAt?: string;
          paymentMethod?: {
            type: string;
            last4?: string;
            brand?: string;
          };
          relatedEntity?: {
            type: string;
            id: string;
            name: string;
          };
        }>;
        total: number;
      }>(`${API_ROUTES.PAYMENTS.LIST}?${params.toString()}`);

      if (response.success && response.data) {
        setPayments(response.data.items.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          paidAt: p.paidAt ? new Date(p.paidAt) : undefined,
        })));
      } else {
        setError(response.error || 'Failed to load payments');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusVariant = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'> = {
      PENDING: 'warning',
      PROCESSING: 'info',
      COMPLETED: 'success',
      FAILED: 'destructive',
      REFUNDED: 'secondary',
      CANCELLED: 'secondary',
    };
    return variants[status] || 'default';
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      APPLICATION_FEE: 'Application Fee',
      RENT_SCORE: 'Rent Score',
      RENT_PAYMENT: 'Rent Payment',
      DEPOSIT: 'Security Deposit',
      SUBSCRIPTION: 'Subscription',
      PENALTY: 'Late Fee',
    };
    return labels[type] || type;
  };

  const filteredPayments = payments.filter(p =>
    p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.relatedEntity?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabCounts = {
    all: payments.length,
    pending: payments.filter(p => ['PENDING', 'PROCESSING'].includes(p.status)).length,
    completed: payments.filter(p => p.status === 'COMPLETED').length,
    failed: payments.filter(p => ['FAILED', 'CANCELLED', 'REFUNDED'].includes(p.status)).length,
  };

  if (isLoading) {
    return (
      <MainLayout title="Payments" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading payments...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Payments" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
            <p className="text-slate-500 mt-1">View and manage your payment history</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="h-full">
              <CardTitle>Total Spent</CardTitle>
              <CardDescription className="text-2xl font-bold">
                ${payments
                  .filter(p => p.status === 'COMPLETED')
                  .reduce((sum, p) => sum + p.amount, 0)
                  .toLocaleString()}
              </CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>Pending</CardTitle>
              <CardDescription className="text-2xl font-bold text-amber-600">
                ${payments
                  .filter(p => ['PENDING', 'PROCESSING'].includes(p.status))
                  .reduce((sum, p) => sum + p.amount, 0)
                  .toLocaleString()}
              </CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>This Month</CardTitle>
              <CardDescription className="text-2xl font-bold">
                ${payments
                  .filter(p => {
                    const monthStart = new Date();
                    monthStart.setDate(1);
                    monthStart.setHours(0, 0, 0, 0);
                    return p.createdAt >= monthStart && p.status === 'COMPLETED';
                  })
                  .reduce((sum, p) => sum + p.amount, 0)
                  .toLocaleString()}
              </CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>Transactions</CardTitle>
              <CardDescription className="text-2xl font-bold">{payments.length}</CardDescription>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">
                All ({tabCounts.all})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({tabCounts.pending})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({tabCounts.completed})
              </TabsTrigger>
              <TabsTrigger value="failed">
                Failed ({tabCounts.failed})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PROCESSING">Processing</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
                <SelectItem value="REFUNDED">Refunded</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="APPLICATION_FEE">Application Fee</SelectItem>
                <SelectItem value="RENT_SCORE">Rent Score</SelectItem>
                <SelectItem value="RENT_PAYMENT">Rent Payment</SelectItem>
                <SelectItem value="DEPOSIT">Security Deposit</SelectItem>
                <SelectItem value="SUBSCRIPTION">Subscription</SelectItem>
                <SelectItem value="PENALTY">Late Fee</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Payments Table */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="min-h-[300px] flex items-center justify-center text-slate-500">
                {payments.length === 0
                  ? 'No payments found. Make your first payment by submitting an application or purchasing a Rent Score.'
                  : 'No payments match your filters.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-border">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Payment</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Method</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Related</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredPayments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-mono text-sm text-slate-900">#{payment.id.slice(0, 8)}</p>
                            <p className="text-sm text-slate-500">{payment.description}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className="text-xs">{getTypeLabel(payment.type)}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">${payment.amount.toLocaleString()}</p>
                          <p className="text-xs text-slate-500">{payment.currency}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={getStatusVariant(payment.status)}>
                            {payment.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          {payment.paymentMethod ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-slate-900 capitalize">
                                {payment.paymentMethod.type}
                              </span>
                              {payment.paymentMethod.last4 && (
                                <span className="text-sm text-slate-500">•••• {payment.paymentMethod.last4}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {payment.paidAt
                            ? `Paid: ${payment.paidAt.toLocaleDateString()}`
                            : `Created: ${payment.createdAt.toLocaleDateString()}`}
                        </td>
                        <td className="px-6 py-4">
                          {payment.relatedEntity ? (
                            <div className="text-sm">
                              <p className="font-medium text-slate-900">{payment.relatedEntity.name}</p>
                              <p className="text-xs text-slate-500 capitalize">{payment.relatedEntity.type.toLowerCase()}</p>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}