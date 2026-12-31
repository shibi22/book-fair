import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  SAMPLE_BOOKS,
  SAMPLE_CATEGORIES,
  SAMPLE_COUPLETS,
  SAMPLE_GALLERY,
  SAMPLE_QUIZ_QUESTIONS,
  SAMPLE_SETTINGS,
} from '../data/sampleData';

const BookFairContext = createContext(null);
const CART_STORAGE_KEY = 'bookfair_cart_v2';

function normalizeBook(row, index = 0) {
  const palette = ['#C8102E', '#0F7C8C', '#8F0A20', '#1F1A24'];
  const selling = Number(row.selling_price ?? row.price ?? 0);
  const original = Number(row.original_price ?? (selling > 0 ? Math.round(selling * 1.35) : 0));

  return {
    id: row.id,
    name: row.name || 'Untitled Book',
    author: row.author || 'DYFI Fair Collection',
    category_slug: row.category_slug || 'stories-fiction',
    language: row.language || (/[\u0B80-\u0BFF]/.test(row.name || '') ? 'Tamil' : 'English'),
    class_min: Number(row.class_min ?? 5),
    class_max: Number(row.class_max ?? 8),
    original_price: original,
    selling_price: selling,
    price: selling,
    stock: Math.max(0, Number(row.stock ?? 0)),
    sold_count: Number(row.sold_count ?? 0),
    cover_url: row.cover_url || null,
    spine_color: row.spine_color || palette[index % palette.length],
    synopsis:
      row.synopsis ||
      'Carefully selected for young readers in classes 5 to 8 at the DYFI Koyambedu Book Fair.',
    is_featured: Boolean(row.is_featured ?? index < 6),
    is_hidden: Boolean(row.is_hidden ?? false),
  };
}

export function BookFairProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState(SAMPLE_CATEGORIES);
  const [settings, setSettings] = useState(SAMPLE_SETTINGS);
  const [couplets, setCouplets] = useState(SAMPLE_COUPLETS);
  const [quizQuestions, setQuizQuestions] = useState(SAMPLE_QUIZ_QUESTIONS);
  const [galleryItems, setGalleryItems] = useState(SAMPLE_GALLERY);
  const [registrations, setRegistrations] = useState([]);
  const [badges, setBadges] = useState(() => {
    try {
      const saved = localStorage.getItem('dyfi_device_badges');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingSampleData, setUsingSampleData] = useState(!isSupabaseConfigured);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
  };

  useEffect(() => {
    let active = true;

    async function loadFairData() {
      setLoading(true);
      setError(null);

      if (!supabase) {
        if (active) {
          setBooks(SAMPLE_BOOKS.map(normalizeBook));
          setCategories(SAMPLE_CATEGORIES);
          setSettings(SAMPLE_SETTINGS);
          setUsingSampleData(true);
          setLoading(false);
        }
        return;
      }

      try {
        const { data: booksData, error: booksError } = await supabase
          .from('books')
          .select('*')
          .order('id', { ascending: true });

        if (booksError) throw booksError;

        const normalized = (booksData || [])
          .map(normalizeBook)
          .filter((b) => !b.is_hidden);

        if (active) {
          if (normalized.length > 0) {
            setBooks(normalized);
            setUsingSampleData(false);
          } else {
            setBooks(SAMPLE_BOOKS.map(normalizeBook));
            setUsingSampleData(true);
          }
        }

        // Optional Phase 1/2 tables (gracefully ignored if SQL not yet run)
        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true });

        if (active && catData && catData.length > 0) {
          setCategories(catData);
        }

        const { data: settingsData } = await supabase
          .from('homepage_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (active && settingsData) {
          setSettings((prev) => ({ ...prev, ...settingsData }));
        }

        const { data: kuralData } = await supabase
          .from('thirukkural_couplets')
          .select('*')
          .order('kural_number', { ascending: true });
        if (active && kuralData && kuralData.length > 0) setCouplets(kuralData);

        const { data: quizData } = await supabase
          .from('quiz_questions')
          .select('*')
          .order('id', { ascending: true });
        if (active && quizData && quizData.length > 0) setQuizQuestions(quizData);

        const { data: galData } = await supabase
          .from('gallery_items')
          .select('*')
          .order('created_at', { ascending: false });
        if (active && galData && galData.length > 0) setGalleryItems(galData);
      } catch (err) {
        console.error('Supabase fetch error, falling back to sample data:', err);
        if (active) {
          setBooks(SAMPLE_BOOKS.map(normalizeBook));
          setUsingSampleData(true);
          setError('Live catalogue unavailable right now; showing fair preview titles.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFairData();
    return () => {
      active = false;
    };
  }, []);

  const addToCart = (book) => {
    if (!book || book.stock <= 0) {
      showToast('This title is currently out of stock.', 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => String(item.id) === String(book.id));
      if (existing) {
        if (existing.quantity >= book.stock) {
          showToast(`Only ${book.stock} copies available for "${book.name}".`, 'error');
          return prev;
        }
        showToast(`Updated "${book.name}" quantity.`);
        return prev.map((item) =>
          String(item.id) === String(book.id)
            ? { ...item, quantity: item.quantity + 1, stock: book.stock }
            : item
        );
      }
      showToast(`Added "${book.name}" to your enquiry list.`);
      return [
        ...prev,
        {
          id: book.id,
          name: book.name,
          author: book.author,
          selling_price: book.selling_price,
          original_price: book.original_price,
          stock: book.stock,
          spine_color: book.spine_color,
          cover_url: book.cover_url,
          quantity: 1,
        },
      ];
    });
  };

  const updateCartQuantity = (bookId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (String(item.id) !== String(bookId)) return item;
          const liveBook = books.find((b) => String(b.id) === String(bookId));
          const maxStock = liveBook ? liveBook.stock : item.stock;
          const nextQty = item.quantity + delta;
          if (nextQty > maxStock) {
            showToast(`Only ${maxStock} copies available.`, 'error');
            return item;
          }
          return { ...item, quantity: nextQty, stock: maxStock };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (bookId) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(bookId)));
  };

  const clearCart = () => setCart([]);

  const cartSummary = useMemo(() => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.selling_price * item.quantity, 0);
    const mrpTotal = cart.reduce(
      (sum, item) => sum + (item.original_price || item.selling_price) * item.quantity,
      0
    );
    return {
      count,
      total,
      savings: Math.max(0, mrpTotal - total),
    };
  }, [cart]);

  const recordSale = async (items, extraDiscount = 0, recordedByEmail = 'organizer@dyfi-fair.org') => {
    if (!items || items.length === 0) {
      throw new Error('Select at least one book to record a sale.');
    }

    // Strict stock validation before persisting
    for (const item of items) {
      const target = books.find((b) => String(b.id) === String(item.book_id));
      if (!target) throw new Error('One of the selected books was not found.');
      if (item.quantity <= 0) throw new Error('Quantity must be at least 1.');
      if (item.quantity > target.stock) {
        throw new Error(`Cannot oversell "${target.name}". Available stock: ${target.stock}.`);
      }
    }

    const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
    const discount = Math.max(0, Math.min(subtotal, Number(extraDiscount) || 0));
    const total = Math.max(0, subtotal - discount);

    if (supabase) {
      const { data: saleId, error: rpcErr } = await supabase.rpc('record_fair_sale', {
        p_items: items.map((i) => ({
          book_id: i.book_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
        p_extra_discount: discount,
      });
      if (rpcErr) throw rpcErr;

      // Update local state immediately to match atomic DB update
      setBooks((prev) =>
        prev.map((b) => {
          const sold = items.find((i) => String(i.book_id) === String(b.id));
          if (!sold) return b;
          return {
            ...b,
            stock: Math.max(0, b.stock - sold.quantity),
            sold_count: (b.sold_count || 0) + sold.quantity,
          };
        })
      );
      setSales((prev) => [
        {
          id: saleId,
          recorded_by_email: recordedByEmail,
          subtotal,
          extra_discount: discount,
          total,
          is_voided: false,
          void_reason: null,
          created_at: new Date().toISOString(),
          items,
        },
        ...prev,
      ]);
      return saleId;
    }

    // Sample-mode atomic state update
    const newId = Date.now();
    setBooks((prev) =>
      prev.map((b) => {
        const sold = items.find((i) => String(i.book_id) === String(b.id));
        if (!sold) return b;
        return {
          ...b,
          stock: Math.max(0, b.stock - sold.quantity),
          sold_count: (b.sold_count || 0) + sold.quantity,
        };
      })
    );
    setSales((prev) => [
      {
        id: newId,
        recorded_by_email: recordedByEmail,
        subtotal,
        extra_discount: discount,
        total,
        is_voided: false,
        void_reason: null,
        created_at: new Date().toISOString(),
        items,
      },
      ...prev,
    ]);
    return newId;
  };

  const voidSale = async (saleId, reason = 'Voided by organizer') => {
    const targetSale = sales.find((s) => String(s.id) === String(saleId));
    if (!targetSale) throw new Error('Sale not found.');
    if (targetSale.is_voided) throw new Error('Sale is already voided.');

    if (supabase) {
      const { error: rpcErr } = await supabase.rpc('void_fair_sale', {
        p_sale_id: saleId,
        p_reason: reason,
      });
      if (rpcErr) throw rpcErr;
    }

    setSales((prev) =>
      prev.map((s) =>
        String(s.id) === String(saleId)
          ? { ...s, is_voided: true, void_reason: reason }
          : s
      )
    );
    setBooks((prev) =>
      prev.map((b) => {
        const item = targetSale.items.find((i) => String(i.book_id) === String(b.id));
        if (!item) return b;
        return {
          ...b,
          stock: b.stock + item.quantity,
          sold_count: Math.max(0, (b.sold_count || 0) - item.quantity),
        };
      })
    );
  };

  const unlockBadge = (badgeName) => {
    setBadges((prev) => {
      if (prev.includes(badgeName)) return prev;
      const next = [...prev, badgeName];
      try {
        localStorage.setItem('dyfi_device_badges', JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast(`Badge unlocked on this device: ${badgeName}!`);
      return next;
    });
  };

  const refreshAdminSales = async () => {
    if (!supabase) return;
    try {
      const { data: salesRows, error: sErr } = await supabase
        .from('sales')
        .select('*, sale_items(*)')
        .order('created_at', { ascending: false });
      if (sErr) throw sErr;
      if (salesRows) {
        setSales(
          salesRows.map((s) => ({
            ...s,
            items: (s.sale_items || []).map((si) => {
              const matchedBook = books.find((b) => String(b.id) === String(si.book_id));
              return {
                book_id: si.book_id,
                name: matchedBook?.name || `Book #${si.book_id}`,
                quantity: si.quantity,
                unit_price: Number(si.unit_price),
                line_total: Number(si.line_total),
              };
            }),
          }))
        );
      }
    } catch (err) {
      console.warn('Could not fetch admin sales:', err);
    }
  };

  const value = {
    books,
    setBooks,
    categories,
    setCategories,
    settings,
    setSettings,
    couplets,
    setCouplets,
    quizQuestions,
    setQuizQuestions,
    galleryItems,
    setGalleryItems,
    registrations,
    setRegistrations,
    badges,
    unlockBadge,
    sales,
    setSales,
    refreshAdminSales,
    recordSale,
    voidSale,
    loading,
    error,
    usingSampleData,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSummary,
    toast,
    showToast,
  };

  return <BookFairContext.Provider value={value}>{children}</BookFairContext.Provider>;
}

export function useBookFair() {
  const ctx = useContext(BookFairContext);
  if (!ctx) throw new Error('useBookFair must be used inside BookFairProvider');
  return ctx;
}
