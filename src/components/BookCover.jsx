import React, { useState } from 'react';

export function BookCover({ book, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const heightClass =
    size === 'sm' ? 'h-36' : size === 'lg' ? 'h-64' : 'h-52';

  if (book.cover_url && !imgFailed) {
    return (
      <div
        className={`relative w-full ${heightClass} rounded-lg overflow-hidden book-spine-shadow bg-[#F6EFE4]`}
      >
        <img
          src={book.cover_url}
          alt={book.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const spine = book.spine_color || '#C8102E';
  const isLightText = true;

  return (
    <div
      className={`relative w-full ${heightClass} rounded-r-lg rounded-l-sm overflow-hidden book-spine-shadow flex flex-col justify-between p-3.5 select-none`}
      style={{
        background: `linear-gradient(135deg, ${spine} 0%, #1F1A24 140%)`,
        color: isLightText ? '#FFFBF5' : '#1F1A24',
      }}
    >
      {/* Left spine groove */}
      <div className="absolute inset-y-0 left-0 w-3 bg-black/25 border-r border-white/15" />

      <div className="pl-2.5 flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs">
          {book.language}
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFB000] text-[#1F1A24]">
          Class {book.class_min}–{book.class_max}
        </span>
      </div>

      <div className="pl-2.5 my-auto">
        <p className="font-display font-bold text-sm sm:text-base leading-snug line-clamp-3 drop-shadow-xs">
          {book.name}
        </p>
      </div>

      <div className="pl-2.5 pt-2 border-t border-white/15 flex items-center justify-between">
        <span className="text-[11px] text-white/85 truncate max-w-[85%]">
          {book.author}
        </span>
        <span className="w-2 h-2 rounded-full bg-[#FFB000]" aria-hidden="true" />
      </div>
    </div>
  );
}
