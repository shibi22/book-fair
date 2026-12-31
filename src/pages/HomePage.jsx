import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Palette,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { HERO_SLIDES } from '../data/sampleData';
import { BookCard } from '../components/BookCard';
import { BookDetailModal } from '../components/BookDetailModal';
import { PersonalizedRecommender } from '../components/PersonalizedRecommender';
import { RegistrationModal } from '../components/RegistrationModal';
import {
  ArtsIllustration,
  GamesIllustration,
  ReadingIllustration,
  SportsIllustration,
} from '../components/Illustrations';

export function HomePage() {
  const { books, categories, settings, loading, usingSampleData } = useBookFair();
  const { hash } = useLocation();
  const [selectedBook, setSelectedBook] = useState(null);
  const [regTrack, setRegTrack] = useState(null);

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scrollToTarget = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const headerEl = document.querySelector('header');
      const offset = (headerEl ? headerEl.getBoundingClientRect().height : 72) + 12;
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({
        top: targetY,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    };

    // Wait briefly so mobile stacked layout and lazy/async content settle first
    const timer = setTimeout(() => {
      requestAnimationFrame(scrollToTarget);
    }, 180);

    return () => clearTimeout(timer);
  }, [hash]);

  // Hero carousel state
  const [slideIdx, setSlideIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  // Section 2: Discover Your Perfect Book filters
  const [filterClass, setFilterClass] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterLanguage, setFilterLanguage] = useState('all');
  const [onlyInStock, setOnlyInStock] = useState(true);

  const discoveredBooks = useMemo(() => {
    return books.filter((b) => {
      if (filterClass !== 'all') {
        const cls = Number(filterClass);
        if (cls < b.class_min || cls > b.class_max) return false;
      }
      if (filterCategory !== 'all' && b.category_slug !== filterCategory) return false;
      if (filterLanguage !== 'all' && b.language !== filterLanguage) return false;
      if (onlyInStock && b.stock <= 0) return false;
      return true;
    });
  }, [books, filterClass, filterCategory, filterLanguage, onlyInStock]);

  // Section 4: Featured & best-selling books (sorted by sold_count desc)
  const featuredBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => (b.sold_count || 0) - (a.sold_count || 0))
      .slice(0, 8);
  }, [books]);

  // Shelf spines for interactive hero shelf
  const shelfBooks = useMemo(() => books.slice(0, 7), [books]);

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <main>
      {/* =====================================================================
          1. HERO — Interactive Bookshelf + Carousel + Tamil-first Headline
      ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#E8DCCB] bg-gradient-to-br from-[#FFFBF5] via-[#FFF5E6] to-[#F6EFE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C8102E]/10 border border-[#C8102E]/20 text-[#8F0A20] text-xs font-bold">
                <Calendar className="w-3.5 h-3.5" />
                <span>{settings.fair_dates}</span>
                <span aria-hidden="true">•</span>
                <MapPin className="w-3.5 h-3.5" />
                <span>Koyambedu, Chennai</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#1F1A24] leading-[1.1]">
                <span className="block text-[#C8102E]">படிப்போம், வளர்வோம்.</span>
                <span className="block mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1F1A24]">
                  Discover the joy of reading. Explore the world of possibilities.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#5A5260] max-w-xl leading-relaxed">
                Year 2 of DYFI&apos;s community book festival for students in classes 5 to 8 — affordable Tamil &amp; English books, Thirukkural, quizzes, arts, and sports.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/books"
                  className="min-h-[48px] px-6 rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-[#FFFBF5] font-bold text-sm sm:text-base inline-flex items-center gap-2 shadow-md transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  Explore books
                </Link>
                <a
                  href="#activities"
                  className="min-h-[48px] px-6 rounded-full bg-[#FFB000] hover:bg-[#e59e00] text-[#1F1A24] font-bold text-sm sm:text-base inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Participate in activities
                </a>
              </div>

              {/* Interactive Bookshelf Strip */}
              <div className="pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A5260] mb-2.5">
                  Interactive Bookshelf — Tap a spine to preview
                </p>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="flex items-end gap-2 sm:gap-2.5 p-3.5 rounded-2xl bg-[#1F1A24] border-b-8 border-[#8F0A20] overflow-x-auto shelf-scroll"
                >
                  {shelfBooks.map((book, idx) => (
                    <motion.button
                      key={book.id}
                      type="button"
                      whileHover={{ y: -8 }}
                      transition={{ duration: 0.18 }}
                      onClick={() => setSelectedBook(book)}
                      title={book.name}
                      className="shrink-0 w-11 sm:w-12 rounded-t-md book-spine-shadow text-[#FFFBF5] p-1.5 flex flex-col justify-between items-center cursor-pointer"
                      style={{
                        height: `${104 + (idx % 3) * 14}px`,
                        backgroundColor: book.spine_color || '#C8102E',
                      }}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#FFB000]" />
                      <span
                        className="text-[10px] font-bold leading-tight line-clamp-3 text-center [writing-mode:vertical-rl] rotate-180 max-h-[76px] overflow-hidden"
                      >
                        {book.name}
                      </span>
                      <span className="text-[9px] font-bold opacity-80">
                        ₹{book.selling_price}
                      </span>
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Right Carousel Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#1F1A24] bg-[#FFFFFF] shadow-xl">
                <div className="aspect-[4/3] w-full relative bg-[#F6EFE4] flex items-center justify-center">
                  {activeSlide.type === 'photo' ? (
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.caption}
                      className="w-full h-full object-cover"
                    />
                  ) : activeSlide.variant === 'reading' ? (
                    <ReadingIllustration className="w-full h-full p-4" />
                  ) : (
                    <ArtsIllustration className="w-full h-full p-4" />
                  )}

                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1F1A24]/85 text-[#FFB000] text-xs font-bold">
                    {activeSlide.tag}
                  </span>
                </div>

                <div className="p-4 bg-white border-t border-[#E8DCCB] flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1F1A24] line-clamp-2">
                    {activeSlide.caption}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx(
                          (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                        )
                      }
                      aria-label="Previous highlight"
                      className="w-9 h-9 rounded-full border border-[#E8DCCB] hover:bg-[#F6EFE4] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
                      }
                      aria-label="Next highlight"
                      className="w-9 h-9 rounded-full border border-[#E8DCCB] hover:bg-[#F6EFE4] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          PERSONALIZED BOOK RECOMMENDATION SYSTEM
      ===================================================================== */}
      <PersonalizedRecommender onSelectBook={setSelectedBook} />

      {/* =====================================================================
          2. DISCOVER YOUR PERFECT BOOK (Class, Category, Language, In Stock)
      ===================================================================== */}
      <section id="discover" className="scroll-mt-20 py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F7C8C]">
              Smart Discovery
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#1F1A24] mt-1">
              Discover your perfect book
            </h2>
          </div>
          {usingSampleData && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FFB000]/20 text-[#1F1A24]">
              Preview Catalogue ({books.length} titles)
            </span>
          )}
        </div>

        <div className="paper-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div>
            <label htmlFor="home-class" className="block text-xs font-bold text-[#5A5260] mb-1">
              Student Class
            </label>
            <select
              id="home-class"
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm font-semibold"
            >
              <option value="all">All Classes (5–8)</option>
              <option value="5">Class 5</option>
              <option value="6">Class 6</option>
              <option value="7">Class 7</option>
              <option value="8">Class 8</option>
            </select>
          </div>

          <div>
            <label htmlFor="home-cat" className="block text-xs font-bold text-[#5A5260] mb-1">
              Category
            </label>
            <select
              id="home-cat"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="home-lang" className="block text-xs font-bold text-[#5A5260] mb-1">
              Language
            </label>
            <select
              id="home-lang"
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm font-semibold"
            >
              <option value="all">Tamil &amp; English</option>
              <option value="Tamil">Tamil</option>
              <option value="English">English</option>
            </select>
          </div>

          <div className="flex items-end justify-between gap-2">
            <label className="flex items-center gap-2 min-h-[44px] text-sm font-semibold text-[#1F1A24] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 accent-[#C8102E]"
              />
              In stock only
            </label>
            <Link
              to={`/books?class=${filterClass}&category=${filterCategory}&language=${filterLanguage}`}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F7C8C] text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-[#0B5D69] transition-colors"
            >
              Full List <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-[#F6EFE4] animate-pulse" />
            ))}
          </div>
        ) : discoveredBooks.length === 0 ? (
          <div className="paper-card rounded-2xl p-8 text-center">
            <p className="font-display font-bold text-lg text-[#1F1A24]">
              No books match those exact filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterClass('all');
                setFilterCategory('all');
                setFilterLanguage('all');
                setOnlyInStock(false);
              }}
              className="mt-3 min-h-[44px] px-5 rounded-full bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {discoveredBooks.slice(0, 4).map((book) => (
              <BookCard key={book.id} book={book} onSelect={setSelectedBook} />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          3. CATEGORIES (Image/Art, Name, Description, Available Count, Explore)
      ===================================================================== */}
      <section className="py-12 bg-[#F6EFE4] border-y border-[#E8DCCB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8F0A20]">
              Curated Shelves
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#1F1A24] mt-1">
              Explore by category
            </h2>
          </div>

          <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto pb-2 shelf-scroll">
            {categories.map((cat) => {
              const availableCount = books.filter(
                (b) => b.category_slug === cat.slug && b.stock > 0
              ).length;
              return (
                <div
                  key={cat.slug}
                  className="min-w-[240px] lg:min-w-0 paper-card rounded-2xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="h-2 rounded-full mb-3"
                      style={{ backgroundColor: cat.accent || '#C8102E' }}
                    />
                    <span className="text-xs font-bold text-[#8F0A20]">
                      {cat.name_ta}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#1F1A24] mt-0.5">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#5A5260] mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8DCCB] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F7C8C]">
                      {availableCount} available
                    </span>
                    <Link
                      to={`/books?category=${cat.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C8102E] hover:underline"
                    >
                      Explore <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. FEATURED & BEST-SELLING BOOKS
      ===================================================================== */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
              Most Loved by Readers
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#1F1A24] mt-1">
              Featured &amp; best-selling books
            </h2>
          </div>
          <Link
            to="/books"
            className="min-h-[44px] px-5 rounded-full border-2 border-[#1F1A24] text-[#1F1A24] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#1F1A24] hover:text-white transition-colors self-start sm:self-auto"
          >
            View all books <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredBooks.map((book) => (
            <BookCard key={book.id} book={book} onSelect={setSelectedBook} />
          ))}
        </div>
      </section>

      {/* =====================================================================
          5. GIFTS & GAMES (Thirukkural, GK Quiz, Competitions, Rewards)
      ===================================================================== */}
      <section id="activities" className="scroll-mt-20 py-12 bg-[#1F1A24] text-[#FFFBF5]">
        <div id="gifts-games" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB000]">
                <Trophy className="w-4 h-4" /> Gifts, Quizzes &amp; Rewards
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl">
                Thirukkural, General Knowledge &amp; Educational Games
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl">
                Students in classes 5 to 8 can join supervised Thirukkural recitation, GK quiz rounds (Science, History, Geography &amp; Tamil Literature), and earn Young Reader &amp; Knowledge Explorer badges and book rewards.
              </p>

              {/* Original Plain-Meaning Thirukkural Preview (Marked for Review) */}
              <div className="p-4 rounded-2xl bg-white/8 border border-white/15 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#FFB000]">
                  <span>THIRUKKURAL • COUPLET 391 (FOR REVIEW)</span>
                  <Award className="w-4 h-4" />
                </div>
                <p className="font-display font-bold text-base sm:text-lg text-[#FFFBF5]">
                  கற்க கசடறக் கற்பவை கற்றபின் / நிற்க அதற்குத் தக.
                </p>
                <p className="text-xs text-white/80">
                  <strong>Tamil:</strong> பிழையின்றித் தெளிவாகக் கற்று, கற்ற நல்ல கருத்துகளின்படி வாழ்வதே உண்மையான கல்வி.
                </p>
                <p className="text-xs text-white/75">
                  <strong>English:</strong> Learn thoroughly without confusion, and let your daily actions reflect what you have learned.
                </p>
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setRegTrack('thirukkural')}
                  className="min-h-[48px] px-6 rounded-full bg-[#FFB000] hover:bg-[#e59e00] text-[#1F1A24] font-bold text-sm cursor-pointer transition-colors"
                >
                  Register for Thirukkural &amp; Quiz
                </button>
                <Link
                  to="/activities"
                  className="min-h-[48px] px-6 rounded-full border border-white/30 hover:border-[#FFB000] text-[#FFFBF5] font-bold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  Try Quiz &amp; Kurals <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GamesIllustration className="w-full max-w-md mx-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6 & 7. ARTS & SPORTS (Combined Responsive Band)
      ===================================================================== */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 6. Arts */}
          <div
            id="arts"
            className="paper-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between bg-gradient-to-br from-white to-[#FFF5E6]"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C8102E]">
                <Palette className="w-4 h-4" /> Arts Stage
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1F1A24] mt-1">
                Dance, Music, Painting &amp; Storytelling
              </h2>
              <p className="text-sm text-[#5A5260] mt-2">
                Open creative corners and stage slots for students in classes 5 to 8. Bring your curiosity—materials for group painting are provided at the venue.
              </p>
              <div className="my-5">
                <ArtsIllustration className="w-full max-w-xs mx-auto" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRegTrack('arts')}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Register for Arts
            </button>
          </div>

          {/* 7. Sports */}
          <div
            id="sports"
            className="paper-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between bg-gradient-to-br from-white to-[#EAF6F8]"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F7C8C]">
                <Trophy className="w-4 h-4" /> Sports &amp; Play
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1F1A24] mt-1">
                Football, Badminton, Athletics &amp; More
              </h2>
              <p className="text-sm text-[#5A5260] mt-2">
                Friendly neighbourhood matches, sprint relays, and team games organized alongside the book fair to keep energy high and screens away.
              </p>
              <div className="my-5">
                <SportsIllustration className="w-full max-w-xs mx-auto" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRegTrack('sports')}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-full bg-[#0F7C8C] hover:bg-[#0B5D69] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Register for Sports
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. MEMORIES & SOCIAL IMPACT
      ===================================================================== */}
      <section id="memories" className="py-12 bg-[#F6EFE4] border-t border-[#E8DCCB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border-2 border-[#1F1A24] shadow-lg bg-white">
                <img
                  src="/images/bookfair.jpeg"
                  alt="DYFI Book Fair Year 1 gathering in Koyambedu"
                  loading="lazy"
                  className="w-full h-64 sm:h-72 object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8F0A20]">
                Memories &amp; Social Impact
              </span>
              <h2 className="font-display font-extrabold text-3xl text-[#1F1A24]">
                Year 2 of putting affordable books into young hands
              </h2>
              <p className="text-sm sm:text-base text-[#5A5260] leading-relaxed">
                Last year&apos;s fair at Koyambedu brought parents, teachers, and students together around accessible Tamil and English books. Consented photos, videos, and parent experiences from this year&apos;s festival will be published here once approved.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  'Happy Readers',
                  'Children Receiving Books',
                  'Thirukkural Achievements',
                  'Book Fair Highlights',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-[#E8DCCB] text-[#1F1A24]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#C8102E] hover:underline"
                >
                  View consented gallery <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
      <RegistrationModal track={regTrack} onClose={() => setRegTrack(null)} />
    </main>
  );
}
