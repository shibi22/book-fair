import React from 'react';
import { Minus, Plus, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { useBookFair } from '../context/BookFairContext';
import { BookCover } from './BookCover';

export function BookCard({ book, onSelect }) {
  const { cart, addToCart, updateCartQuantity } = useBookFair();
  const cartItem = cart.find((item) => String(item.id) === String(book.id));
  const quantity = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = book.stock <= 0;
  const discountPct =
    book.original_price > book.selling_price
      ? Math.round(((book.original_price - book.selling_price) / book.original_price) * 100)
      : 0;

  return (
    <motion.article
      layout
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="paper-card rounded-2xl p-3.5 flex flex-col h-full group"
    >
      {/* Cover Trigger */}
      <button
        type="button"
        onClick={() => onSelect?.(book)}
        className="relative block text-left w-full cursor-pointer rounded-lg focus-visible:outline-none"
        aria-label={`View details for ${book.name}`}
      >
        <BookCover book={book} size="md" />

        {/* Stock / Discount badges */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {isOutOfStock ? (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C8102E]/10 text-[#8F0A20]">
              Out of Stock
            </span>
          ) : book.stock <= 5 ? (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFB000]/25 text-[#1F1A24]">
              Only {book.stock} left
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0F7C8C]/12 text-[#0F7C8C]">
              In Stock ({book.stock})
            </span>
          )}
          {discountPct > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C8102E] text-[#FFFBF5]">
              {discountPct}% Off
            </span>
          )}
        </div>
      </button>

      {/* Details */}
      <div className="mt-2.5 flex-1 flex flex-col">
        <h3
          onClick={() => onSelect?.(book)}
          className="font-display font-bold text-base text-[#1F1A24] leading-snug line-clamp-2 cursor-pointer group-hover:text-[#C8102E] transition-colors"
        >
          {book.name}
        </h3>
        <p className="text-xs text-[#5A5260] mt-1 truncate">{book.author}</p>

        {/* Price + Action */}
        <div className="mt-auto pt-3 flex items-end justify-between gap-2 border-t border-[#E8DCCB]/70">
          <div>
            {book.original_price > book.selling_price && (
              <span className="block text-xs text-[#5A5260] line-through">
                ₹{book.original_price}
              </span>
            )}
            <span className="font-display font-extrabold text-xl text-[#1F1A24]">
              ₹{book.selling_price}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelect?.(book)}
              aria-label={`Preview ${book.name}`}
              className="w-10 h-10 rounded-full border border-[#E8DCCB] bg-[#FFFBF5] text-[#1F1A24] hover:border-[#0F7C8C] hover:text-[#0F7C8C] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>

            {quantity > 0 ? (
              <div className="inline-flex items-center gap-1 bg-[#F6EFE4] rounded-full p-1 border border-[#E8DCCB]">
                <button
                  type="button"
                  onClick={() => updateCartQuantity(book.id, -1)}
                  aria-label={`Decrease quantity of ${book.name}`}
                  className="w-8 h-8 rounded-full bg-white text-[#1F1A24] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-5 text-center text-sm font-bold text-[#1F1A24]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQuantity(book.id, 1)}
                  disabled={quantity >= book.stock}
                  aria-label={`Increase quantity of ${book.name}`}
                  className="w-8 h-8 rounded-full bg-[#C8102E] text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(book)}
                className="min-h-[40px] px-3.5 rounded-full bg-[#C8102E] text-[#FFFBF5] text-xs font-bold hover:bg-[#8F0A20] disabled:bg-[#E8DCCB] disabled:text-[#5A5260] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {isOutOfStock ? 'Sold Out' : 'Add to List'}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
