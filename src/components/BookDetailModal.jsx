import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, BookOpen, CheckCircle2, Plus } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { BookCover } from './BookCover';

export function BookDetailModal({ book, onClose }) {
  const { addToCart, cart, updateCartQuantity } = useBookFair();

  useEffect(() => {
    if (!book) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [book, onClose]);

  const cartItem = book
    ? cart.find((item) => String(item.id) === String(book.id))
    : null;
  const qty = cartItem ? cartItem.quantity : 0;

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A24]/60 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#FFFBF5] rounded-3xl border border-[#E8DCCB] shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close book details"
              className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/90 border border-[#E8DCCB] text-[#1F1A24] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6 sm:p-8">
              <div className="sm:col-span-2">
                <BookCover book={book} size="lg" />
              </div>

              <div className="sm:col-span-3 flex flex-col">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#0F7C8C]/12 text-[#0F7C8C]">
                    {book.language}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFB000]/25 text-[#1F1A24]">
                    Classes {book.class_min}–{book.class_max}
                  </span>
                </div>

                <h2
                  id="book-modal-title"
                  className="font-display font-extrabold text-2xl text-[#1F1A24] leading-tight"
                >
                  {book.name}
                </h2>
                <p className="text-sm font-medium text-[#5A5260] mt-1">
                  by {book.author}
                </p>

                <p className="mt-4 text-sm text-[#1F1A24]/90 leading-relaxed">
                  {book.synopsis}
                </p>

                <div className="mt-5 p-3.5 rounded-2xl bg-[#F6EFE4] border border-[#E8DCCB] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#5A5260] block">Fair Price (Offline Pickup)</span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display font-extrabold text-2xl text-[#C8102E]">
                        ₹{book.selling_price}
                      </span>
                      {book.original_price > book.selling_price && (
                        <span className="text-sm text-[#5A5260] line-through">
                          ₹{book.original_price}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F7C8C]">
                      <CheckCircle2 className="w-4 h-4" />
                      {book.stock > 0 ? `${book.stock} copies left` : 'Out of stock'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {qty > 0 ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(book.id, -1)}
                        className="w-11 h-11 rounded-full border border-[#E8DCCB] bg-white font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-bold text-lg px-2">{qty} in list</span>
                      <button
                        type="button"
                        disabled={qty >= book.stock}
                        onClick={() => updateCartQuantity(book.id, 1)}
                        className="w-11 h-11 rounded-full bg-[#C8102E] text-white font-bold disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={book.stock <= 0}
                      onClick={() => addToCart(book)}
                      className="flex-1 min-h-[48px] px-6 rounded-full bg-[#C8102E] text-[#FFFBF5] font-bold hover:bg-[#8F0A20] disabled:bg-[#E8DCCB] disabled:text-[#5A5260] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {book.stock > 0 ? 'Add to Enquiry List' : 'Currently Out of Stock'}
                    </button>
                  )}
                  <span className="text-xs text-[#5A5260] flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    Pay in person at the Koyambedu stall
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
