import React, { useMemo, useState } from 'react';
import { Camera, Video } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';

const GALLERY_CATEGORIES = [
  'Happy Readers',
  'Children Receiving Books',
  'Thirukkural Achievements',
  'Book Fair Highlights',
  'Parent and Student Experiences',
];

export function GalleryPage() {
  const { galleryItems } = useBookFair();
  const [selectedCat, setSelectedCat] = useState('All');

  // Strict consent + published gate: never show unconsented or unpublished items
  const approvedItems = useMemo(
    () =>
      galleryItems.filter(
        (item) => item.is_published === true && item.parent_consent_confirmed === true
      ),
    [galleryItems]
  );

  // Only show categories that actually have approved items (hide empty sections)
  const nonEmptyCategories = useMemo(
    () =>
      GALLERY_CATEGORIES.filter((cat) =>
        approvedItems.some((item) => item.category === cat)
      ),
    [approvedItems]
  );

  const visibleItems = useMemo(() => {
    if (selectedCat === 'All') return approvedItems;
    return approvedItems.filter((i) => i.category === selectedCat);
  }, [approvedItems, selectedCat]);

  return (
    <main className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[70vh] space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8F0A20]">
          <Camera className="w-4 h-4" /> Consent-Verified Memories
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#1F1A24] mt-1">
          Memories &amp; Social Impact
        </h1>
        <p className="text-sm sm:text-base text-[#5A5260] mt-2 max-w-2xl">
          Every photo, video, and experience here is published only after parent consent is confirmed.
        </p>
      </div>

      {nonEmptyCategories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat('All')}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold cursor-pointer ${
              selectedCat === 'All'
                ? 'bg-[#C8102E] text-white'
                : 'bg-white border border-[#E8DCCB] text-[#1F1A24]'
            }`}
          >
            All ({approvedItems.length})
          </button>
          {nonEmptyCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-bold cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#C8102E] text-white'
                  : 'bg-white border border-[#E8DCCB] text-[#1F1A24]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="paper-card rounded-3xl p-10 text-center">
          <p className="font-display font-bold text-xl text-[#1F1A24]">
            No published memories in this section yet
          </p>
          <p className="text-sm text-[#5A5260] mt-1">
            Approved photos and experiences from the New Year fair will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item) => (
            <article key={item.id} className="paper-card rounded-2xl overflow-hidden flex flex-col">
              {item.media_type === 'video' ? (
                <div className="aspect-video bg-[#1F1A24] flex flex-col items-center justify-center text-white p-6 text-center">
                  <Video className="w-8 h-8 text-[#FFB000] mb-2" />
                  <a
                    href={item.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-sm font-bold text-[#FFB000]"
                  >
                    Watch Video Clip
                  </a>
                </div>
              ) : (
                <img
                  src={item.media_url}
                  alt={item.caption || item.category}
                  loading="lazy"
                  className="w-full h-56 object-cover bg-[#F6EFE4]"
                />
              )}
              <div className="p-4 space-y-1">
                <span className="text-[11px] font-bold text-[#0F7C8C]">{item.category}</span>
                {item.caption && (
                  <p className="text-sm font-semibold text-[#1F1A24]">{item.caption}</p>
                )}
                {item.author_label && (
                  <p className="text-xs text-[#5A5260]">— {item.author_label}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default GalleryPage;
