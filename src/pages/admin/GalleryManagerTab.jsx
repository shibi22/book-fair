import React, { useState } from 'react';
import { Plus, ShieldCheck, Upload } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';
import { supabase } from '../../lib/supabase';

const CATEGORIES = [
  'Happy Readers',
  'Children Receiving Books',
  'Thirukkural Achievements',
  'Book Fair Highlights',
  'Parent and Student Experiences',
];

export function GalleryManagerTab() {
  const { galleryItems, setGalleryItems, showToast } = useBookFair();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [mediaType, setMediaType] = useState('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [authorLabel, setAuthorLabel] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [publishNow, setPublishNow] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!supabase) {
      const localUrl = URL.createObjectURL(file);
      setMediaUrl(localUrl);
      showToast('Preview image attached locally (no .env storage configured).');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `gallery/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('fair-gallery')
        .upload(path, file);
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('fair-gallery').getPublicUrl(path);
      setMediaUrl(data.publicUrl);
      showToast('Photo uploaded to Supabase Storage.');
    } catch (err) {
      showToast(err.message || 'Upload failed — you can paste a URL instead.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!mediaUrl.trim()) {
      showToast('Provide a photo/video URL or upload an image.', 'error');
      return;
    }
    if (publishNow && !consentConfirmed) {
      showToast('Parent consent must be confirmed before publishing.', 'error');
      return;
    }

    const payload = {
      category,
      media_type: mediaType,
      media_url: mediaUrl.trim(),
      caption: caption.trim(),
      author_label: authorLabel.trim(),
      parent_consent_confirmed: consentConfirmed,
      is_published: consentConfirmed ? publishNow : false,
    };

    try {
      let id = Date.now();
      if (supabase) {
        const { data, error } = await supabase
          .from('gallery_items')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        if (data?.id) id = data.id;
      }
      setGalleryItems((prev) => [{ id, ...payload }, ...prev]);
      setMediaUrl('');
      setCaption('');
      setAuthorLabel('');
      setConsentConfirmed(false);
      setPublishNow(false);
      showToast('Gallery item saved.');
    } catch (err) {
      showToast(err.message || 'Could not save gallery item', 'error');
    }
  };

  const togglePublish = async (item) => {
    if (!item.parent_consent_confirmed) {
      showToast('Cannot publish without parent consent confirmed.', 'error');
      return;
    }
    const next = !item.is_published;
    try {
      if (supabase) {
        const { error } = await supabase
          .from('gallery_items')
          .update({ is_published: next })
          .eq('id', item.id);
        if (error) throw error;
      }
      setGalleryItems((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, is_published: next } : g))
      );
      showToast(next ? 'Published to Gallery.' : 'Unpublished.');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="paper-card rounded-2xl p-5 space-y-4">
        <h2 className="font-display font-bold text-xl text-[#1F1A24]">
          Add Memory / Testimonial
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          >
            <option value="photo">Photo</option>
            <option value="video">Video Link</option>
          </select>
          <input
            type="url"
            placeholder="Photo or Video URL *"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            placeholder="Caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
          <input
            type="text"
            placeholder="Attribution (e.g. Parent, Class 6)"
            value={authorLabel}
            onChange={(e) => setAuthorLabel(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
          />
        </div>

        <div className="space-y-2 text-xs">
          <label className="flex items-center gap-2 font-bold text-[#1F1A24] cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => {
                setConsentConfirmed(e.target.checked);
                if (!e.target.checked) setPublishNow(false);
              }}
              className="w-4 h-4 accent-[#C8102E]"
            />
            <ShieldCheck className="w-4 h-4 text-[#0F7C8C]" />
            Parent consent confirmed (required before publishing)
          </label>

          <label className="flex items-center gap-2 font-semibold text-[#5A5260] cursor-pointer">
            <input
              type="checkbox"
              disabled={!consentConfirmed}
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
              className="w-4 h-4 accent-[#0F7C8C]"
            />
            Publish immediately
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-full border border-[#E8DCCB] bg-white text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4 text-[#0F7C8C]" />
            <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Save Memory
          </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-2">
        {galleryItems.map((item) => (
          <div
            key={item.id}
            className="paper-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <span className="text-[11px] font-bold text-[#0F7C8C]">{item.category}</span>
              <p className="font-bold text-sm text-[#1F1A24]">{item.caption || item.media_url}</p>
              <p className="text-xs text-[#5A5260]">
                Consent: {item.parent_consent_confirmed ? 'Confirmed' : 'Pending'}
              </p>
            </div>
            <button
              type="button"
              disabled={!item.parent_consent_confirmed}
              onClick={() => togglePublish(item)}
              className="min-h-[38px] px-4 rounded-full border border-[#E8DCCB] text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
            >
              {item.is_published ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
