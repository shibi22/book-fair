import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Palette,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { BookCard } from '../components/BookCard';
import { BookDetailModal } from '../components/BookDetailModal';
import { PersonalizedRecommender } from '../components/PersonalizedRecommender';
import { RegistrationModal } from '../components/RegistrationModal';
import {
  ArtsIllustration,
  GamesIllustration,
  SportsIllustration,
} from '../components/Illustrations';

const HERO_MEDIA = [
  { id: 'slider-1', type: 'image', src: '/images/slider-1.png', alt: 'DYFI Book Fair Highlight 1' },
  { id: 'video-1', type: 'video', desktopId: 'Ftum2Ptck0I', mobileId: 'Ftum2Ptck0I' },
  { id: 'video-2', type: 'video', desktopId: 'BuS15yCSN0s', mobileId: 'J17h_QAWE5A' },
  { id: 'slider-2', type: 'image', src: '/images/slider-2.png', alt: 'DYFI Book Fair Highlight 2' },
];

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

  // Hero background media state (persistent YT.Player, immediate autoplay, silent sound unlock)
  const [slideIdx, setSlideIdx] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isMuted, setIsMuted] = useState(false);
  const userMutedRef = useRef(false);
  const gestureUnlockedRef = useRef(false);
  const ytContainerRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const activeSlideRef = useRef(HERO_MEDIA[0]);
  activeSlideRef.current = HERO_MEDIA[slideIdx];

  // Track first user gesture across the entire page (including during the 3s opening image)
  useEffect(() => {
    const markGesture = () => {
      gestureUnlockedRef.current = true;
      const p = ytPlayerRef.current;
      if (p && !userMutedRef.current) {
        try {
          p.unMute?.();
          p.setVolume?.(100);
          setIsMuted(false);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('pointerdown', markGesture, { passive: true });
    window.addEventListener('touchstart', markGesture, { passive: true });
    window.addEventListener('keydown', markGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', markGesture);
      window.removeEventListener('touchstart', markGesture);
      window.removeEventListener('keydown', markGesture);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Image slides stay 3 seconds; video slides wait for YT.PlayerState.ENDED
  useEffect(() => {
    const current = HERO_MEDIA[slideIdx];
    if (current.type !== 'image') return;
    const timer = setTimeout(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_MEDIA.length);
    }, 3000);
    return () => clearTimeout(timer);
  }, [slideIdx]);

  // Preload YouTube IFrame API once and reuse one persistent YT.Player
  useEffect(() => {
    const current = HERO_MEDIA[slideIdx];
    if (current.type !== 'video') {
      ytPlayerRef.current?.pauseVideo?.();
      return;
    }

    const videoId = isDesktop ? current.desktopId : current.mobileId;
    let cancelled = false;

    const attachAutoUnmuteOnGesture = (player) => {
      const unlock = () => {
        if (cancelled || userMutedRef.current) return;
        try {
          player.unMute?.();
          player.setVolume?.(100);
          player.playVideo?.();
          setIsMuted(false);
        } catch {
          // ignore
        }
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('touchstart', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
      window.addEventListener('touchstart', unlock, { once: true, passive: true });
      window.addEventListener('keydown', unlock, { once: true, passive: true });
    };

    const mountOrLoad = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;

      // Reuse existing player if already mounted
      if (ytPlayerRef.current && typeof ytPlayerRef.current.loadVideoById === 'function') {
        try {
          if (!userMutedRef.current) {
            ytPlayerRef.current.unMute();
            ytPlayerRef.current.setVolume(100);
            setIsMuted(false);
          }
          ytPlayerRef.current.loadVideoById(videoId);
          return;
        } catch {
          // Fall through to recreate if needed
        }
      }

      ytContainerRef.current.innerHTML = '';
      const target = document.createElement('div');
      ytContainerRef.current.appendChild(target);

      ytPlayerRef.current = new window.YT.Player(target, {
        videoId,
        playerVars: {
          autoplay: 1,
          mute: 0,
          controls: 0,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          loop: 0,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            try {
              if (!userMutedRef.current) {
                event.target.unMute();
                event.target.setVolume(100);
                setIsMuted(false);
              }
              event.target.playVideo();

              // Only if no user gesture has occurred yet AND playback hasn't started after 1200ms,
              // fall back to muted autoplay so the video still plays, then auto-unmute on first tap.
              if (!gestureUnlockedRef.current && !userMutedRef.current) {
                setTimeout(() => {
                  if (cancelled || gestureUnlockedRef.current || userMutedRef.current) return;
                  const state = event.target.getPlayerState?.();
                  if (state !== 1 && state !== 3) {
                    event.target.mute();
                    setIsMuted(true);
                    event.target.playVideo();
                    attachAutoUnmuteOnGesture(event.target);
                  }
                }, 1200);
              }
            } catch {
              // ignore
            }
          },
          onStateChange: (event) => {
            // When playing (1), keep sound on if user interacted or didn't mute, and sync UI state
            if (event.data === 1) {
              try {
                if (gestureUnlockedRef.current && !userMutedRef.current) {
                  event.target.unMute?.();
                  event.target.setVolume?.(100);
                  setIsMuted(false);
                } else {
                  setIsMuted(Boolean(event.target.isMuted?.()));
                }
              } catch {
                // ignore
              }
            }
            // YT.PlayerState.ENDED === 0 -> advance to next slide only after video ends
            if (event.data === 0 && activeSlideRef.current.type === 'video') {
              setSlideIdx((prev) => (prev + 1) % HERO_MEDIA.length);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountOrLoad();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        mountOrLoad();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [slideIdx, isDesktop]);

  // Cleanup player only on unmount
  useEffect(() => {
    return () => {
      if (ytPlayerRef.current?.destroy) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, []);

  const toggleHeroSound = () => {
    const player = ytPlayerRef.current;
    if (!player) return;
    if (player.isMuted?.() || isMuted) {
      userMutedRef.current = false;
      player.unMute?.();
      player.setVolume?.(100);
      player.playVideo?.();
      setIsMuted(false);
    } else {
      userMutedRef.current = true;
      player.mute?.();
      setIsMuted(true);
    }
  };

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

  const activeSlide = HERO_MEDIA[slideIdx];

  return (
    <main>
      {/* =====================================================================
          1. HERO — Background Video (Desktop >=768px / Mobile <768px) & Sliders + 2 CTAs
      ===================================================================== */}
      <section className="relative overflow-hidden w-full aspect-[9/16] max-h-[82vh] md:aspect-video md:max-h-[85vh] flex items-end justify-center border-b border-[#E8DCCB] bg-[#1F1A24]">
        {/* Fallback poster image underneath */}
        <img
          src="/images/slider-1.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-contain"
        />

        {/* Active background media */}
        {activeSlide.type === 'video' ? (
          <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center bg-[#1F1A24]">
            <div
              ref={ytContainerRef}
              className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
            />
          </div>
        ) : (
          <img
            src={activeSlide.src}
            alt={activeSlide.alt}
            className="absolute inset-0 w-full h-full object-contain bg-[#1F1A24] transition-opacity duration-500"
          />
        )}

        {/* Sound toggle when video slide is active */}
        {activeSlide.type === 'video' && (
          <button
            type="button"
            onClick={toggleHeroSound}
            aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-full bg-[#1F1A24]/75 hover:bg-[#1F1A24] text-white text-xs font-bold backdrop-blur-xs border border-white/20 cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-[#FFB000]" />
                <span>Tap for Sound</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#FFB000]" />
                <span>Sound On</span>
              </>
            )}
          </button>
        )}

        {/* Dark gradient scrim for button legibility */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1F1A24]/85 via-[#1F1A24]/25 to-[#1F1A24]/20 pointer-events-none"
          aria-hidden="true"
        />

        {/* Foreground: Only the two requested buttons */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 flex flex-col items-center justify-end gap-5">
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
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

          {/* Subtle slider switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + HERO_MEDIA.length) % HERO_MEDIA.length)
              }
              aria-label="Previous background slide"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-xs flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {HERO_MEDIA.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-[#FFB000]' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_MEDIA.length)}
              aria-label="Next background slide"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-xs flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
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
