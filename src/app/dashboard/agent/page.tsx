'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import { Building, Users, FileText, DollarSign, TrendingUp, Search, Plus } from 'lucide-react';

interface Property {
  id: string;
  title: string;
  city: string;
  price: number;
  status: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  createdAt: Date;
  views: number;
  inquiries: number;
  applications: number;
}

interface Application {
  id: string;
  propertyId: string;
  propertyTitle: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  status: string;
  submittedAt: Date;
  monthlyIncome?: number;
  employer?: string;
}

export default function AgentDashboard() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeListings: 0,
    totalApplications: 0,
    pendingApplications: 0,
    totalViews: 0,
    totalInquiries: 0,
    conversionRate: 0,
  });
  const [properties, setProperties] = useState<Property[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, propertiesRes, applicationsRes] = await Promise.all([
        api.get<{ totalProperties: number; activeListings: number; totalApplications: number; pendingApplications: number; totalViews: number; totalInquiries: number; conversionRate: number }>(API_ROUTES.AGENT.STATS),
        api.get<Property[]>(API_ROUTES.AGENT.PROPERTIES),
        api.get<Application[]>(API_ROUTES.AGENT.APPLICATIONS),
      ]);

      if (statsRes.success && statsRes.data) setStats(statsRes.data);
      if (propertiesRes.success && propertiesRes.data) setProperties(propertiesRes.data);
      if (applicationsRes.success && applicationsRes.data) setApplications(applicationsRes.data);
    } catch (err) {
      console.error('Failed to load agent dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePropertyAction = async (propertyId: string, action: 'activate' | 'deactivate' | 'delete') => {
    try {
      await api.post(API_ROUTES.AGENT.PROPERTY_ACTION(propertyId, action), {});
      loadDashboardData();
    } catch (err) {
      console.error('Failed to perform property action:', err);
    }
  };

  const filteredProperties = properties.filter(prop => {
    const matchesSearch = prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || prop.status === selectedStatus;
    const matchesType = selectedType === 'all' || prop.type === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || app.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <MainLayout title="Agent Dashboard" showSidebar={false}>
        <div className="min-h-screen bg-slate-50 py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Agent Dashboard" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Agent Dashboard</h1>
                <p className="text-slate-500 mt-1">Manage your listings and applications</p>
              </div>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Property
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Building className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total Properties</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.totalProperties}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <Building className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Active Listings</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.activeListings}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Applications</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.totalApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Conversion Rate</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.conversionRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="properties">My Properties</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Properties</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {properties.slice(0, 5).map(prop => (
                        <div key={prop.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                            <Building className="w-5 h-5 text-slate-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 truncate">{prop.title}</p>
                            <p className="text-sm text-slate-500 truncate">{prop.city} • {prop.bedrooms} bed • {prop.bathrooms} bath</p>
                          </div>
                          <p className="font-medium text-slate-900">{formatCurrency(prop.price)}</p>
                          <Badge variant={prop.status === 'ACTIVE' ? 'success' : 'warning'}>
                            {prop.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Applications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {applications.slice(0, 5).map(app => (
                        <div key={app.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 truncate">{app.applicantName}</p>
                            <p className="text-sm text-slate-500 truncate">{app.propertyTitle}</p>
                          </div>
                          <Badge variant={
                            app.status === 'APPROVED' ? 'success' :
                            app.status === 'REJECTED' ? 'destructive' :
                            app.status === 'UNDER_REVIEW' ? 'warning' : 'secondary'
                          }>
                            {app.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Properties Tab */}
            <TabsContent value="properties">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Input
                    placeholder="Search properties..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1"
                  />
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                      <SelectItem value="PENDING">Pending Review</SelectItem>
                      <SelectItem value="RENTED">Rented</SelectItem>
                      <SelectItem value="SOLD">Sold</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="APARTMENT">Apartment</SelectItem>
                      <SelectItem value="HOUSE">House</SelectItem>
                      <SelectItem value="CONDO">Condo</SelectItem>
                      <SelectItem value="TOWNHOUSE">Townhouse</SelectItem>
                      <SelectItem value="STUDIO">Studio</SelectItem>
                      <SelectItem value="ROOM">Room</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border bg-slate-50">
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Property</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Views</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Inquiries</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Applications</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredProperties.map(prop => (
                            <tr key={prop.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium text-slate-900">{prop.title}</p>
                                  <p className="text-sm text-slate-500">{prop.city} • {prop.bedrooms} bed • {prop.bathrooms} bath • {prop.area} sqft</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-500">{prop.type}</td>
                              <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(prop.price)}</td>
                              <td className="px-6 py-4">
                                <Badge variant={prop.status === 'ACTIVE' ? 'success' : prop.status === 'PENDING' ? 'warning' : 'secondary'}>
                                  {prop.status}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-500">{prop.views}</td>
                              <td className="px-6 py-4 text-sm text-slate-500">{prop.inquiries}</td>
                              <td className="px-6 py-4 text-sm text-slate-500">{prop.applications}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <Button size="sm" variant="ghost">Edit</Button>
                                  {prop.status === 'ACTIVE' && (
                                    <Button size="sm" variant="outline" onClick={() => handlePropertyAction(prop.id, 'deactivate')}>
                                      Deactivate
                                    </Button>
                                  )}
                                  {prop.status !== 'ACTIVE' && (
                                    <Button size="sm" variant="default" onClick={() => handlePropertyAction(prop.id, 'activate')}>
                                      Activate
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Applications Tab */}
            <TabsContent value="applications">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Input
                    placeholder="Search applications..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1"
                  />
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="SUBMITTED">Submitted</SelectItem>
                      <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                      <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border bg-slate-50">
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Application</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Applicant</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Property</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Income</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Employer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredApplications.map(app => (
                            <tr key={app.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4 font-medium text-slate-900">#{app.id.slice(-8)}</td>
                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium text-slate-900">{app.applicantName}</p>
                                  <p className="text-sm text-slate-500">{app.applicantEmail}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-500">{app.propertyTitle}</td>
                              <td className="px-6 py-4 text-sm text-slate-500">{app.monthlyIncome ? formatCurrency(app.monthlyIncome) + '/mo' : 'N/A'}</td>
                              <td className="px-6 py-4 text-sm text-slate-500">{app.employer || 'N/A'}</td>
                              <td className="px-6 py-4">
                                <Badge variant={
                                  app.status === 'APPROVED' ? 'success' :
                                  app.status === 'REJECTED' ? 'destructive' :
                                  app.status === 'UNDER_REVIEW' ? 'warning' : 'secondary'
                                }>
                                  {app.status}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-500">{formatDate(app.submittedAt)}</td>
                              <td className="px-6 py-4">
                                <Button size="sm" variant="ghost">View Details</Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Property Performance</CardTitle>
                    <CardDescription>Views and inquiries per property</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {properties.slice(0, 5).map(prop => (
                        <div key={prop.id} className="p-3 bg-slate-50 rounded-lg">
                          <p className="font-medium text-slate-900 truncate">{prop.title}</p>
                          <div className="flex gap-4 mt-2 text-sm text-slate-500">
                            <span>{prop.views} views</span>
                            <span>{prop.inquiries} inquiries</span>
                            <span>{prop.applications} applications</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Application Funnel</CardTitle>
                    <CardDescription>Application status breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { label: 'Submitted', count: applications.filter(a => a.status === 'SUBMITTED').length },
                        { label: 'Under Review', count: applications.filter(a => a.status === 'UNDER_REVIEW').length },
                        { label: 'Approved', count: applications.filter(a => a.status === 'APPROVED').length },
                        { label: 'Rejected', count: applications.filter(a => a.status === 'REJECTED').length },
                      ].map(item => (
                        <div key={item.label} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                          <span className="text-sm text-slate-500">{item.label}</span>
                          <span className="font-semibold text-slate-900">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common management tasks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button className="w-full justify-start gap-3" variant="outline">
                        <Plus className="w-4 h-4" />
                        Add New Property
                      </Button>
                      <Button className="w-full justify-start gap-3" variant="outline">
                        <FileText className="w-4 h-4" />
                        Export Applications
                      </Button>
                      <Button className="w-full justify-start gap-3" variant="outline">
                        <TrendingUp className="w-4 h-4" />
                        View Full Analytics
                      </Button>
                      <Button className="w-full justify-start gap-3" variant="outline">
                        <Users className="w-4 h-4" />
                        Manage Team
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
}