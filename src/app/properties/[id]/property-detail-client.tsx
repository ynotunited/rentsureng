'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Property, PropertyImage } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { MapPinIcon, HomeIcon, BedIcon, BathIcon, SquareIcon, CalendarIcon, UserIcon, PhoneIcon, MailIcon, HeartIcon, Share2Icon, ChevronLeftIcon, ChevronRightIcon, XIcon, MessageCircleIcon } from 'lucide-react';

interface PropertyDetailClientProps {
  property: Property;
}

export function PropertyDetailClient({ property }: PropertyDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    moveInDate: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const primaryImages = property.images?.filter((img: PropertyImage) => img.isPrimary) || property.images || [];
  const allImages = property.images || [];

  const currentImage = allImages[currentImageIndex];

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/properties/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          ...inquiryForm,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setShowContactModal(false);
        setInquiryForm({ name: '', email: '', phone: '', message: '', moveInDate: '' });
        alert('Your inquiry has been sent successfully!');
      } else {
        setSubmitError(data.error || 'Failed to send inquiry');
      }
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout title={property.title} showSidebar={false}>
      {/* Image Gallery */}
      <section className="relative">
        <div className="aspect-video w-full bg-slate-100">
          {currentImage ? (
            <img
              src={currentImage.url}
              alt={`${property.title} - Image ${currentImageIndex + 1}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              No images available
            </div>
          )}
        </div>

        {/* Image Navigation */}
        {allImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {allImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={cn(
                  'w-2 h-2 rounded-full transition-colors',
                  index === currentImageIndex
                    ? 'bg-white'
                    : 'bg-white/50 hover:bg-white/75'
                )}
                aria-label={`View image ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Image Thumbnails */}
        {allImages.length > 1 && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2 pb-4">
            <ScrollArea className="flex gap-2 max-w-[80%] px-4">
              {allImages.map((img, index) => (
                <button
                  key={img.id}
                  onClick={() => setCurrentImageIndex(index)}
                  className={cn(
                    'relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all',
                    index === currentImageIndex
                      ? 'border-rentsure-blue'
                      : 'border-transparent hover:border-slate-300'
                  )}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </ScrollArea>
          </div>
        )}

        {/* Property Type Badge */}
        <div className="absolute top-4 left-4">
          <Badge variant="outline" className="bg-white/90 backdrop-blur-sm text-slate-900">
            {property.propertyType}
          </Badge>
        </div>

        {/* Listing Type Badge */}
        <div className="absolute top-4 right-4">
          <Badge variant={property.listingType === 'RENT' ? 'default' : 'secondary'} className="bg-white/90 backdrop-blur-sm">
            {property.listingType === 'RENT' ? 'For Rent' : 'For Sale'}
          </Badge>
        </div>

        {/* Favorite Button */}
        <button
          className="absolute top-12 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
          aria-label="Add to favorites"
        >
          <HeartIcon className="w-5 h-5 text-slate-600" />
        </button>
      </section>

      {/* Property Details */}
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Title & Location */}
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">{property.title}</h1>
                <div className="flex items-center gap-2 text-slate-500">
                  <MapPinIcon className="w-5 h-5" />
                  <span>{property.city}, {property.state}</span>
                  {property.neighborhood && (
                    <>
                      <span>/</span>
                      <span>{property.neighborhood}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Price & Key Features */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-slate-50 rounded-2xl">
                <div className="flex items-baseline gap-4">
                  <span className="text-4xl font-bold text-rentsure-blue">
                    {property.listingType === 'RENT' ? '$' : '$'}{formatCurrency(property.price)}
                  </span>
                  {property.listingType === 'RENT' && <span className="text-slate-500">/ month</span>}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2">
                    <BedIcon className="w-5 h-5 text-slate-400" />
                    <span className="font-medium text-slate-700">{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BathIcon className="w-5 h-5 text-slate-400" />
                    <span className="font-medium text-slate-700">{property.bathrooms} bath{property.bathrooms !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <SquareIcon className="w-5 h-5 text-slate-400" />
                    <span className="font-medium text-slate-700">{property.squareFeet?.toLocaleString()} sq ft</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              {property.description && (
                <div className="prose prose-slate max-w-none">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4">Description</h2>
                  <p className="text-slate-600 leading-relaxed">{property.description}</p>
                </div>
              )}

              {/* Amenities */}
              {property.amenities?.length && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity: string) => (
                      <Badge key={amenity} variant="outline" className="gap-1">
                        <HomeIcon className="w-4 h-4" />
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Map Section */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Location</h2>
                <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden relative">
                  {property.latitude && property.longitude ? (
                    <iframe
                      title="Property location"
                      src={`https://maps.google.com/maps?q=${property.latitude},${property.longitude}&hl=en&z=15&output=embed`}
                      className="w-full h-full border-0"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      Map not available
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar - Contact & Info */}
            <div className="space-y-6">
              {/* Contact Card */}
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-xl">Contact Agent</CardTitle>
                  <CardDescription>Get more details or schedule a viewing</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={property.landlord?.avatar || property.agent?.avatar || '/placeholder-avatar.svg'} alt="Agent" />
                      <AvatarFallback>
                        {property.landlord?.name?.charAt(0) || property.agent?.name?.charAt(0) || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-slate-900">
                        {property.landlord?.name || property.agent?.name || 'Property Agent'}
                      </p>
                      <p className="text-sm text-slate-500 capitalize">
                        {property.landlord ? 'Landlord' : property.agent ? 'Agent' : 'Contact'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {property.landlord?.phone || property.agent?.phone ? (
                      <a
                        href={`tel:${property.landlord?.phone || property.agent?.phone}`}
                        className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-200 hover:border-rentsure-blue hover:bg-rentsure-blue/5 transition-colors"
                      >
                        <PhoneIcon className="w-5 h-5 text-rentsure-blue" />
                        <span className="text-slate-700">Call</span>
                      </a>
                    ) : null}
                    {property.landlord?.email || property.agent?.email ? (
                      <a
                        href={`mailto:${property.landlord?.email || property.agent?.email}`}
                        className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-200 hover:border-rentsure-blue hover:bg-rentsure-blue/5 transition-colors"
                      >
                        <MailIcon className="w-5 h-5 text-rentsure-blue" />
                        <span className="text-slate-700">Email</span>
                      </a>
                    ) : null}
                    <button
                      onClick={() => setShowContactModal(true)}
                      className="flex items-center gap-3 w-full p-3 rounded-xl bg-rentsure-blue text-white hover:bg-rentsure-blue-deep transition-colors"
                    >
                      <MessageCircleIcon className="w-5 h-5" />
                      <span>Send Inquiry</span>
                    </button>
                    <button
                      className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-200 hover:border-rentsure-blue hover:bg-rentsure-blue/5 transition-colors"
                    >
                      <CalendarIcon className="w-5 h-5 text-rentsure-blue" />
                      <span className="text-slate-700">Schedule Viewing</span>
                    </button>
                    <button
                      className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-200 hover:border-rentsure-blue hover:bg-rentsure-blue/5 transition-colors"
                    >
                      <Share2Icon className="w-5 h-5 text-rentsure-blue" />
                      <span className="text-slate-700">Share Property</span>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Property Highlights */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Property Highlights</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-4">
                    <div className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                      <dt className="text-slate-500">Property Type</dt>
                      <dd className="font-medium text-slate-900">{property.propertyType}</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <dt className="text-slate-500">Listing Type</dt>
                      <dd className="font-medium text-slate-900 capitalize">{property.listingType.toLowerCase()}</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <dt className="text-slate-500">Bedrooms</dt>
                      <dd className="font-medium text-slate-900">{property.bedrooms}</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <dt className="text-slate-500">Bathrooms</dt>
                      <dd className="font-medium text-slate-900">{property.bathrooms}</dd>
                    </div>
                    {property.squareFeet && (
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <dt className="text-slate-500">Square Feet</dt>
                        <dd className="font-medium text-slate-900">{property.squareFeet.toLocaleString()}</dd>
                      </div>
                    )}
                    {property.yearBuilt && (
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <dt className="text-slate-500">Year Built</dt>
                        <dd className="font-medium text-slate-900">{property.yearBuilt}</dd>
                      </div>
                    )}
                    {property.parkingSpaces && (
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <dt className="text-slate-500">Parking</dt>
                        <dd className="font-medium text-slate-900">{property.parkingSpaces} space{property.parkingSpaces !== 1 ? 's' : ''}</dd>
                      </div>
                    )}
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <dt className="text-slate-500">Available From</dt>
                      <dd className="font-medium text-slate-900">{property.availableFrom ? formatDate(property.availableFrom) : 'Immediately'}</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-slate-500">Status</dt>
                      <dd className="font-medium text-slate-900 capitalize">{property.status.toLowerCase()}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Contact Agent</h2>
              <button
                onClick={() => setShowContactModal(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInquiry} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                <Input
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  required
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <Input
                  type="email"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  required
                  placeholder="your@email.com"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Phone (optional)</label>
                <Input
                  type="tel"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Move-in Date (optional)</label>
                <Input
                  type="date"
                  value={inquiryForm.moveInDate}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, moveInDate: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Message</label>
                <textarea
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-rentsure-blue focus:ring-2 focus:ring-rentsure-blue/20 focus:outline-none text-slate-900 placeholder-slate-400 resize-none"
                  placeholder="Hi, I'm interested in this property..."
                  required
                />
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-100 text-rose-700 text-sm">
                  {submitError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowContactModal(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} className="flex-1">
                  Send Inquiry
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}