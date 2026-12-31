import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Compass, RefreshCw, Sparkles } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { BookCard } from './BookCard';

const CLASS_GROUPS = [
  { id: '5-6', label: 'Classes 5–6 (Age 10–12)', min: 5, max: 6 },
  { id: '7-8', label: 'Classes 7–8 (Age 12–14)', min: 7, max: 8 },
  { id: '9-12', label: 'Class 9+ & Parents', min: 9, max: 12 },
];

const MOOD_OPTIONS = [
  { id: 'stories-fiction', label: 'Story Lover' },
  { id: 'science-wonder', label: 'Curious Scientist' },
  { id: 'history-biographies', label: 'Heroes & History' },
  { id: 'tamil-literature', label: 'Tamil Classics' },
  { id: 'arts-puzzles', label: 'Puzzles & Arts' },
];

const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Fair Price' },
  { id: 'under60', label: 'Pocket-Friendly (≤ ₹60)' },
  { id: 'special', label: 'Special Editions (₹100+)' },
];

export function PersonalizedRecommender({ onSelectBook }) {
  const { books } = useBookFair();
  const [classGroup, setClassGroup] = useState('5-6');
  const [mood, setMood] = useState('stories-fiction');
  const [budget, setBudget] = useState('any');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const recommendations = useMemo(() => {
    const group = CLASS_GROUPS.find((g) => g.id === classGroup) || CLASS_GROUPS[0];

    const scored = books
      .filter((b) => !b.is_hidden && b.stock > 0)
      .map((b) => {
        let score = 0;
        // Class overlap
        if (b.class_min <= group.max && b.class_max >= group.min) score += 50;
        // Mood / category match
        if (b.category_slug === mood) score += 40;
        // Budget match
        if (budget === 'under60' && b.selling_price <= 60) score += 25;
        if (budget === 'special' && b.selling_price >= 100) score += 25;
        // Deterministic shuffle offset when user clicks "Refresh Picks"
        const tieBreaker = ((b.id + shuffleSeed * 7) % 13) * 0.5;
        return { book: b, score: score + tieBreaker };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 4).map((x) => x.book);
  }, [books, classGroup, mood, budget, shuffleSeed]);

  return (
    <section className="py-12 bg-gradient-to-br from-[#FFF5E6] via-[#FFFBF5] to-[#EAF6F8] border-b border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C8102E]">
              <Compass className="w-4 h-4" /> Personalized Book Finder
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#1F1A24] mt-1">
              Not sure what to pick? Get personalized recommendations
            </h2>
            <p className="text-sm text-[#5A5260] mt-1">
              Choose the student&apos;s class, interest, and budget to get curated picks from our {books.length}-title fair collection.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="min-h-[42px] px-4 rounded-full border border-[#E8DCCB] bg-white hover:border-[#C8102E] text-xs font-bold inline-flex items-center gap-2 self-start md:self-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#C8102E]" />
            Refresh Picks
          </button>
        </div>

        {/* Interactive Selector Pills */}
        <div className="paper-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Class / Age */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#5A5260] mb-2">
                1. Student&apos;s Class / Age
              </span>
              <div className="flex flex-wrap gap-2">
                {CLASS_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setClassGroup(g.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      classGroup === g.id
                        ? 'bg-[#C8102E] text-white'
                        : 'bg-[#FFFBF5] border border-[#E8DCCB] text-[#1F1A24] hover:border-[#C8102E]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Interest */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#5A5260] mb-2">
                2. Reading Interest
              </span>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      mood === m.id
                        ? 'bg-[#0F7C8C] text-white'
                        : 'bg-[#FFFBF5] border border-[#E8DCCB] text-[#1F1A24] hover:border-[#0F7C8C]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Budget */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#5A5260] mb-2">
                3. Price Preference
              </span>
              <div className="flex flex-wrap gap-2">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudget(b.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      budget === b.id
                        ? 'bg-[#FFB000] text-[#1F1A24]'
                        : 'bg-[#FFFBF5] border border-[#E8DCCB] text-[#1F1A24] hover:border-[#FFB000]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Output */}
        <motion.div
          key={`${classGroup}-${mood}-${budget}-${shuffleSeed}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {recommendations.map((book) => (
            <BookCard key={book.id} book={book} onSelect={onSelectBook} />
          ))}
        </motion.div>

        <div className="flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5260]">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB000]" />
            Matched from real inventory in Sales 1153 &amp; 1157
          </span>
          <Link
            to={`/books?category=${mood}`}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#C8102E] hover:underline"
          >
            Explore all in this category <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
