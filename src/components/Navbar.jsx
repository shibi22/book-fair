import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Menu, ShoppingBag, X } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';

export function Navbar() {
  const { cartSummary, setCartOpen, settings } = useBookFair();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoAvailable, setLogoAvailable] = useState(true);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/books', label: 'All Books' },
    { to: '/activities', label: 'Thirukkural & Quiz' },
    { to: '/gallery', label: 'Memories' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF5]/95 backdrop-blur-md border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 min-h-[44px] focus-visible:outline-none"
        >
          {logoAvailable ? (
            <img
              src="/logo.png"
              alt="DYFI Book Fair 2027"
              className="h-10 w-auto object-contain"
              onError={() => setLogoAvailable(false)}
            />
          ) : (
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#C8102E] text-[#FFFBF5] shadow-xs">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
          )}
          <div className="leading-tight">
            <span className="block font-display font-extrabold text-base sm:text-lg text-[#1F1A24]">
              {settings.fair_title}
            </span>
            <span className="block text-[11px] font-semibold text-[#8F0A20] tracking-wide">
              Koyambedu • Jan 1, 2027
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {navLinks.map((link) => {
            const isActive =
              link.to === '/'
                ? location.pathname === '/' && !location.hash
                : location.pathname === link.to;
            return link.to.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.to}
                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-[#1F1A24] hover:bg-[#F6EFE4] hover:text-[#C8102E] transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#C8102E]/10 text-[#C8102E]'
                    : 'text-[#1F1A24] hover:bg-[#F6EFE4] hover:text-[#C8102E]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open book enquiry list (${cartSummary.count} items)`}
            className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[44px] rounded-full bg-[#1F1A24] text-[#FFFBF5] text-sm font-semibold hover:bg-[#C8102E] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">My List</span>
            {cartSummary.count > 0 && (
              <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FFB000] text-[#1F1A24] text-xs font-extrabold">
                {cartSummary.count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E8DCCB] bg-white text-[#1F1A24] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-[#E8DCCB] bg-[#FFFBF5] px-4 py-3 space-y-1"
          aria-label="Mobile Navigation"
        >
          {navLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold text-[#1F1A24] hover:bg-[#F6EFE4]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold text-[#1F1A24] hover:bg-[#F6EFE4]"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>
      )}
    </header>
  );
}
