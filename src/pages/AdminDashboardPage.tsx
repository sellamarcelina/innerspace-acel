import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ClipboardList,
  CreditCard,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquareQuote,
  Settings,
  Users,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { PageRoute } from '../types/workshop';
import {
  AdminBookingManagement,
  AdminParticipantManagement,
  AdminPaymentVerification,
} from './admin/AdminBookingsAndPayments';
import {
  AdminFaqManagement,
  AdminGalleryManagement,
  AdminTestimonialsManagement,
  AdminWebsiteSettings,
} from './admin/AdminContentAndSettings';
import { AdminOverview } from './admin/AdminOverview';
import {
  AdminScheduleManagement,
  AdminWorkshopManagement,
} from './admin/AdminWorkshopsAndSchedules';

interface AdminDashboardPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
}) => {
  const { db } = useStudio();
  const [activeTab, setActiveTab] = useState<string>('overview');

  const pendingPaymentsCount = db.payments.filter(
    (p) => p.status === 'Waiting for Verification'
  ).length;

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'workshops', label: 'Workshop Management', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'schedules', label: 'Schedule Management', icon: <Calendar className="w-4 h-4" /> },
    { id: 'participants', label: 'Participant Management', icon: <Users className="w-4 h-4" /> },
    { id: 'bookings', label: 'Booking Management', icon: <ClipboardList className="w-4 h-4" /> },
    {
      id: 'payments',
      label: 'Payment Verification',
      icon: <CreditCard className="w-4 h-4" />,
      count: pendingPaymentsCount,
    },
    { id: 'gallery', label: 'Gallery Management', icon: <ImageIcon className="w-4 h-4" /> },
    {
      id: 'testimonials',
      label: 'Testimonials',
      icon: <MessageSquareQuote className="w-4 h-4" />,
    },
    { id: 'faqs', label: 'FAQ Management', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const activeLabel =
    menuItems.find((item) => item.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f6f0e8]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 shrink-0 rounded-3xl bg-white/90 border border-[#22261c]/10 p-4 lg:sticky lg:top-24">
            <div className="px-3 pb-4 mb-3 border-b border-[#22261c]/10">
              <p className="text-xs font-semibold text-[#5e8a17]">INNERSPACE Studio</p>
              <h1 className="font-serif text-xl font-bold text-[#22261c]">
                Admin Dashboard
              </h1>
            </div>

            <nav
              className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
              aria-label="Admin Navigation"
            >
              {menuItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5e8a17] text-white'
                        : 'text-[#59604d] hover:bg-[#dce8b8]/50 hover:text-[#22261c]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                          active
                            ? 'bg-white text-[#5e8a17]'
                            : 'bg-[#d94d86] text-white'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden lg:block mt-5 pt-4 border-t border-[#22261c]/10 px-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="text-xs font-semibold text-[#5e8a17] hover:underline"
              >
                ← Lihat Website Publik
              </button>
            </div>
          </aside>

          {/* Main Admin Viewport */}
          <main className="flex-1 min-w-0 w-full">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#22261c]/10">
              <div className="text-xs text-[#59604d]">
                <span>Admin Studio</span>
                <span className="mx-2">/</span>
                <span className="font-semibold text-[#22261c]">{activeLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="px-4 py-2 rounded-xl border border-[#5e8a17] text-[#5e8a17] hover:bg-[#dce8b8]/40 text-xs font-semibold whitespace-nowrap"
              >
                + Simulasi Booking Baru
              </button>
            </div>

            {activeTab === 'overview' && <AdminOverview onSelectTab={setActiveTab} />}
            {activeTab === 'workshops' && <AdminWorkshopManagement />}
            {activeTab === 'schedules' && <AdminScheduleManagement />}
            {activeTab === 'participants' && <AdminParticipantManagement />}
            {activeTab === 'bookings' && <AdminBookingManagement />}
            {activeTab === 'payments' && <AdminPaymentVerification />}
            {activeTab === 'gallery' && <AdminGalleryManagement />}
            {activeTab === 'testimonials' && <AdminTestimonialsManagement />}
            {activeTab === 'faqs' && <AdminFaqManagement />}
            {activeTab === 'settings' && <AdminWebsiteSettings />}
          </main>
        </div>
      </div>
    </div>
  );
};
