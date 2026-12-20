'use client';

import { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Trash2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface CardItem {
  id: number;
  brand: string;
  title: string;
  card_number: string;
  pin: string;
  balance: number;
  price: number;
  status: string;
  is_sold: boolean;
  seller_email: string;
  seller_name: string;
  created_at: string;
  rejection_reason?: string;
}

export default function InventoryPage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewCard, setViewCard] = useState<CardItem | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Ek page par kitne cards dikhenge

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/inventory');
      if (res.ok) {
        const data = await res.json();
        setCards(data);
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Delete Card Handler
  const handleDeleteCard = async (id: number) => {
    if (!confirm('Are you sure you want to delete this gift card from inventory?')) return;

    try {
      const res = await fetch(`http://localhost:5000/api/admin/inventory/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setCards(cards.filter((card) => card.id !== id));
        if (viewCard?.id === id) setViewCard(null);
        alert('Gift card deleted successfully!');
      } else {
        alert('Failed to delete gift card.');
      }
    } catch (err) {
      console.error('Error deleting card:', err);
      alert('Error connecting to server.');
    }
  };

  // Filter Logic
  const filteredCards = cards.filter((card) => {
    const matchesSearch =
      card.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.seller_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.id.toString().includes(searchTerm);

    const cardStatus = card.status?.toUpperCase() || 'PENDING';

    if (selectedStatus === 'ALL') return matchesSearch;
    if (selectedStatus === 'SOLD') return matchesSearch && card.is_sold;
    if (selectedStatus === 'AVAILABLE') return matchesSearch && cardStatus === 'VERIFIED' && !card.is_sold;
    return matchesSearch && cardStatus === selectedStatus && !card.is_sold;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredCards.length / itemsPerPage);
  const paginatedCards = filteredCards.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page on filter/search change
  const handleFilterChange = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Gift Card Inventory</h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage full stock, inspect gift card codes, delete invalid listings, and track statuses.
          </p>
        </div>
        <button
          onClick={fetchInventory}
          className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 w-fit cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stock
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] text-slate-400 font-bold uppercase block">Total Stock</span>
          <span className="text-xl font-black text-slate-900">{cards.length} Cards</span>
        </div>
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl shadow-xs">
          <span className="text-[11px] text-emerald-600 font-bold uppercase block">Available for Sale</span>
          <span className="text-xl font-black text-emerald-700">
            {cards.filter((c) => c.status?.toUpperCase() === 'VERIFIED' && !c.is_sold).length} Cards
          </span>
        </div>
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl shadow-xs">
          <span className="text-[11px] text-amber-600 font-bold uppercase block">Pending Approval</span>
          <span className="text-xl font-black text-amber-700">
            {cards.filter((c) => c.status?.toUpperCase() === 'PENDING' && !c.is_sold).length} Cards
          </span>
        </div>
        <div className="p-4 bg-purple-50 border border-purple-100 rounded-2xl shadow-xs">
          <span className="text-[11px] text-purple-600 font-bold uppercase block">Sold Cards</span>
          <span className="text-xl font-black text-purple-700">
            {cards.filter((c) => c.is_sold).length} Cards
          </span>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200/80">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Brand, Title, Seller Email, or ID..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['ALL', 'AVAILABLE', 'PENDING', 'REJECTED', 'SOLD'].map((status) => (
            <button
              key={status}
              onClick={() => handleFilterChange(status)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                selectedStatus === status
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-4">Card Info</th>
                <th className="p-4">Seller</th>
                <th className="p-4">Face Value</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Loading inventory stock...
                  </td>
                </tr>
              ) : paginatedCards.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No cards found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedCards.map((card) => {
                  const status = card.status ? card.status.toUpperCase() : 'PENDING';
                  let badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">PENDING</span>;

                  if (card.is_sold) {
                    badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700">SOLD</span>;
                  } else if (status === 'VERIFIED') {
                    badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">AVAILABLE</span>;
                  } else if (status === 'REJECTED') {
                    badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">REJECTED</span>;
                  }

                  return (
                    <tr key={card.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{card.brand}</div>
                        <div className="text-slate-500 text-xs">{card.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">ID: #{card.id}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{card.seller_name || 'Seller'}</div>
                        <div className="text-[11px] text-slate-400">{card.seller_email}</div>
                      </td>
                      <td className="p-4 font-bold text-slate-900">₹{card.balance || 0}</td>
                      <td className="p-4 font-black text-indigo-600">₹{card.price}</td>
                      <td className="p-4">{badge}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewCard(card)}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
                            title="Inspect Card"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCard(card.id)}
                            className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition cursor-pointer"
                            title="Delete Card"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-slate-200/80 flex items-center justify-between bg-slate-50 text-xs">
            <span className="text-slate-500 font-medium">
              Showing page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition cursor-pointer flex items-center gap-1"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* INSPECT CARD MODAL */}
      {viewCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
            <button
              onClick={() => setViewCard(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <XCircle className="w-6 h-6" />
            </button>

            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">Card Details</span>
              <h3 className="text-2xl font-black text-slate-900">{viewCard.brand}</h3>
              <p className="text-sm text-slate-500">{viewCard.title}</p>
            </div>

            {/* Secret Security Details */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 font-mono text-xs">
              <div className="space-y-1 border-b border-slate-800 pb-3">
                <span className="text-slate-400 uppercase text-[10px] block">Card Number / Code:</span>
                <span className="font-bold text-emerald-400 text-xs select-all break-all block">
                  {viewCard.card_number || 'N/A'}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 uppercase text-[10px] block">PIN / Security Code:</span>
                <span className="font-bold text-amber-400 text-xs select-all break-all block">
                  {viewCard.pin || 'N/A'}
                </span>
              </div>
            </div>

            {/* Financial Info */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Face Value</span>
                <span className="font-bold text-slate-900 text-base">₹{viewCard.balance}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Selling Price</span>
                <span className="font-bold text-indigo-600 text-base">₹{viewCard.price}</span>
              </div>
            </div>

            {viewCard.rejection_reason && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                <span className="font-bold block">Rejection Reason:</span>
                {viewCard.rejection_reason}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleDeleteCard(viewCard.id)}
                className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3 rounded-2xl transition text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Delete Card
              </button>
              <button
                onClick={() => setViewCard(null)}
                className="flex-1 bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-2xl transition text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}