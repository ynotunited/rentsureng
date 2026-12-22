'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface SavedProperty {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyPrice: number;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  propertyImage: string;
  savedAt: Date;
  propertyStatus: string;
}

export default function SavedPropertiesPage() {
  const router = useRouter();
  const [savedProperties, setSavedProperties] = useState<SavedProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadSavedProperties();
  }, []);

  const loadSavedProperties = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        items: Array<{
          id: string;
          propertyId: string;
          propertyTitle: string;
          propertyCity: string;
          propertyPrice: number;
          propertyType: string;
          bedrooms: number;
          bathrooms: number;
          propertyImage: string;
          savedAt: string;
          propertyStatus: string;
        }>;
        total: number;
      }>(API_ROUTES.USERS.SAVED_PROPERTIES);

      if (response.success && response.data) {
        setSavedProperties(response.data.items.map((p: any) => ({
          ...p,
          savedAt: new Date(p.savedAt),
        })));
      } else {
        setError(response.error || 'Failed to load saved properties');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsave = async (savedId: string) => {
    try {
      const response = await api.delete(`/api/users/saved-properties/${savedId}`);
      if (response.success) {
        setSavedProperties(prev => prev.filter(p => p.id !== savedId));
      } else {
        setError(response.error || 'Failed to remove saved property');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleViewProperty = (propertyId: string) => {
    router.push(`/properties/${propertyId}`);
  };

  const filteredProperties = savedProperties.filter(prop =>
    prop.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prop.propertyCity.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <MainLayout title="Saved Properties" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading saved properties...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Saved Properties" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-2xl font-bold text-slate-900">Saved Properties</h1>
            <p className="text-slate-500 mt-1">Your saved rental properties</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Search */}
          <div className="mb-6">
            <Input
              placeholder="Search saved properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Properties Grid */}
          <div className="space-y-4">
            {filteredProperties.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <svg className="w-12 h-12 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No saved properties</h3>
                  <p className="text-slate-500 mb-4">
                    {searchQuery ? 'Try adjusting your search' : 'Start saving properties you like'}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => router.push('/properties')}>
                      Browse Properties
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProperties.map((property) => (
                  <Card
                    key={property.id}
                    className="hover:shadow-lg transition-shadow"
                  >
                    <CardContent className="p-0">
                      <div className="relative h-48">
                        <img
                          src={property.propertyImage}
                          alt={property.propertyTitle}
                          className="w-full h-full object-cover rounded-t-2xl"
                        />
                        <Badge
                          variant={property.propertyStatus === 'PUBLISHED' ? 'success' : 'default'}
                          className="absolute top-3 right-3"
                        >
                          {property.propertyStatus}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-3 left-3 text-slate-500 hover:text-rose-600 hover:bg-white/80"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnsave(property.id);
                          }}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        </Button>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">
                          {property.propertyTitle}
                        </h3>
                        <p className="text-slate-500 text-sm mb-2">{property.propertyCity}</p>

                        <div className="flex items-center gap-2 text-slate-400 text-xs mb-3">
                          <span>{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
                          <span>/</span>
                          <span>{property.bathrooms} bath</span>
                          <span>/</span>
                          <span className="capitalize">{property.propertyType.toLowerCase()}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-slate-900">
                            ${property.propertyPrice.toLocaleString()}/mo
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewProperty(property.propertyId);
                            }}
                          >
                            View Details
                          </Button>
                        </div>

                        <p className="text-xs text-slate-400 mt-2">
                          Saved on {property.savedAt.toLocaleDateString()}
                        </p>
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