import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Plus, Search, Upload } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';
import { supabase } from '../../lib/supabase';

export function BooksManagerTab() {
  const { books, setBooks, categories, showToast } = useBookFair();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [csvPreview, setCsvPreview] = useState(null);

  const [form, setForm] = useState({
    name: '',
    author: '',
    category_slug: 'stories-fiction',
    language: 'Tamil',
    class_min: 5,
    class_max: 8,
    original_price: '',
    selling_price: '',
    stock: 10,
    cover_url: '',
    spine_color: '#C8102E',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) =>
      !q ? true : `${b.name} ${b.author}`.toLowerCase().includes(q)
    );
  }, [books, search]);

  const startEdit = (book) => {
    setEditing(book.id);
    setForm({
      name: book.name,
      author: book.author || '',
      category_slug: book.category_slug || 'stories-fiction',
      language: book.language || 'Tamil',
      class_min: book.class_min ?? 5,
      class_max: book.class_max ?? 8,
      original_price: book.original_price ?? book.selling_price,
      selling_price: book.selling_price,
      stock: book.stock,
      cover_url: book.cover_url || '',
      spine_color: book.spine_color || '#C8102E',
    });
  };

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: '',
      author: '',
      category_slug: 'stories-fiction',
      language: 'Tamil',
      class_min: 5,
      class_max: 8,
      original_price: '',
      selling_price: '',
      stock: 10,
      cover_url: '',
      spine_color: '#C8102E',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const selling = Number(form.selling_price);
    const original = Number(form.original_price || selling);
    const stock = Math.max(0, Number(form.stock));

    if (!form.name.trim() || isNaN(selling) || selling <= 0) {
      showToast('Enter a valid title and selling price.', 'error');
      return;
    }

    const payload = {
      name: form.name.trim(),
      author: form.author.trim() || 'DYFI Fair Collection',
      category_slug: form.category_slug,
      language: form.language,
      class_min: Number(form.class_min),
      class_max: Number(form.class_max),
      original_price: original,
      selling_price: selling,
      price: selling,
      stock,
      cover_url: form.cover_url.trim() || null,
      spine_color: form.spine_color,
    };

    try {
      if (editing) {
        if (supabase) {
          const { error } = await supabase.from('books').update(payload).eq('id', editing);
          if (error) throw error;
        }
        setBooks((prev) =>
          prev.map((b) => (String(b.id) === String(editing) ? { ...b, ...payload } : b))
        );
        showToast('Book updated.');
      } else {
        let newId = Date.now();
        if (supabase) {
          const { data, error } = await supabase.from('books').insert(payload).select('id').single();
          if (error) throw error;
          if (data?.id) newId = data.id;
        }
        setBooks((prev) => [{ id: newId, sold_count: 0, is_hidden: false, ...payload }, ...prev]);
        showToast('Book added to catalogue.');
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Failed to save book', 'error');
    }
  };

  const toggleHide = async (book) => {
    const nextHidden = !book.is_hidden;
    try {
      if (supabase) {
        const { error } = await supabase
          .from('books')
          .update({ is_hidden: nextHidden })
          .eq('id', book.id);
        if (error) throw error;
      }
      setBooks((prev) =>
        prev.map((b) => (b.id === book.id ? { ...b, is_hidden: nextHidden } : b))
      );
      showToast(nextHidden ? 'Book hidden from public catalogue.' : 'Book restored to catalogue.');
    } catch (err) {
      showToast(err.message || 'Could not update visibility', 'error');
    }
  };

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '')
        .split(/\r?\n/)
        .filter((l) => l.trim());
      if (lines.length < 2) {
        showToast('CSV must include a header row and at least one book row.', 'error');
        return;
      }
      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const valid = [];
      const bad = [];

      lines.slice(1).forEach((line, idx) => {
        const cols = line.split(',').map((c) => c.trim());
        const row = {};
        headers.forEach((h, i) => {
          row[h] = cols[i] ?? '';
        });
        const price = Number(row.selling_price || row.price);
        const stock = Number(row.stock ?? 0);
        if (!row.name || isNaN(price) || price <= 0 || isNaN(stock) || stock < 0) {
          bad.push({ rowNumber: idx + 2, raw: line, reason: 'Missing name or invalid price/stock' });
        } else {
          valid.push({
            name: row.name,
            author: row.author || 'DYFI Fair Collection',
            category_slug: row.category_slug || 'stories-fiction',
            language: row.language || 'Tamil',
            class_min: Number(row.class_min || 5),
            class_max: Number(row.class_max || 8),
            original_price: Number(row.original_price || price),
            selling_price: price,
            price,
            stock,
            spine_color: '#C8102E',
          });
        }
      });

      setCsvPreview({ valid, bad });
    };
    reader.readAsText(file);
  };

  const confirmCsvImport = async () => {
    if (!csvPreview?.valid?.length) return;
    try {
      if (supabase) {
        const { data, error } = await supabase.from('books').insert(csvPreview.valid).select('*');
        if (error) throw error;
        setBooks((prev) => [...(data || []), ...prev]);
      } else {
        const stamped = csvPreview.valid.map((b, i) => ({
          ...b,
          id: Date.now() + i,
          sold_count: 0,
          is_hidden: false,
        }));
        setBooks((prev) => [...stamped, ...prev]);
      }
      showToast(`Imported ${csvPreview.valid.length} books.`);
      setCsvPreview(null);
    } catch (err) {
      showToast(err.message || 'CSV import failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Add / Edit Book Form */}
      <form onSubmit={handleSave} className="paper-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-[#1F1A24]">
            {editing ? 'Edit Book' : 'Add New Book'}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-[#C8102E] hover:underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Book Title *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            placeholder="Author"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <select
            value={form.category_slug}
            onChange={(e) => setForm({ ...form, category_slug: e.target.value })}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            <option value="Tamil">Tamil</option>
            <option value="English">English</option>
          </select>
          <input
            type="number"
            min="1"
            max="12"
            placeholder="Class Min (5)"
            value={form.class_min}
            onChange={(e) => setForm({ ...form, class_min: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="number"
            min="1"
            max="12"
            placeholder="Class Max (8)"
            value={form.class_max}
            onChange={(e) => setForm({ ...form, class_max: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="number"
            min="0"
            placeholder="Stock *"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />

          <input
            type="number"
            min="1"
            placeholder="Original MRP (₹)"
            value={form.original_price}
            onChange={(e) => setForm({ ...form, original_price: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="number"
            min="1"
            required
            placeholder="Selling Price (₹) *"
            value={form.selling_price}
            onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="url"
            placeholder="Cover Image URL (optional)"
            value={form.cover_url}
            onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full border border-[#E8DCCB] bg-white text-xs font-bold cursor-pointer hover:border-[#0F7C8C]">
            <Upload className="w-4 h-4 text-[#0F7C8C]" />
            <span>Import CSV (Preview &amp; Validate)</span>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>

          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-full bg-[#C8102E] hover:bg-[#8F0A20] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editing ? 'Update Book' : 'Add Book'}
          </button>
        </div>
      </form>

      {/* CSV Preview */}
      {csvPreview && (
        <div className="paper-card rounded-2xl p-5 border-2 border-[#0F7C8C] space-y-3">
          <h3 className="font-display font-bold text-lg">
            CSV Import Preview: {csvPreview.valid.length} valid, {csvPreview.bad.length} bad rows
          </h3>
          {csvPreview.bad.length > 0 && (
            <div className="p-3 rounded-xl bg-[#C8102E]/10 text-xs text-[#8F0A20] space-y-1">
              {csvPreview.bad.map((b) => (
                <p key={b.rowNumber}>
                  Row {b.rowNumber}: {b.reason} — <code>{b.raw}</code>
                </p>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={csvPreview.valid.length === 0}
              onClick={confirmCsvImport}
              className="min-h-[40px] px-5 rounded-full bg-[#0F7C8C] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Import {csvPreview.valid.length} Valid Books
            </button>
            <button
              type="button"
              onClick={() => setCsvPreview(null)}
              className="min-h-[40px] px-4 rounded-full border border-[#E8DCCB] text-xs font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Search & Inventory List */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#5A5260] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter inventory by title or author..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E8DCCB] bg-white text-sm"
          />
        </div>

        <div className="space-y-2">
          {filtered.map((book) => (
            <div
              key={book.id}
              className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                book.is_hidden
                  ? 'bg-[#F6EFE4]/60 border-[#E8DCCB] opacity-70'
                  : 'bg-white border-[#E8DCCB]'
              }`}
            >
              <div>
                <h3 className="font-display font-bold text-base text-[#1F1A24]">
                  {book.name}
                </h3>
                <p className="text-xs text-[#5A5260]">
                  {book.author} • {book.language} • Class {book.class_min}–{book.class_max} •{' '}
                  <strong>₹{book.selling_price}</strong> • Stock:{' '}
                  <strong className={book.stock <= 5 ? 'text-[#C8102E]' : 'text-[#0F7C8C]'}>
                    {book.stock}
                  </strong>{' '}
                  • Sold: {book.sold_count || 0}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(book)}
                  className="min-h-[38px] px-3.5 rounded-full border border-[#E8DCCB] text-xs font-bold hover:border-[#1F1A24] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleHide(book)}
                  className="min-h-[38px] px-3.5 rounded-full border border-[#E8DCCB] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#C8102E] cursor-pointer"
                >
                  {book.is_hidden ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Unhide
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
