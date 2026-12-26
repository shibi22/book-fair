import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useBookFair } from '../context/BookFairContext';
import { FAIR_WHATSAPP, supabase } from '../lib/supabase';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSummary,
    showToast,
  } = useBookFair();

  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleWhatsAppEnquiry = async (e) => {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) return;

    const cleanName = visitorName.trim();
    const cleanPhone = visitorPhone.replace(/\D/g, '');

    if (!cleanName) {
      setFormError('Please enter your name so our volunteers can reserve your books.');
      return;
    }
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);

    // Record enquiry in Supabase if available (non-blocking)
    if (supabase) {
      try {
        await supabase.from('enquiries').insert({
          visitor_name: cleanName,
          visitor_phone: cleanPhone,
          items: cart.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            unit_price: item.selling_price,
            line_total: item.selling_price * item.quantity,
          })),
          estimated_total: cartSummary.total,
        });
      } catch (err) {
        console.warn('Enquiry log skipped:', err);
      }
    }

    const lines = cart.map(
      (item, i) =>
        `${i + 1}. ${item.name} × ${item.quantity} (₹${item.selling_price} each) = ₹${
          item.selling_price * item.quantity
        }`
    );

    const message = [
      'Vanakkam DYFI Book Fair 2027!',
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      '',
      'Book Availability Enquiry:',
      ...lines,
      '',
      `Estimated Total (Offline Stall Payment): ₹${cartSummary.total}`,
      'Please confirm availability for pickup at the Koyambedu stall.',
    ].join('\n');

    const url = `https://wa.me/${FAIR_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmitting(false);
    showToast('Opening WhatsApp enquiry...');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#1F1A24]/55 backdrop-blur-xs"
          onClick={() => setCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Book Enquiry List"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FFFBF5] border-l border-[#E8DCCB] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E8DCCB] flex items-center justify-between bg-white">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#C8102E]/10 text-[#C8102E] flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#1F1A24]">
                    Book Enquiry List
                  </h2>
                  <p className="text-xs text-[#5A5260]">
                    {cartSummary.count} {cartSummary.count === 1 ? 'copy' : 'copies'} selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close enquiry list"
                className="w-11 h-11 rounded-full hover:bg-[#F6EFE4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-[#E8DCCB] mb-3" />
                  <p className="font-display font-bold text-lg text-[#1F1A24]">
                    Your enquiry list is empty
                  </p>
                  <p className="text-sm text-[#5A5260] mt-1 max-w-xs">
                    Add books you like, then send a single WhatsApp message to check availability at the Koyambedu stall.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#E8DCCB] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-sm text-[#1F1A24] line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#5A5260] mt-0.5">
                        ₹{item.selling_price} each • {item.stock} in stock
                      </p>
                      <p className="font-display font-extrabold text-base text-[#C8102E] mt-1">
                        ₹{item.selling_price * item.quantity}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#5A5260] hover:text-[#C8102E] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="inline-flex items-center gap-1.5 bg-[#F6EFE4] rounded-full p-1">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 rounded-full bg-white flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 rounded-full bg-[#C8102E] text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Form */}
            {cart.length > 0 && (
              <form
                onSubmit={handleWhatsAppEnquiry}
                className="p-5 bg-white border-t border-[#E8DCCB] space-y-3"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5A5260]">Estimated Total (Offline Payment)</span>
                  <div className="text-right">
                    <span className="font-display font-extrabold text-2xl text-[#1F1A24]">
                      ₹{cartSummary.total}
                    </span>
                    {cartSummary.savings > 0 && (
                      <span className="block text-xs font-bold text-[#0F7C8C]">
                        You save ₹{cartSummary.savings} at fair prices
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="enquiry-name" className="sr-only">
                      Your Name
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      placeholder="Parent / Student Name"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="enquiry-phone" className="sr-only">
                      Mobile Number
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      placeholder="Mobile Number"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#C8102E]" role="alert">
                    {formError}
                  </p>
                )}

                <p className="text-[11px] text-[#5A5260]">
                  No online payment. WhatsApp sends an availability enquiry only — pay in person at the Koyambedu stall.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 min-h-[48px] px-4 rounded-full bg-[#0F7C8C] hover:bg-[#0B5D69] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send WhatsApp Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="min-h-[48px] px-3.5 rounded-full border border-[#E8DCCB] text-xs font-semibold text-[#5A5260] hover:text-[#C8102E] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
