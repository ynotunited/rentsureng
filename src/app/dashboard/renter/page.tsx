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
import { Heart, FileText, DollarSign, Search, Building, MapPin, Plus } from 'lucide-react';

interface SavedProperty {
  id: string;
  propertyId: string;
  title: string;
  city: string;
  price: number;
  type: string;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  savedAt: Date;
}

interface Application {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  status: string;
  submittedAt: Date;
  monthlyRent: number;
}

interface Message {
  id: string;
  conversationId: string;
  propertyId: string;
  propertyTitle: string;
  otherPartyName: string;
  otherPartyRole: string;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: number;
}

export default function RenterDashboard() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    savedProperties: 0,
    activeApplications: 0,
    pendingApplications: 0,
    unreadMessages: 0,
  });
  const [savedProperties, setSavedProperties] = useState<SavedProperty[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, savedRes, applicationsRes, messagesRes] = await Promise.all([
        api.get<{ savedProperties: number; activeApplications: number; pendingApplications: number; unreadMessages: number }>(API_ROUTES.RENTER.STATS),
        api.get<SavedProperty[]>(API_ROUTES.RENTER.SAVED_PROPERTIES),
        api.get<Application[]>(API_ROUTES.RENTER.APPLICATIONS),
        api.get<Message[]>(API_ROUTES.RENTER.MESSAGES),
      ]);

      if (statsRes.success && statsRes.data) setStats(statsRes.data);
      if (savedRes.success && savedRes.data) setSavedProperties(savedRes.data);
      if (applicationsRes.success && applicationsRes.data) setApplications(applicationsRes.data);
      if (messagesRes.success && messagesRes.data) setMessages(messagesRes.data);
    } catch (err) {
      console.error('Failed to load renter dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAction = async (propertyId: string, action: 'save' | 'unsave') => {
    try {
      if (action === 'save') {
        await api.post<{ isSaved: boolean }>(API_ROUTES.RENTER.SAVE_PROPERTY(propertyId), { propertyId });
      } else {
        await api.delete(API_ROUTES.RENTER.UNSAVE_PROPERTY(propertyId));
      }
      loadDashboardData();
    } catch (err) {
      console.error('Failed to save/unsave property:', err);
    }
  };

  const filteredSavedProperties = savedProperties.filter(prop => {
    const matchesSearch = prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.propertyCity.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || app.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.otherPartyName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (isLoading) {
    return (
      <MainLayout title="Renter Dashboard" showSidebar={false}>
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
    <MainLayout title="Renter Dashboard" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Renter Dashboard</h1>
                <p className="text-slate-500 mt-1">Find your perfect home</p>
              </div>
              <Button>
                <Search className="w-4 h-4 mr-2" />
                Browse Properties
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
                  <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-pink-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Saved Properties</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.savedProperties}</p>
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
                    <p className="text-sm text-slate-500">Active Applications</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.activeApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Pending Applications</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.pendingApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Unread Messages</p>
                    <p className="text-2xl font-bold text-slate-900">{stats.unreadMessages}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="saved">Saved Properties</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recently Saved</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {savedProperties.slice(0, 5).map(prop => (
                        <div key={prop.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                            {prop.images[0] ? (
                              <img src={prop.images[0]} alt={prop.title} className="w-full h-full object-cover" />
                            ) : (
                              <Building className="w-8 h-8 text-slate-400 mx-auto my-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 truncate">{prop.title}</p>
                            <p className="text-sm text-slate-500 truncate">{prop.city} • {prop.bedrooms} bed • {prop.bathrooms} bath</p>
                          </div>
                          <p className="font-medium text-slate-900">{formatCurrency(prop.price)}</p>
                          <Button size="sm" variant="outline" onClick={() => handleSaveAction(prop.propertyId, 'unsave')}>
                            Remove
                          </Button>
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
                            <p className="font-medium text-slate-900 truncate">{app.propertyTitle}</p>
                            <p className="text-sm text-slate-500 truncate">{app.propertyCity}</p>
                          </div>
                          <p className="font-medium text-slate-900">{formatCurrency(app.monthlyRent)}/mo</p>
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

            {/* Saved Properties Tab */}
            <TabsContent value="saved">
              <div className="space-y-4">
                <Input
                  placeholder="Search saved properties..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="max-w-md"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredSavedProperties.map(prop => (
                    <Card key={prop.id} className="overflow-hidden">
                      <div className="relative aspect-video overflow-hidden">
                        {prop.images[0] ? (
                          <img src={prop.images[0]} alt={prop.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                            <Building className="w-12 h-12 text-slate-400" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm" onClick={() => handleSaveAction(prop.propertyId, 'unsave')}>
                            <Heart className="w-4 h-4 text-pink-500" />
                          </Button>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <p className="font-medium text-slate-900 truncate">{prop.title}</p>
                        <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {prop.city}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <p className="text-lg font-bold text-slate-900">{formatCurrency(prop.price)}</p>
                          <div className="flex gap-2 text-sm text-slate-500">
                            <span>{prop.bedrooms} bed</span>
                            <span>{prop.bathrooms} bath</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {filteredSavedProperties.length === 0 && (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Heart className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">No saved properties yet</p>
                      <Button className="mt-4" onClick={() => window.location.href = '/properties'}>
                        Browse Properties
                      </Button>
                    </CardContent>
                  </Card>
                )}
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Property</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rent</th>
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
                                  <p className="font-medium text-slate-900">{app.propertyTitle}</p>
                                  <p className="text-sm text-slate-500">{app.propertyCity}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-500">{formatCurrency(app.monthlyRent)}/mo</td>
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

            {/* Messages Tab */}
            <TabsContent value="messages">
              <div className="space-y-4">
                <Input
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="max-w-md"
                />
                <Card>
                  <CardContent className="p-0">
                    <div className="space-y-4">
                      {filteredMessages.map(msg => (
                        <div key={msg.id} className="p-4 hover:bg-slate-50 border-b border-border last:border-0 transition-colors cursor-pointer">
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10" name={msg.otherPartyName} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className="font-medium text-slate-900 truncate">{msg.otherPartyName}</p>
                                <p className="text-sm text-slate-500">{formatRelativeTime(msg.lastMessageAt)}</p>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">{msg.otherPartyRole}</Badge>
                                <p className="text-sm text-slate-500 truncate">{msg.propertyTitle}</p>
                              </div>
                              <p className="text-sm text-slate-500 truncate mt-1">{msg.lastMessage}</p>
                            </div>
                            {msg.unreadCount > 0 && (
                              <span className="w-5 h-5 bg-rentsure-blue text-white text-xs font-medium rounded-full flex items-center justify-center">
                                {msg.unreadCount > 9 ? '9+' : msg.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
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