import React from 'react';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { PageRoute } from '../types/workshop';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { db } = useStudio();
  const { settings } = db;

  return (
    <footer className="bg-[#22261c] text-[#f6f0e8] border-t border-[#22261c]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#f6f0e8]/15">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#dce8b8]">
              {settings.brandName}
            </h2>
            <p className="font-serif italic text-lg text-[#f3a2c4]">
              “{settings.tagline}”
            </p>
            <p className="text-sm text-[#f6f0e8]/75 max-w-md leading-relaxed">
              Creative cheesecake workshop studio yang menghadirkan ruang hangat untuk belajar,
              mencoba pengalaman baking baru, dan membawa pulang karya manis buatan tangan sendiri.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#dce8b8]">Explore Studio</p>
            <ul className="space-y-2.5 text-sm text-[#f6f0e8]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#dce8b8] transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#dce8b8] transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('workshop')}
                  className="hover:text-[#dce8b8] transition-colors"
                >
                  Our Workshop & Schedule
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-[#dce8b8] transition-colors"
                >
                  Gallery & Testimonials
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('participant')}
                  className="hover:text-[#f3a2c4] transition-colors"
                >
                  Participant Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#dce8b8] transition-colors"
                >
                  Admin Studio Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info Column */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#dce8b8]">Visit & Connect</p>
            <ul className="space-y-3 text-sm text-[#f6f0e8]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#dce8b8] shrink-0 mt-0.5" />
                <span>{settings.studioAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#dce8b8] shrink-0" />
                <span>WhatsApp: {settings.whatsapp}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#f3a2c4] shrink-0" />
                <span>{settings.instagram}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#dce8b8] shrink-0" />
                <span>{settings.email}</span>
              </li>
            </ul>
            <p className="text-xs text-[#f6f0e8]/60 pt-1">Jam Studio: {settings.studioHours}</p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#f6f0e8]/60">
          <p>© {new Date().getFullYear()} {settings.brandName} Creative Workshop Studio. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('contact', 'faq-section')}
              className="hover:text-[#f6f0e8] transition-colors"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="text-[#dce8b8] hover:underline font-medium"
            >
              Book a Workshop
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
