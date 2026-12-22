'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Application {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyPrice: number;
  propertyImage: string;
  status: string;
  submittedAt: Date;
  rentScore?: number;
  moveInDate?: Date;
  applicant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
}

export default function LandlordApplicationsList() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);

      const response = await api.get<{
        items: Array<{
          id: string;
          propertyId: string;
          propertyTitle: string;
          propertyCity: string;
          propertyPrice: number;
          propertyImage: string;
          status: string;
          submittedAt: string;
          rentScore?: number;
          moveInDate?: string;
          applicant: {
            id: string;
            name: string;
            email: string;
            phone: string;
            avatar?: string;
          };
        }>;
        total: number;
      }>(`${API_ROUTES.APPLICATIONS.LIST}?${params.toString()}`);

      if (response.success && response.data) {
        setApplications(response.data.items.map((app: any) => ({
          ...app,
          submittedAt: new Date(app.submittedAt),
          moveInDate: app.moveInDate ? new Date(app.moveInDate) : undefined,
        })));
      } else {
        setError(response.error || 'Failed to load applications');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewApplication = (applicationId: string) => {
    router.push(`/app/dashboard/applications/${applicationId}`);
  };

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      const response = await api.patch(API_ROUTES.APPLICATIONS.UPDATE_STATUS(applicationId), {
        status: newStatus,
      });

      if (response.success) {
        setApplications(prev => prev.map(a =>
          a.id === applicationId ? { ...a, status: newStatus } : a
        ));
      } else {
        setError(response.error || 'Failed to update status');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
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

  const filteredApplications = applications.filter(app =>
    app.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.propertyCity.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.applicant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <MainLayout title="Applications" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading applications...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Applications" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
            <p className="text-slate-500 mt-1">Review and manage rental applications</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="h-full">
              <CardTitle>Total Applications</CardTitle>
              <CardDescription className="text-2xl font-bold">{applications.length}</CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>Pending Review</CardTitle>
              <CardDescription className="text-2xl font-bold text-amber-600">
                {applications.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length}
              </CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>Approved</CardTitle>
              <CardDescription className="text-2xl font-bold text-green-600">
                {applications.filter(a => a.status === 'APPROVED').length}
              </CardDescription>
            </Card>

            <Card className="h-full">
              <CardTitle>Rejected</CardTitle>
              <CardDescription className="text-2xl font-bold text-red-600">
                {applications.filter(a => a.status === 'REJECTED').length}
              </CardDescription>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search applications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="SUBMITTED">Submitted</SelectItem>
                <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Applications Grid */}
          <div className="space-y-4">
            {filteredApplications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <svg className="w-12 h-12 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No applications found</h3>
                  <p className="text-slate-500">
                    {searchQuery || statusFilter ? 'Try adjusting your filters' : 'No applications have been submitted yet'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredApplications.map((application) => (
                  <Card
                    key={application.id}
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => handleViewApplication(application.id)}
                  >
                    <CardContent className="p-0">
                      <div className="relative h-48">
                        <img
                          src={application.propertyImage}
                          alt={application.propertyTitle}
                          className="w-full h-full object-cover rounded-t-2xl"
                        />
                        <Badge
                          variant={getStatusVariant(application.status)}
                          className="absolute top-3 right-3"
                        >
                          {application.status}
                        </Badge>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">
                          {application.propertyTitle}
                        </h3>
                        <p className="text-slate-500 text-sm mb-2">{application.propertyCity}</p>

                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xl font-bold text-slate-900">
                            ${application.propertyPrice.toLocaleString()}/mo
                          </span>
                          {application.rentScore && (
                            <Badge variant="info" className="text-xs bg-rentsure-blue/10 text-rentsure-blue">
                              Rent Score: {application.rentScore}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-3 mb-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={application.applicant.avatar || ''} alt={application.applicant.name} />
                            <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">
                              {application.applicant.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate">{application.applicant.name}</p>
                            <p className="text-xs text-slate-500 truncate">{application.applicant.email}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span>Submitted: {application.submittedAt.toLocaleDateString()}</span>
                          {application.moveInDate && (
                            <span>Move-in: {application.moveInDate.toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}