import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { Property } from '@/types';
import { PropertyDetailClient } from './property-detail-client';

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { id } = await params;

  // Fetch property server-side
  const property = await fetchProperty(id);

  if (!property) {
    return (
      <MainLayout title="Property Not Found" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-4">Property Not Found</h1>
            <p className="text-slate-500 mb-8">The property you're looking for doesn't exist or has been removed.</p>
            <a href="/properties" className="inline-flex items-center gap-2 rounded-xl bg-rentsure-blue px-6 py-3 text-white font-medium text-sm hover:bg-rentsure-blue-deep transition-colors">
              Browse Properties
            </a>
          </div>
        </div>
      </MainLayout>
    );
  }

  return <PropertyDetailClient property={property} />;
}

async function fetchProperty(id: string): Promise<Property | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/properties/${id}`, {
      next: { tags: [`property-${id}`] },
    });
    
    if (!response.ok) return null;
    const data = await response.json();
    return data.data?.item || null;
  } catch {
    return null;
  }
}