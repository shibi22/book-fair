import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBookFair } from '../../context/BookFairContext';

export function RegistrationsTab() {
  const { registrations, setRegistrations } = useBookFair();
  const [trackFilter, setTrackFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!supabase) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) setRegistrations(data);
      setLoading(false);
    }
    load();
  }, [setRegistrations]);

  const filtered = useMemo(() => {
    if (trackFilter === 'all') return registrations;
    return registrations.filter((r) => r.track === trackFilter);
  }, [registrations, trackFilter]);

  const exportCsv = () => {
    const header = 'ID,Track,Parent Mobile,Class/Age,Interests,Consent,Created At\n';
    const rows = filtered
      .map(
        (r) =>
          `${r.id},${r.track},${r.parent_mobile},"${r.child_class_or_age}","${(
            r.interests || []
          ).join('; ')}",${r.consent_confirmed},${r.created_at}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dyfi-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', 'arts', 'sports', 'thirukkural', 'quiz'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrackFilter(t)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-bold capitalize cursor-pointer ${
                trackFilter === t
                  ? 'bg-[#C8102E] text-white'
                  : 'bg-white border border-[#E8DCCB] text-[#1F1A24]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="min-h-[42px] px-4 rounded-full bg-[#1F1A24] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#5A5260]">Loading registrations...</p>
      ) : filtered.length === 0 ? (
        <div className="paper-card rounded-2xl p-8 text-center text-sm text-[#5A5260]">
          No registrations recorded for this filter yet.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="paper-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#0F7C8C]/12 text-[#0F7C8C]">
                  {r.track}
                </span>
                <p className="font-bold text-sm text-[#1F1A24] mt-1">
                  Parent: {r.parent_mobile} • {r.child_class_or_age}
                </p>
                <p className="text-xs text-[#5A5260]">
                  Interests: {(r.interests || []).join(', ')}
                </p>
              </div>
              <span className="text-xs text-[#5A5260]">
                {r.created_at ? new Date(r.created_at).toLocaleString() : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
