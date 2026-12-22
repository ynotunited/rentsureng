'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { ChevronDownIcon, ArrowRightIcon, StarIcon, MessageCircleIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function HomePage() {
  return (
    <MainLayout title="RentSure" showSidebar={false}>
      {/* Hero Section */}
      <section className="relative min-h-[600px] bg-gradient-to-b from-rentsure-blue-deep to-slate-900 text-white overflow-hidden pt-20">

        {/* Decorative shapes */}
        <div className="absolute -top-4 -right-4 w-64 h-64 bg-rentsure-blue/10 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-4 -left-4 w-80 h-80 bg-slate-500/10 rounded-full blur-3xl opacity-50"></div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tighter mb-4">
              Find Your Perfect Rental
            </h1>
            <p className="text-lg md:text-xl text-slate-100 max-w-2xl mx-auto mb-8 leading-relaxed">
              Search thousands of verified properties. Filter by location, price, and amenities.
              Start your rental journey with confidence today.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="/properties" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-slate-900 font-medium text-sm hover:bg-slate-50 transition-colors">
                <ChevronDownIcon className="h-4 w-4" />
                Search Properties
              </a>
              <a href="/signup" className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-white font-medium text-sm hover:bg-rentsure-blue transition-colors">
                <ArrowRightIcon className="h-4 w-4" />
                Create Account
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-rentsure-blue/10 flex items-center justify-center mb-4">
              <MapPinIcon className="h-6 w-6 text-rentsure-blue" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Verified Listings</h3>
            <p className="text-slate-500 text-sm">Every property is verified for authenticity and accuracy.</p>
          </div>

          {/* Feature 2 */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
              <StarIcon className="h-6 w-6 text-emerald-500" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Rent Score</h3>
            <p className="text-slate-500 text-sm">Get a confidence score for each property to help you decide faster.</p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-sky-100 flex items-center justify-center mb-4">
              <MessageCircleIcon className="h-6 w-6 text-sky-500" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Direct Messaging</h3>
            <p className="text-slate-500 text-sm">Contact landlords and agents directly through our platform.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 md:py-32 bg-gradient-to-b from-rentsure-blue-deep to-slate-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Trusted by Thousands</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Join over 100,000 renters and landlords who trust RentSure for their rental needs.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <TestimonialCard author="Sarah J." location="San Francisco, CA" rating={5}>
              "Found my dream apartment in just 2 weeks! The rent score feature really helped me make a confident decision."
            </TestimonialCard>

            <TestimonialCard author="Michael T." location="New York, NY" rating={4}>
              "Finally a platform that's transparent about property quality. Much better than Craigslist."
            </TestimonialCard>

            <TestimonialCard author="Emily R." location="Chicago, IL" rating={5}>
              "The messaging system is seamless. I was able to talk directly with the landlord before viewing."
            </TestimonialCard>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

interface TestimonialCardProps {
  author: string;
  location: string;
  rating: number;
  children: React.ReactNode;
}

function TestimonialCard({ author, location, rating, children }: TestimonialCardProps) {
  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700/20">
      <div className="flex items-start gap-3">
        <Avatar name={author} size="sm" className="flex-shrink-0" />
        <div className="flex-1">
          <p className="text-slate-300 leading-relaxed">{children}</p>
          <div className="mt-3 flex items-center gap-1">
            <StarIcon className="h-3 w-3 text-amber-500" />
            <span className="text-slate-400 font-medium">{rating}/5</span>
            <span className="text-slate-500 text-sm"> · {location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Icon components
const MapPinIcon = ({ className }: { className?: string }) => (
  <svg className={`fill-current h-6 w-6 ${className || ''}`} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm0 2c1.103 0 2.04.897 2.04 2s-.937 2-2.04 2-2.04-.897-2.04-2 .937-2 2.04-2zm1 6.538l3.614-2.075L17 8.068l-3.358 1.823 1.065 3.605L14 16.68l-2.735-1.481L9.5 14.45l-1.065-3.605L5 8.068l-3.358-1.823L8.386 6.012z" />
  </svg>
);

// Avatar component inline since it might not exist in UI
function Avatar({ name, size = "md", className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };
  return (
    <div className={cn('rounded-full bg-rentsure-blue/10 flex items-center justify-center font-medium text-rentsure-blue', sizeClasses[size], className)}>
      {initials}
    </div>
  );
}