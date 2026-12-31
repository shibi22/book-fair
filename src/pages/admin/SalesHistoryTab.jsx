import React, { useMemo, useState } from 'react';
import { BarChart3, Download, RotateCcw, Search } from 'lucide-react';
import { useBookFair } from '../../context/BookFairContext';

export function SalesHistoryTab() {
  const { books, sales, voidSale, showToast } = useBookFair();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState('all');

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (dateFilter && !s.created_at.startsWith(dateFilter)) return false;
      if (!q) return true;
      const itemsText = (s.items || []).map((i) => i.name).join(' ');
      return `${s.id} ${s.recorded_by_email} ${itemsText}`.toLowerCase().includes(q);
    });
  }, [sales, search, dateFilter]);

  // Complete End-of-Day (EOD) Analytics across filtered active sales & inventory
  const eodSummary = useMemo(() => {
    const active = filteredSales.filter((s) => !s.is_voided);
    const totalBills = active.length;
    const copiesSold = active.reduce(
      (sum, s) => sum + (s.items || []).reduce((k, i) => k + i.quantity, 0),
      0
    );
    const extraDiscounts = active.reduce((sum, s) => sum + (s.extra_discount || 0), 0);
    const netRevenue = active.reduce((sum, s) => sum + (s.total || 0), 0);
    const mrpValue = active.reduce(
      (sum, s) =>
        sum +
        (s.items || []).reduce((k, i) => {
          const b = books.find((bk) => String(bk.id) === String(i.book_id));
          const mrp = i.mrp_price || b?.original_price || i.unit_price;
          return k + mrp * i.quantity;
        }, 0),
      0
    );
    const totalDiscounts = Math.max(extraDiscounts, mrpValue - netRevenue);
    const balanceStock = books
      .filter((b) => !b.is_hidden)
      .reduce((sum, b) => sum + (b.stock || 0), 0);

    return {
      totalBills,
      copiesSold,
      balanceStock,
      mrpValue,
      totalDiscounts,
      extraDiscounts,
      netRevenue,
    };
  }, [filteredSales, books]);

  // Complete Per-Book Balance & Sales Ledger
  const completeBookLedger = useMemo(() => {
    const salesByBook = new Map();
    filteredSales
      .filter((s) => !s.is_voided)
      .forEach((s) => {
        (s.items || []).forEach((item) => {
          const prev = salesByBook.get(String(item.book_id)) || { qty: 0, revenue: 0 };
          prev.qty += item.quantity;
          prev.revenue += item.line_total;
          salesByBook.set(String(item.book_id), prev);
        });
      });

    const rows = books
      .filter((b) => !b.is_hidden)
      .map((b) => {
        const soldInfo = salesByBook.get(String(b.id)) || { qty: 0, revenue: 0 };
        return {
          id: b.id,
          name: b.name,
          price: b.selling_price,
          mrp: b.original_price || b.selling_price,
          soldQty: soldInfo.qty,
          balanceStock: b.stock,
          revenue: soldInfo.revenue,
        };
      });

    if (ledgerFilter === 'sold') return rows.filter((r) => r.soldQty > 0);
    if (ledgerFilter === 'low') return rows.filter((r) => r.balanceStock <= 5);
    return rows;
  }, [books, filteredSales, ledgerFilter]);

  const handleVoid = async (saleId) => {
    try {
      await voidSale(saleId, 'Voided from Admin History');
      showToast(`Sale #${saleId} voided and stock restored.`);
    } catch (err) {
      showToast(err.message || 'Could not void sale', 'error');
    }
  };

  const exportEodCsv = () => {
    const header = 'Book ID,Book Title,MRP,Fair Price,Sold Qty,Balance Stock,Net Revenue\n';
    const rows = completeBookLedger
      .map(
        (r) =>
          `${r.id},"${r.name.replace(/"/g, '""')}",${r.mrp},${r.price},${r.soldQty},${r.balanceStock},${r.revenue}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dyfi-eod-stock-sales-${dateFilter || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Filters & EOD Export */}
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
            aria-label="Filter by date"
            className="min-h-[44px] px-3 rounded-xl border border-[#E8DCCB] bg-white text-sm"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-bold text-[#C8102E] hover:underline cursor-pointer"
            >
              All dates
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={exportEodCsv}
          className="min-h-[44px] px-5 rounded-full bg-[#1F1A24] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export EOD Stock &amp; Sales CSV
        </button>
      </div>

      {/* End-of-Day Complete Analysis Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Bills Recorded', value: eodSummary.totalBills },
          { label: 'Books Sold (Copies)', value: eodSummary.copiesSold },
          { label: 'Balance Stock', value: eodSummary.balanceStock },
          { label: 'Gross MRP Value', value: `₹${eodSummary.mrpValue}` },
          { label: 'Total Discounts Given', value: `₹${eodSummary.totalDiscounts}` },
          { label: 'Net Collected', value: `₹${eodSummary.netRevenue}` },
        ].map((card) => (
          <div key={card.label} className="paper-card rounded-2xl p-4">
            <span className="text-[11px] font-bold text-[#5A5260]">{card.label}</span>
            <p className="font-display font-extrabold text-xl sm:text-2xl text-[#1F1A24] mt-1">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Complete Stock & Sales Analysis Table */}
      <div className="paper-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display font-bold text-lg text-[#1F1A24] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0F7C8C]" />
            Complete Book Balance &amp; Sales Analysis ({completeBookLedger.length})
          </h3>
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All Books' },
              { id: 'sold', label: 'Sold Only' },
              { id: 'low', label: 'Low Stock (≤5)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLedgerFilter(f.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold cursor-pointer ${
                  ledgerFilter === f.id
                    ? 'bg-[#0F7C8C] text-white'
                    : 'bg-[#FFFBF5] border border-[#E8DCCB] text-[#1F1A24]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="sticky top-0 bg-white border-b border-[#E8DCCB] text-xs text-[#5A5260]">
              <tr>
                <th className="py-2 pr-4">Book Title</th>
                <th className="py-2 px-3">Fair Price</th>
                <th className="py-2 px-3">Sold Qty</th>
                <th className="py-2 px-3">Balance Stock</th>
                <th className="py-2 pl-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {completeBookLedger.map((row) => (
                <tr key={row.id} className="border-b border-[#E8DCCB]/50">
                  <td className="py-2.5 pr-4 font-semibold text-[#1F1A24]">{row.name}</td>
                  <td className="py-2.5 px-3">₹{row.price}</td>
                  <td className="py-2.5 px-3 font-bold text-[#0F7C8C]">{row.soldQty}</td>
                  <td
                    className={`py-2.5 px-3 font-bold ${
                      row.balanceStock <= 5 ? 'text-[#C8102E]' : 'text-[#1F1A24]'
                    }`}
                  >
                    {row.balanceStock}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-bold">₹{row.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Sales Bills */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#1F1A24]">
          Individual Bills ({filteredSales.length})
        </h3>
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
                    Extra Discount: ₹{sale.extra_discount}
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
    </div>
  );
}
