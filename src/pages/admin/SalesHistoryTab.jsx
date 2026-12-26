import React, { useMemo, useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';

export function SalesHistoryTab() {
  const { sales, voidSale, showToast } = useBookFair();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (dateFilter && !s.created_at.startsWith(dateFilter)) return false;
      if (!q) return true;
      const itemsText = (s.items || []).map((i) => i.name).join(' ');
      return `${s.id} ${s.recorded_by_email} ${itemsText}`.toLowerCase().includes(q);
    });
  }, [sales, search, dateFilter]);

  const perBookReport = useMemo(() => {
    const map = new Map();
    sales
      .filter((s) => !s.is_voided)
      .forEach((s) => {
        (s.items || []).forEach((item) => {
          const prev = map.get(item.book_id) || {
            name: item.name,
            qty: 0,
            revenue: 0,
          };
          prev.qty += item.quantity;
          prev.revenue += item.line_total;
          map.set(item.book_id, prev);
        });
      });
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [sales]);

  const handleVoid = async (saleId) => {
    try {
      await voidSale(saleId, 'Voided from Admin History');
      showToast(`Sale #${saleId} voided and stock restored.`);
    } catch (err) {
      showToast(err.message || 'Could not void sale', 'error');
    }
  };

  const exportCsv = () => {
    const header = 'Sale ID,Date,Recorded By,Subtotal,Discount,Total,Status\n';
    const rows = filteredSales
      .map(
        (s) =>
          `${s.id},${s.created_at},${s.recorded_by_email},${s.subtotal},${s.extra_discount},${s.total},${
            s.is_voided ? 'VOIDED' : 'ACTIVE'
          }`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dyfi-bookfair-sales.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Filters & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#5A5260] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by sale ID, book, or organizer..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E8DCCB] bg-white text-sm"
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-white text-sm"
          />
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="min-h-[44px] px-5 rounded-full bg-[#1F1A24] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Sales List */}
      <div className="space-y-3">
        {filteredSales.map((sale) => (
          <div
            key={sale.id}
            className={`paper-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              sale.is_voided ? 'opacity-60 bg-[#F6EFE4]' : ''
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-[#1F1A24]">
                  Sale #{sale.id}
                </span>
                {sale.is_voided ? (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C8102E]/15 text-[#8F0A20]">
                    VOIDED
                  </span>
                ) : (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0F7C8C]/15 text-[#0F7C8C]">
                    RECORDED
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5A5260]">
                By {sale.recorded_by_email} • {new Date(sale.created_at).toLocaleString()}
              </p>
              <p className="text-xs text-[#1F1A24]">
                {(sale.items || []).map((i) => `${i.name} (×${i.quantity})`).join(', ')}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <span className="block font-display font-extrabold text-xl text-[#1F1A24]">
                  ₹{sale.total}
                </span>
                {sale.extra_discount > 0 && (
                  <span className="text-[11px] text-[#0F7C8C] font-bold">
                    Discount: ₹{sale.extra_discount}
                  </span>
                )}
              </div>
              {!sale.is_voided && (
                <button
                  type="button"
                  onClick={() => handleVoid(sale.id)}
                  className="min-h-[38px] px-3.5 rounded-full border border-[#C8102E] text-[#C8102E] hover:bg-[#C8102E] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Void
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Per-Book Sales Report */}
      <div className="paper-card rounded-2xl p-5">
        <h3 className="font-display font-bold text-lg text-[#1F1A24] mb-3">
          Per-Book Sales Report (Active Sales)
        </h3>
        {perBookReport.length === 0 ? (
          <p className="text-sm text-[#5A5260]">No active sales recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E8DCCB] text-xs text-[#5A5260]">
                  <th className="py-2 pr-4">Book Title</th>
                  <th className="py-2 px-3">Units Sold</th>
                  <th className="py-2 pl-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {perBookReport.map((row) => (
                  <tr key={row.name} className="border-b border-[#E8DCCB]/50">
                    <td className="py-2.5 pr-4 font-semibold text-[#1F1A24]">{row.name}</td>
                    <td className="py-2.5 px-3 font-bold text-[#0F7C8C]">{row.qty}</td>
                    <td className="py-2.5 pl-3 text-right font-bold">₹{row.revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
