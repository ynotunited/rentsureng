'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { Property, PropertyFilters } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectItem } from '@/components/ui/select';
import { cn } from '@/lib/utils';

function PropertiesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Initialize filters from search params
  const [filters, setFilters] = useState<PropertyFilters>({
    query: searchParams.get('q') || undefined,
    city: searchParams.get('city') || undefined,
    minPrice: searchParams.get('minPrice') 
      ? Number(searchParams.get('minPrice')) 
      : undefined,
    maxPrice: searchParams.get('maxPrice')
      ? Number(searchParams.get('maxPrice'))
      : undefined,
    minBedrooms: searchParams.get('minBedrooms')
      ? Number(searchParams.get('minBedrooms'))
      : undefined,
    maxBedrooms: searchParams.get('maxBedrooms')
      ? Number(searchParams.get('maxBedrooms'))
      : undefined,
    propertyTypes: searchParams.get('propertyTypes') 
      ? (searchParams.get('propertyTypes')!.split(',').filter(Boolean) as Property['propertyType'][])
      : undefined,
    listingType: (searchParams.get('listingType') as Property['listingType']) || undefined,
    sortBy: (searchParams.get('sortBy') as 'price_asc' | 'price_desc' | 'newest' | 'oldest' | 'popularity') || 'newest',
  });

  // Fetch properties
  const [properties, setProperties] = useState<Array<{
    id: string;
    title: string;
    price: number;
    city: string;
    propertyType: string;
    bedrooms: number;
    bathrooms: number;
    image: string;
  }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadProperties();
  }, [filters]);

  const loadProperties = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await api.get<{
        items: Array<{
          id: string;
          title: string;
          price: number;
          city: string;
          propertyType: string;
          bedrooms: number;
          bathrooms: number;
          images: Array<{ url: string; isPrimary: boolean; order: number }>;
        }>;
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
      }>(API_ROUTES.PROPERTIES.LIST, {
        page: page,
        pageSize: 20,
        ...filters,
      });
      
      if (response.success && response.data) {
        const items = response.data.items.map((prop: any) => ({
          id: prop.id,
          title: prop.title,
          price: prop.price,
          city: prop.city,
          propertyType: prop.propertyType,
          bedrooms: prop.bedrooms,
          bathrooms: prop.bathrooms,
          image: prop.images?.[0]?.url || '/placeholder-property.svg',
        }));
        
        setProperties(prev => page === 1 ? items : [...prev, ...items]);
        setHasMore(page < response.data.totalPages);
        setPage(prev => prev + 1);
      } else {
        setError(response.error || 'Failed to load properties');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    
    if (filters.query) params.set('q', filters.query);
    if (filters.city) params.set('city', filters.city);
    if (filters.minPrice !== undefined) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.set('maxPrice', filters.maxPrice.toString());
    if (filters.minBedrooms !== undefined) params.set('minBedrooms', filters.minBedrooms.toString());
    if (filters.maxBedrooms !== undefined) params.set('maxBedrooms', filters.maxBedrooms.toString());
    if (filters.propertyTypes?.length) params.set('propertyTypes', filters.propertyTypes.join(','));
    if (filters.listingType) params.set('listingType', filters.listingType);
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    
    router.push(`/${params.toString() ? 'properties?' + params.toString() : ''}`);
  };

  if (isLoading) {
    return (
      <MainLayout title="RentSure" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading properties...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Properties" showSidebar={false}>
      {/* Search Filters */}
      <section className="py-4 md:py-8 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="grid md:grid-cols-6 gap-4 max-w-4xl mx-auto">
            <div className="col-span-1 md:col-span-2">
              <Input
                placeholder="Search properties..."
                value={filters.query || ''}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                className="w-full"
              />
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <Select value={filters.city || ''} onValueChange={(value) => setFilters({ ...filters, city: value || undefined })}>
                <SelectItem value="">All Cities</SelectItem>
                <SelectItem value="New York">New York</SelectItem>
                <SelectItem value="Los Angeles">Los Angeles</SelectItem>
                <SelectItem value="Chicago">Chicago</SelectItem>
                <SelectItem value="San Francisco">San Francisco</SelectItem>
              </Select>
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <Input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice !== undefined ? filters.minPrice.toString() : ''}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })}
              />
              <Input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice !== undefined ? filters.maxPrice.toString() : ''}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <Select value={filters.minBedrooms !== undefined ? String(filters.minBedrooms) : ''} onValueChange={(value) => setFilters({ ...filters, minBedrooms: value ? Number(value) : undefined })}>
                <SelectItem value="">Bedrooms</SelectItem>
                <SelectItem value="1">1+</SelectItem>
                <SelectItem value="2">2+</SelectItem>
                <SelectItem value="3">3+</SelectItem>
                <SelectItem value="4">4+</SelectItem>
              </Select>
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <Select value={filters.listingType || ''} onValueChange={(value) => setFilters({ ...filters, listingType: (value as Property['listingType']) || undefined })}>
                <SelectItem value="">Listing Type</SelectItem>
                <SelectItem value="RENT">Rent</SelectItem>
                <SelectItem value="SALE">Sale</SelectItem>
              </Select>
            </div>
            
            <div className="col-span-1 md:col-span-2 flex items-end">
              <Button type="submit" className="w-full rounded-xl bg-rentsure-blue text-white px-4 py-2.5 text-sm font-medium hover:bg-rentsure-blue-deep transition-colors">
                Search Properties
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Properties Grid */}
      <section className="py-6 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          {isLoading && !properties.length ? (
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading properties...
            </div>
          ) : properties.length === 0 ? (
            <div className="min-h-[300px] flex items-center justify-center text-slate-500">
              No properties found. Try adjusting your search filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <article
                  key={property.id}
                  className="rounded-2xl bg-white border border-slate-200 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300 cursor-pointer"
                  onClick={() => router.push(`/properties/${property.id}`)}
                >
                  <img
                    src={property.image}
                    alt={property.title}
                    className="h-48 w-full object-cover rounded-t-2xl"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2">{property.title}</h3>
                    <p className="text-slate-500 text-sm line-clamp-1 mb-3">{property.city}</p>
                    
                    <div className="flex items-center gap-2 text-slate-400 text-xs">
                      <span>{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
                      <span>/</span>
                      <span>{property.bathrooms} bath</span>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-border">
                      <span className="font-medium text-slate-700">${property.price.toLocaleString()}/mo</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {hasMore && !isLoading && (
            <div className="py-8 text-center">
              <Button 
                variant="ghost" 
                onClick={() => setPage((p) => p + 1)}
                className="text-slate-500 hover:text-rentsure-blue transition-colors"
              >
                Load More
              </Button>
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={
      <MainLayout title="Properties" showSidebar={false}>
        <section className="py-12 bg-slate-50 min-h-screen">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <article key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
                  <div className="aspect-video bg-slate-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </MainLayout>
    }>
      <PropertiesPageContent />
    </Suspense>
  );
}