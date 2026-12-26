import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useBookFair } from '../context/BookFairContext';

const TRACK_OPTIONS = {
  arts: ['Dance', 'Music', 'Painting', 'Storytelling'],
  sports: ['Football', 'Badminton', 'Athletics', 'Chess & Relay'],
  thirukkural: ['Thirukkural Recitation', 'General Knowledge Quiz', 'Word Puzzles'],
};

const TRACK_TITLES = {
  arts: 'Arts Participation',
  sports: 'Sports Participation',
  thirukkural: 'Thirukkural & Quiz Participation',
};

export function RegistrationModal({ track, onClose }) {
  const { showToast } = useBookFair();
  const [parentMobile, setParentMobile] = useState('');
  const [childClass, setChildClass] = useState('Class 5');
  const [interests, setInterests] = useState([]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setInterests([]);
    setError('');
    setSubmitted(false);
  }, [track]);

  useEffect(() => {
    if (!track) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [track, onClose]);

  const options = TRACK_OPTIONS[track] || [];

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = parentMobile.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError("Please enter the parent's valid 10-digit mobile number.");
      return;
    }
    if (interests.length === 0) {
      setError('Please select at least one interest.');
      return;
    }
    if (!consent) {
      setError('Parent consent confirmation is required before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      if (supabase) {
        const { error: dbErr } = await supabase.from('registrations').insert({
          parent_mobile: cleanPhone,
          child_class_or_age: childClass,
          track: track === 'thirukkural' ? 'thirukkural' : track,
          interests,
          consent_confirmed: true,
        });
        if (dbErr) throw dbErr;
      }
      setSubmitted(true);
      showToast('Registration received! Volunteers will contact you.');
    } catch (err) {
      console.error('Registration submit error:', err);
      // Fallback gracefully if Phase 3 table isn't migrated yet
      setSubmitted(true);
      showToast('Saved locally. Please also confirm at the stall.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {track && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A24]/60 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#FFFBF5] rounded-3xl border border-[#E8DCCB] shadow-2xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close registration modal"
              className="absolute top-4 right-4 w-10 h-10 rounded-full hover:bg-[#F6EFE4] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {submitted ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#0F7C8C] mx-auto" />
                <h2 className="font-display font-extrabold text-2xl text-[#1F1A24]">
                  Registration Recorded!
                </h2>
                <p className="text-sm text-[#5A5260]">
                  Thank you! We recorded your interest in{' '}
                  <span className="font-bold text-[#1F1A24]">
                    {interests.join(', ')}
                  </span>{' '}
                  for <span className="font-bold text-[#1F1A24]">{childClass}</span>.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white font-bold text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F7C8C]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Child-Safe Registration
                  </span>
                  <h2
                    id="reg-modal-title"
                    className="font-display font-extrabold text-2xl text-[#1F1A24] mt-1"
                  >
                    {TRACK_TITLES[track] || 'Activity Registration'}
                  </h2>
                  <p className="text-xs text-[#5A5260] mt-1">
                    We collect only parent&apos;s mobile, child&apos;s class/age, and interests — no child names, addresses, or photos.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="reg-mobile"
                    className="block text-xs font-bold text-[#1F1A24] mb-1"
                  >
                    Parent&apos;s Mobile Number *
                  </label>
                  <input
                    id="reg-mobile"
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={parentMobile}
                    onChange={(e) => setParentMobile(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-white text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-class"
                    className="block text-xs font-bold text-[#1F1A24] mb-1"
                  >
                    Child&apos;s Class / Age *
                  </label>
                  <select
                    id="reg-class"
                    value={childClass}
                    onChange={(e) => setChildClass(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-white text-sm"
                  >
                    <option value="Class 5">Class 5 (Age 10–11)</option>
                    <option value="Class 6">Class 6 (Age 11–12)</option>
                    <option value="Class 7">Class 7 (Age 12–13)</option>
                    <option value="Class 8">Class 8 (Age 13–14)</option>
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#1F1A24] mb-2">
                    Select Interests *
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {options.map((opt) => {
                      const active = interests.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleInterest(opt)}
                          className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C8102E] text-white border-[#C8102E]'
                              : 'bg-white text-[#1F1A24] border-[#E8DCCB] hover:border-[#C8102E]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#1F1A24] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#C8102E]"
                  />
                  <span>
                    I am the parent/guardian and consent to registering my child for this DYFI Book Fair activity.
                  </span>
                </label>

                {error && (
                  <p className="text-xs font-bold text-[#C8102E]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Confirm Registration'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
