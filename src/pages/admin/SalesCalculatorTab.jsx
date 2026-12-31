import React, { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';

export function SalesCalculatorTab({ adminEmail }) {
  const { books, recordSale, showToast } = useBookFair();
  const [search, setSearch] = useState('');
  const [billItems, setBillItems] = useState([]);
  const [extraDiscount, setExtraDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastReceipt, setLastReceipt] = useState(null);

  const matchingBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books
      .filter((b) => !b.is_hidden)
      .filter((b) =>
        !q ? true : `${b.id} ${b.name} ${b.author}`.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [books, search]);

  const addToBill = (book) => {
    setError('');
    setLastReceipt(null);
    if (book.stock <= 0) {
      setError(`"${book.name}" is out of stock.`);
      return;
    }
    setBillItems((prev) => {
      const existing = prev.find((i) => String(i.book_id) === String(book.id));
      if (existing) {
        if (existing.quantity >= book.stock) {
          setError(`Cannot exceed available stock (${book.stock}) for "${book.name}".`);
          return prev;
        }
        return prev.map((i) =>
          String(i.book_id) === String(book.id)
            ? {
                ...i,
                quantity: i.quantity + 1,
                line_total: (i.quantity + 1) * i.unit_price,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          book_id: book.id,
          name: book.name,
          quantity: 1,
          mrp_price: book.original_price || book.selling_price,
          unit_price: book.selling_price,
          line_total: book.selling_price,
          max_stock: book.stock,
        },
      ];
    });
  };

  const updateBillQty = (bookId, delta) => {
    setError('');
    const live = books.find((b) => String(b.id) === String(bookId));
    const maxStock = live ? live.stock : 0;

    setBillItems((prev) =>
      prev
        .map((item) => {
          if (String(item.book_id) !== String(bookId)) return item;
          const next = item.quantity + delta;
          if (next > maxStock) {
            setError(`Cannot oversell "${item.name}". Max stock: ${maxStock}.`);
            return item;
          }
          return {
            ...item,
            quantity: next,
            line_total: next * item.unit_price,
          };
        })
        .filter((i) => i.quantity > 0)
    );
  };

  const mrpTotal = billItems.reduce(
    (sum, i) => sum + (i.mrp_price || i.unit_price) * i.quantity,
    0
  );
  const subtotal = billItems.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);
  const catalogDiscount = Math.max(0, mrpTotal - subtotal);
  const discount = Math.max(0, Math.min(subtotal, Number(extraDiscount) || 0));
  const total = Math.max(0, subtotal - discount);

  const applyPctDiscount = (pct) => {
    setExtraDiscount(Math.round((subtotal * pct) / 100));
  };

  const handleRecordSale = async () => {
    setError('');
    if (billItems.length === 0) return;
    setSubmitting(true);
    try {
      const saleId = await recordSale(billItems, discount, adminEmail);
      setLastReceipt({
        id: saleId,
        copies: billItems.reduce((s, i) => s + i.quantity, 0),
        mrpTotal,
        catalogDiscount,
        extraDiscount: discount,
        total,
      });
      setBillItems([]);
      setExtraDiscount(0);
      showToast(`Sale #${saleId} recorded (₹${total}). Stock reduced.`);
    } catch (err) {
      setError(err.message || 'Could not record sale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Search & Pick Books */}
      <div className="lg:col-span-7 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#5A5260] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search book by title, author, or ID to add to bill..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E8DCCB] bg-white text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {matchingBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              disabled={book.stock <= 0}
              onClick={() => addToBill(book)}
              className="paper-card rounded-2xl p-3.5 text-left hover:border-[#C8102E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <p className="font-display font-bold text-sm text-[#1F1A24] line-clamp-2">
                {book.name}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-extrabold text-[#C8102E]">₹{book.selling_price}</span>
                  {book.original_price > book.selling_price && (
                    <span className="text-[#5A5260] line-through">₹{book.original_price}</span>
                  )}
                </div>
                <span className={book.stock <= 5 ? 'font-bold text-[#8F0A20]' : 'text-[#0F7C8C]'}>
                  {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Current Bill */}
      <div className="lg:col-span-5 space-y-4">
        <div className="paper-card rounded-3xl p-5 space-y-4 sticky top-24">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#C8102E]" />
              <h2 className="font-display font-bold text-xl text-[#1F1A24]">
                Stall Sales Calculator
              </h2>
            </div>
            <span className="text-xs font-bold text-[#5A5260]">
              {billItems.reduce((s, i) => s + i.quantity, 0)} copies
            </span>
          </div>

          {lastReceipt && (
            <div className="p-3.5 rounded-2xl bg-[#0F7C8C]/10 border border-[#0F7C8C]/30 text-xs space-y-1">
              <p className="font-bold text-[#0F7C8C]">
                Sale #{lastReceipt.id} Recorded • {lastReceipt.copies} copies
              </p>
              <p className="text-[#1F1A24]">
                Collected: <strong>₹{lastReceipt.total}</strong> • Total Discount Given:{' '}
                <strong>₹{lastReceipt.catalogDiscount + lastReceipt.extraDiscount}</strong>
              </p>
            </div>
          )}

          {billItems.length === 0 ? (
            <p className="text-sm text-[#5A5260] py-6 text-center">
              Tap books on the left to build a bill. Stock reduces automatically when recorded.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {billItems.map((item) => (
                <div
                  key={item.book_id}
                  className="p-3 rounded-xl bg-[#FFFBF5] border border-[#E8DCCB] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-xs text-[#1F1A24] truncate">{item.name}</p>
                    <p className="text-xs text-[#5A5260]">
                      ₹{item.unit_price} × {item.quantity} = <strong>₹{item.line_total}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateBillQty(item.book_id, -1)}
                      className="w-8 h-8 rounded-full bg-white border border-[#E8DCCB] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateBillQty(item.book_id, 1)}
                      className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBillItems((prev) => prev.filter((i) => i.book_id !== item.book_id))
                      }
                      aria-label="Remove item"
                      className="p-1.5 text-[#5A5260] hover:text-[#C8102E] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#E8DCCB] space-y-2 text-sm">
            <div className="flex justify-between text-xs text-[#5A5260]">
              <span>MRP Total</span>
              <span>₹{mrpTotal}</span>
            </div>
            {catalogDiscount > 0 && (
              <div className="flex justify-between text-xs text-[#0F7C8C] font-semibold">
                <span>Fair Catalog Discount</span>
                <span>- ₹{catalogDiscount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5A5260]">Fair Subtotal</span>
              <span className="font-bold">₹{subtotal}</span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label htmlFor="extra-discount" className="text-[#5A5260] text-xs">
                Extra Discount (₹)
              </label>
              <div className="flex items-center gap-1.5">
                {[5, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    disabled={subtotal === 0}
                    onClick={() => applyPctDiscount(pct)}
                    className="px-2.5 py-1 rounded-lg border border-[#E8DCCB] bg-[#FFFBF5] text-[11px] font-bold hover:border-[#C8102E] cursor-pointer"
                  >
                    {pct}%
                  </button>
                ))}
                <input
                  id="extra-discount"
                  type="number"
                  min="0"
                  max={subtotal}
                  value={extraDiscount}
                  onChange={(e) => setExtraDiscount(e.target.value)}
                  className="w-20 min-h-[36px] px-2 rounded-lg border border-[#E8DCCB] bg-[#FFFBF5] text-right font-bold text-sm"
                />
              </div>
            </div>

            <div className="flex justify-between items-baseline pt-2 border-t border-[#E8DCCB]">
              <span className="font-bold text-[#1F1A24]">Net Payable (Offline)</span>
              <span className="font-display font-extrabold text-2xl text-[#C8102E]">
                ₹{total}
              </span>
            </div>
          </div>

          {error && (
            <p className="text-xs font-bold text-[#C8102E]" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={billItems.length === 0 || submitting}
            onClick={handleRecordSale}
            className="w-full min-h-[48px] rounded-full bg-[#0F7C8C] hover:bg-[#0B5D69] text-white font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? 'Recording...' : 'Record Offline Sale & Reduce Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}
