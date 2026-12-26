import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { FAIR_WHATSAPP } from '../lib/supabase';

export function Footer() {
  const { categories, settings } = useBookFair();

  return (
    <footer className="bg-[#1F1A24] text-[#FFFBF5] pt-14 pb-10 border-t-4 border-[#C8102E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/15">
          {/* About */}
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB000]">
              <Sparkles className="w-3.5 h-3.5" /> Year 2 • Chennai
            </p>
            <h2 className="font-display font-extrabold text-2xl mt-2">
              {settings.fair_title}
            </h2>
            <p className="text-sm text-white/75 mt-2.5 leading-relaxed">
              படிப்போம், வளர்வோம். A community book festival bringing affordable Tamil &amp; English books, Thirukkural, quizzes, arts, and sports to students in classes 5 to 8.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display font-bold text-base text-[#FFB000] mb-3">
              Book Categories
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/books?category=${cat.slug}`}
                    className="hover:text-[#FFB000] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Activities */}
          <div>
            <h3 className="font-display font-bold text-base text-[#FFB000] mb-3">
              Activities &amp; Registration
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <a href="/#gifts-games" className="hover:text-[#FFB000] transition-colors">
                  Thirukkural &amp; GK Quiz
                </a>
              </li>
              <li>
                <a href="/#arts" className="hover:text-[#FFB000] transition-colors">
                  Arts: Dance, Music &amp; Painting
                </a>
              </li>
              <li>
                <a href="/#sports" className="hover:text-[#FFB000] transition-colors">
                  Sports: Football, Badminton &amp; Athletics
                </a>
              </li>
              <li>
                <a href="/#memories" className="hover:text-[#FFB000] transition-colors">
                  Memories &amp; Social Impact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Venue */}
          <div>
            <h3 className="font-display font-bold text-base text-[#FFB000] mb-3">
              Venue &amp; Contact
            </h3>
            <p className="text-sm text-white/80 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#FFB000] shrink-0 mt-1" />
              <span>{settings.venue_text}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={`https://wa.me/${FAIR_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F7C8C] text-white text-xs font-bold hover:bg-[#0B5D69] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Enquiry
              </a>
              <a
                href={settings.map_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/25 text-white text-xs font-bold hover:border-[#FFB000] hover:text-[#FFB000] transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Open Map
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>DYFI Koyambedu Unit • {settings.fair_dates}</p>
          <p>
            Offline stall payment only •{' '}
            <Link to="/admin/login" className="underline hover:text-[#FFB000]">
              Organizer Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
