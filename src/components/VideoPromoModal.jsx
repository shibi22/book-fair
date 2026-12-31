import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';

const PROMO_VIDEO_URL =
  'https://zbrfzmxvofzkmfdtwrsw.supabase.co/storage/v1/object/public/fair-videos/gemini_generated_video_237c30ea.mp4';
const SESSION_KEY = 'dyfi_promo_video_seen';

export function VideoPromoModal() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [open, setOpen] = useState(false);
  const firstPathRef = useRef(pathname);

  const triggerPopup = () => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === 'true') return;
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    setOpen(true);
  };

  useEffect(() => {
    if (isAdminRoute) {
      setOpen(false);
      return;
    }

    try {
      if (sessionStorage.getItem(SESSION_KEY) === 'true') return;
    } catch {
      // ignore
    }

    // 1. Trigger after 12 seconds on any visitor page (or 2.5s if navigated to another page)
    const navigatedAway = pathname !== firstPathRef.current;
    const delay = navigatedAway ? 12000 : 12000;
    const timerId = setTimeout(triggerPopup, delay);

    // 2. Trigger when user scrolls near the bottom of the page
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight <= window.innerHeight + 100) return;
      if (window.scrollY + window.innerHeight >= docHeight - 240) {
        triggerPopup();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timerId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname, isAdminRoute]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (isAdminRoute) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A24]/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-video-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-[#1F1A24] border border-white/15 shadow-2xl"
          >
            <div className="px-5 py-3.5 flex items-center justify-between bg-[#1F1A24] border-b border-white/10">
              <div className="flex items-center gap-2 text-[#FFB000]">
                <Sparkles className="w-4 h-4" />
                <h2 id="promo-video-title" className="font-display font-bold text-sm sm:text-base text-[#FFFBF5]">
                  DYFI Book Fair 2027 • Special Message
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close video popup"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#C8102E] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              <video
                ref={(el) => {
                  if (!el) return;
                  el.muted = false;
                  el.play().catch(() => {
                    el.muted = true;
                    el.play().catch(() => {});
                  });
                }}
                src={PROMO_VIDEO_URL}
                autoPlay
                controls
                playsInline
                className="w-full h-full object-contain"
                onEnded={() => setOpen(false)}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
