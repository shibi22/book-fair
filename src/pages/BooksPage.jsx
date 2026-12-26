import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { BookCard } from '../components/BookCard';
import { BookDetailModal } from '../components/BookDetailModal';

export function BooksPage() {
  const { books, categories, loading, usingSampleData } = useBookFair();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || 'all');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [selectedLanguage, setSelectedLanguage] = useState(
    searchParams.get('language') || 'all'
  );
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('bestseller');
  const [selectedBook, setSelectedBook] = useState(null);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = books.filter((b) => {
      if (q) {
        const hay = `${b.name} ${b.author} ${b.synopsis || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedClass !== 'all') {
        const cls = Number(selectedClass);
        if (cls < b.class_min || cls > b.class_max) return false;
      }
      if (selectedCategory !== 'all' && b.category_slug !== selectedCategory) {
        return false;
      }
      if (selectedLanguage !== 'all' && b.language !== selectedLanguage) {
        return false;
      }
      if (onlyInStock && b.stock <= 0) return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.selling_price - b.selling_price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.selling_price - a.selling_price);
    }
    return [...list].sort((a, b) => (b.sold_count || 0) - (a.sold_count || 0));
  }, [
    books,
    query,
    selectedClass,
    selectedCategory,
    selectedLanguage,
    onlyInStock,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedClass('all');
    setSelectedCategory('all');
    setSelectedLanguage('all');
    setOnlyInStock(false);
    setSearchParams({});
  };

  return (
    <main className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
            Fair Catalogue
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1F1A24] mt-1">
            All Books ({filteredBooks.length})
          </h1>
        </div>
        {usingSampleData && (
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#FFB000]/20 text-[#1F1A24] self-start sm:self-auto">
            Preview Mode (No .env connected)
          </span>
        )}
      </div>

      {/* Filter Bar */}
      <div className="paper-card rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <label htmlFor="books-search" className="sr-only">
              Search books by title or author
            </label>
            <Search className="w-4 h-4 text-[#5A5260] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="books-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Tamil or English title, author..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="books-class" className="sr-only">
              Class
            </label>
            <select
              id="books-class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm font-semibold"
            >
              <option value="all">Class 5–8</option>
              <option value="5">Class 5</option>
              <option value="6">Class 6</option>
              <option value="7">Class 7</option>
              <option value="8">Class 8</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="books-cat" className="sr-only">
              Category
            </label>
            <select
              id="books-cat"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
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

          <div className="md:col-span-2">
            <label htmlFor="books-lang" className="sr-only">
              Language
            </label>
            <select
              id="books-lang"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm font-semibold"
            >
              <option value="all">All Languages</option>
              <option value="Tamil">Tamil</option>
              <option value="English">English</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8DCCB]/70">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1A24] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 accent-[#C8102E]"
              />
              In stock only
            </label>

            <div className="inline-flex items-center gap-2 text-xs text-[#5A5260]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <label htmlFor="books-sort" className="font-semibold">
                Sort:
              </label>
              <select
                id="books-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#E8DCCB] bg-white text-xs font-bold text-[#1F1A24]"
              >
                <option value="bestseller">Best Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C8102E] hover:underline cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-[#F6EFE4] animate-pulse" />
          ))}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="paper-card rounded-3xl p-10 text-center">
          <p className="font-display font-bold text-xl text-[#1F1A24]">
            No matching books found
          </p>
          <p className="text-sm text-[#5A5260] mt-1">
            Try clearing one of your filters or searching with a shorter keyword.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
          >
            Show All Books
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} onSelect={setSelectedBook} />
          ))}
        </div>
      )}

      <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </main>
  );
}

export default BooksPage;
