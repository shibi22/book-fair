import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Calculator,
  Camera,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useBookFair } from '../context/BookFairContext';
import { BooksManagerTab } from './admin/BooksManagerTab';
import { SalesCalculatorTab } from './admin/SalesCalculatorTab';
import { SalesHistoryTab } from './admin/SalesHistoryTab';
import { RegistrationsTab } from './admin/RegistrationsTab';
import { QuizManagerTab } from './admin/QuizManagerTab';
import { GalleryManagerTab } from './admin/GalleryManagerTab';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Sales Calculator', icon: Calculator },
  { id: 'history', label: 'Sales & Reports', icon: History },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'registrations', label: 'Registrations', icon: Users },
  { id: 'quiz', label: 'Quiz & Kural', icon: Brain },
  { id: 'gallery', label: 'Gallery', icon: Camera },
  { id: 'settings', label: 'Fair Settings', icon: Settings },
];

export function AdminPage() {
  const navigate = useNavigate();
  const {
    books,
    categories,
    setCategories,
    sales,
    refreshAdminSales,
    settings,
    setSettings,
    showToast,
  } = useBookFair();

  const [tab, setTab] = useState('dashboard');
  const [adminEmail, setAdminEmail] = useState('organizer@dyfi-fair.org');
  const [authChecked, setAuthChecked] = useState(false);

  // Category quick form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState(settings);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    async function verify() {
      if (!isSupabaseConfigured || !supabase) {
        if (sessionStorage.getItem('dyfi_sample_admin') !== 'true') {
          navigate('/admin/login');
          return;
        }
        setAuthChecked(true);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        navigate('/admin/login');
        return;
      }
      setAdminEmail(session.user?.email || 'admin');
      setAuthChecked(true);
      refreshAdminSales();
    }
    verify();
  }, [navigate]);

  const metrics = useMemo(() => {
    const activeSales = sales.filter((s) => !s.is_voided);
    const totalStock = books.reduce((s, b) => s + (b.stock || 0), 0);
    const booksSold = activeSales.reduce(
      (s, sale) => s + (sale.items || []).reduce((k, i) => k + i.quantity, 0),
      0
    );
    const revenue = activeSales.reduce((s, sale) => s + (sale.total || 0), 0);
    const discounts = activeSales.reduce((s, sale) => s + (sale.extra_discount || 0), 0);
    const lowStock = books.filter((b) => !b.is_hidden && b.stock <= 5);
    return {
      totalTitles: books.length,
      totalStock,
      categoryCount: categories.length,
      booksSold,
      revenue,
      discounts,
      lowStock,
      recentSales: sales.slice(0, 5),
    };
  }, [books, categories, sales]);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    sessionStorage.removeItem('dyfi_sample_admin');
    navigate('/admin/login');
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const slug = catName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const payload = {
      slug,
      name: catName.trim(),
      description: catDesc.trim() || 'Curated books for young readers.',
      accent: '#C8102E',
      is_published: true,
    };
    try {
      if (supabase) {
        const { error } = await supabase.from('categories').insert(payload);
        if (error) throw error;
      }
      setCategories((prev) => [...prev, { id: Date.now(), ...payload }]);
      setCatName('');
      setCatDesc('');
      showToast('Category added.');
    } catch (err) {
      showToast(err.message || 'Could not add category', 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      if (supabase) {
        const { error } = await supabase.from('homepage_settings').upsert({
          id: 1,
          fair_title: settingsDraft.fair_title,
          fair_dates: settingsDraft.fair_dates,
          venue_text: settingsDraft.venue_text,
          whatsapp_number: settingsDraft.whatsapp_number,
          map_url: settingsDraft.map_url,
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
      }
      setSettings(settingsDraft);
      showToast('Homepage settings updated.');
    } catch (err) {
      showToast(err.message || 'Could not save settings', 'error');
    }
  };

  if (!authChecked) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#5A5260]">
        Checking organizer session...
      </div>
    );
  }

  return (
    <main className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[80vh] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DCCB]">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F7C8C]">
            Organizer Console • {adminEmail}
          </span>
          <h1 className="font-display font-extrabold text-3xl text-[#1F1A24] mt-0.5">
            DYFI Book Fair Admin
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[42px] px-4 rounded-full border border-[#E8DCCB] bg-white text-xs font-bold inline-flex items-center gap-2 hover:border-[#C8102E] hover:text-[#C8102E] self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shelf-scroll">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C8102E] text-white'
                  : 'bg-white border border-[#E8DCCB] text-[#1F1A24] hover:border-[#C8102E]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              { label: 'Titles', value: metrics.totalTitles },
              { label: 'Copies in Stock', value: metrics.totalStock },
              { label: 'Categories', value: metrics.categoryCount },
              { label: 'Books Sold', value: metrics.booksSold },
              { label: 'Revenue', value: `₹${metrics.revenue}` },
              { label: 'Discounts', value: `₹${metrics.discounts}` },
            ].map((stat) => (
              <div key={stat.label} className="paper-card rounded-2xl p-4">
                <span className="text-xs font-semibold text-[#5A5260]">{stat.label}</span>
                <p className="font-display font-extrabold text-2xl text-[#1F1A24] mt-1">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Low Stock */}
            <div className="paper-card rounded-2xl p-5">
              <h2 className="font-display font-bold text-lg text-[#1F1A24] flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-[#FFB000]" />
                Low &amp; Out-of-Stock Alerts ({metrics.lowStock.length})
              </h2>
              {metrics.lowStock.length === 0 ? (
                <p className="text-sm text-[#5A5260]">All titles are well stocked.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {metrics.lowStock.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFFBF5] border border-[#E8DCCB]"
                    >
                      <span className="font-semibold truncate pr-2">{b.name}</span>
                      <span className="font-bold text-[#C8102E] shrink-0">
                        {b.stock} left
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Sales */}
            <div className="paper-card rounded-2xl p-5">
              <h2 className="font-display font-bold text-lg text-[#1F1A24] mb-3">
                Recent Sales
              </h2>
              <ul className="space-y-2 text-sm">
                {metrics.recentSales.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFFBF5] border border-[#E8DCCB]"
                  >
                    <div>
                      <span className="font-bold">Sale #{s.id}</span>
                      <span className="block text-xs text-[#5A5260]">
                        {s.recorded_by_email} {s.is_voided ? '• VOIDED' : ''}
                      </span>
                    </div>
                    <span className="font-display font-extrabold text-base text-[#0F7C8C]">
                      ₹{s.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'calculator' && <SalesCalculatorTab adminEmail={adminEmail} />}
      {tab === 'history' && <SalesHistoryTab />}
      {tab === 'books' && <BooksManagerTab />}
      {tab === 'registrations' && <RegistrationsTab />}
      {tab === 'quiz' && <QuizManagerTab />}
      {tab === 'gallery' && <GalleryManagerTab />}

      {tab === 'categories' && (
        <div className="space-y-6">
          <form onSubmit={handleAddCategory} className="paper-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display font-bold text-xl">Add Category</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Category Name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
              <input
                type="text"
                placeholder="Short Description"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
            >
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.slug} className="paper-card rounded-2xl p-4">
                <h3 className="font-display font-bold text-lg">{c.name}</h3>
                <p className="text-xs text-[#5A5260] mt-1">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="paper-card rounded-2xl p-5 space-y-4 max-w-2xl">
          <h2 className="font-display font-bold text-xl">Homepage &amp; Venue Settings</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold mb-1">Fair Title</label>
              <input
                type="text"
                value={settingsDraft.fair_title}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, fair_title: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Fair Dates</label>
              <input
                type="text"
                value={settingsDraft.fair_dates}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, fair_dates: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Venue Address</label>
              <input
                type="text"
                value={settingsDraft.venue_text}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, venue_text: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Google Maps Link</label>
              <input
                type="url"
                value={settingsDraft.map_url}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, map_url: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFBF5] text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-full bg-[#0F7C8C] text-white text-sm font-bold cursor-pointer"
          >
            Save Settings
          </button>
        </form>
      )}
    </main>
  );
}

export default AdminPage;
