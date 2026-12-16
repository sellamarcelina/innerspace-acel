import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute } from '../types/workshop';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; route: PageRoute; sectionId?: string }[] = [
    { label: 'Home', route: 'home' },
    { label: 'About', route: 'about' },
    { label: 'Our Workshop', route: 'workshop' },
    { label: 'Gallery', route: 'gallery' },
    { label: 'FAQ', route: 'contact', sectionId: 'faq-section' },
    { label: 'Contact', route: 'contact' },
  ];

  const handleLinkClick = (route: PageRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#f6f0e8]/95 backdrop-blur-md border-b border-[#22261c]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark (single text element) */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#5e8a17] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5e8a17] rounded-md px-1"
        >
          INNERSPACE
        </button>

        {/* Zone 2: Primary Text Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.route &&
              !(item.label === 'FAQ' && currentRoute === 'contact');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.route, item.sectionId)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#5e8a17] border-[#5e8a17]'
                    : 'text-[#22261c]/80 border-transparent hover:text-[#5e8a17] hover:border-[#5e8a17]/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('participant')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
              currentRoute === 'participant'
                ? 'text-[#d94d86] border-[#d94d86]'
                : 'text-[#22261c]/80 border-transparent hover:text-[#d94d86]'
            }`}
          >
            My Booking
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
              currentRoute === 'admin'
                ? 'text-[#5e8a17] border-[#5e8a17]'
                : 'text-[#59604d] border-transparent hover:text-[#22261c]'
            }`}
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('booking')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            Book a Class
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-xl border border-[#22261c]/15 text-[#22261c] hover:bg-[#ede4d8] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#22261c]/10 bg-[#f6f0e8] px-4 py-4 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.route, item.sectionId)}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                currentRoute === item.route
                  ? 'bg-[#dce8b8] text-[#22261c] font-semibold'
                  : 'text-[#22261c]/85 hover:bg-[#ede4d8]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#22261c]/10 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleLinkClick('participant')}
              className={`px-4 py-3 rounded-xl text-sm font-medium text-center border ${
                currentRoute === 'participant'
                  ? 'bg-[#f3a2c4]/40 border-[#d94d86] text-[#22261c]'
                  : 'border-[#22261c]/15 text-[#22261c]'
              }`}
            >
              My Booking
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`px-4 py-3 rounded-xl text-sm font-medium text-center border ${
                currentRoute === 'admin'
                  ? 'bg-[#dce8b8] border-[#5e8a17] text-[#22261c]'
                  : 'border-[#22261c]/15 text-[#22261c]'
              }`}
            >
              Admin Studio
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleLinkClick('booking')}
            className="w-full mt-2 px-5 py-3 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold text-center"
          >
            Register / Book a Class
          </button>
        </div>
      )}
    </header>
  );
};
