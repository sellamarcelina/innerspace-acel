import React, { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { StudioProvider, useStudio } from './context/StudioContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { ParticipantDashboardPage } from './pages/ParticipantDashboardPage';
import { WorkshopPage } from './pages/WorkshopPage';
import { PageRoute } from './types/workshop';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'workshop',
  'gallery',
  'contact',
  'booking',
  'participant',
  'admin',
];

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim() as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

const AppShell: React.FC = () => {
  const { isLoading } = useStudio();
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => parseHashRoute());
  const [bookingPrefill, setBookingPrefill] = useState<{
    workshopId?: string;
    sessionId?: string;
  }>({});
  const [participantPrefill, setParticipantPrefill] = useState<{
    bookingCode?: string;
    email?: string;
  }>({});

  useEffect(() => {
    const onHashChange = () => {
      setCurrentRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: PageRoute, sectionId?: string) => {
    setCurrentRoute(route);
    if (window.location.hash !== `#${route}`) {
      window.location.hash = route;
    }
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBookSession = useCallback(
    (workshopId: string, sessionId?: string) => {
      setBookingPrefill({ workshopId, sessionId });
      navigate('booking');
    },
    [navigate]
  );

  const handleViewParticipantBooking = useCallback(
    (bookingCode: string, email: string) => {
      setParticipantPrefill({ bookingCode, email });
      navigate('participant');
    },
    [navigate]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f6f0e8] flex flex-col">
        <div className="h-16 border-b border-[#22261c]/10 bg-[#f6f0e8]" />
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-6 animate-pulse">
          <div className="h-8 w-56 bg-[#dce8b8]/60 rounded-xl" />
          <div className="h-24 w-full max-w-2xl bg-[#ede4d8] rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="h-64 bg-[#ede4d8] rounded-3xl" />
            <div className="h-64 bg-[#ede4d8] rounded-3xl" />
            <div className="h-64 bg-[#ede4d8] rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f0e8] text-[#22261c]">
      <Navbar currentRoute={currentRoute} onNavigate={navigate} />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage onNavigate={navigate} onBookSession={handleBookSession} />
        )}
        {currentRoute === 'about' && <AboutPage onNavigate={navigate} />}
        {currentRoute === 'workshop' && (
          <WorkshopPage onBookSession={handleBookSession} />
        )}
        {currentRoute === 'gallery' && <GalleryPage />}
        {currentRoute === 'contact' && <ContactPage />}
        {currentRoute === 'booking' && (
          <BookingPage
            initialWorkshopId={bookingPrefill.workshopId}
            initialSessionId={bookingPrefill.sessionId}
            onNavigate={navigate}
            onViewParticipantBooking={handleViewParticipantBooking}
          />
        )}
        {currentRoute === 'participant' && (
          <ParticipantDashboardPage
            initialBookingCode={participantPrefill.bookingCode}
            initialEmail={participantPrefill.email}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'admin' && <AdminDashboardPage onNavigate={navigate} />}
      </main>

      {currentRoute !== 'admin' && <Footer onNavigate={navigate} />}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StudioProvider>
      <AppShell />
    </StudioProvider>
  );
}
