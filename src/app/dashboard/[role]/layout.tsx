'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
}

const roleNavigation: Record<string, Array<{ label: string; href: string }>> = {
  RENTER: [
    { label: 'Dashboard', href: '/app/dashboard/renter' },
    { label: 'Saved Properties', href: '/app/dashboard/renter/saved' },
    { label: 'Applications', href: '/app/dashboard/renter/applications' },
    { label: 'Rent Score', href: '/app/dashboard/renter/rent-score' },
    { label: 'Documents', href: '/app/dashboard/renter/documents' },
    { label: 'Messages', href: '/app/dashboard/renter/messages' },
    { label: 'Notifications', href: '/app/dashboard/renter/notifications' },
    { label: 'Payments', href: '/app/dashboard/renter/payments' },
    { label: 'Profile', href: '/app/dashboard/renter/profile' },
  ],
  LANDLORD: [
    { label: 'Properties', href: '/app/dashboard/landlord' },
    { label: 'Applications', href: '/app/dashboard/landlord/applications' },
    { label: 'Messages', href: '/app/dashboard/landlord/messages' },
    { label: 'Payments', href: '/app/dashboard/landlord/payments' },
    { label: 'Documents', href: '/app/dashboard/landlord/documents' },
    { label: 'Profile', href: '/app/dashboard/landlord/profile' },
  ],
  AGENT: [
    { label: 'Properties', href: '/app/dashboard/agent' },
    { label: 'Applications', href: '/app/dashboard/agent/applications' },
    { label: 'Messages', href: '/app/dashboard/agent/messages' },
    { label: 'Payments', href: '/app/dashboard/agent/payments' },
    { label: 'Documents', href: '/app/dashboard/agent/documents' },
    { label: 'Profile', href: '/app/dashboard/agent/profile' },
  ],
  ADMIN: [
    { label: 'Users', href: '/app/dashboard/admin' },
    { label: 'Properties', href: '/app/dashboard/admin/properties' },
    { label: 'Applications', href: '/app/dashboard/admin/applications' },
    { label: 'Payments', href: '/app/dashboard/admin/payments' },
    { label: 'Reports', href: '/app/dashboard/admin/reports' },
    { label: 'Settings', href: '/app/dashboard/admin/settings' },
  ],
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navigation = user ? roleNavigation[user.role] || [] : [];

  const layoutUser = user ? {
    name: user.name,
    avatar: user.avatar,
    role: user.role,
  } : undefined;

  return (
    <MainLayout
      title="Dashboard"
      showSidebar={false}
      user={layoutUser}
      onLogout={handleLogout}
    >
      {isLoading ? (
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading...
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="w-64 bg-white border-r border-border flex-shrink-0 hidden lg:block">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-slate-900">Menu</h2>
            </div>

            <nav className="p-2">
              {navigation.map((item, index) => (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className="w-full justify-start px-4 py-3 text-left text-sm font-medium rounded-xl mb-2 hover:bg-slate-50 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {user && (
              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rentsure-blue/10 flex items-center justify-center">
                    <span className="text-rentsure-blue font-medium">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</p>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      )}
    </MainLayout>
  );
}