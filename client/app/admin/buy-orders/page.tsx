'use client';

import { useState, useEffect } from 'react';
import { Search, ShoppingBag, RefreshCw, Eye, CheckCircle2, ChevronLeft, ChevronRight, XCircle, User, ArrowRight } from 'lucide-react';

interface BuyOrder {
  id: number;
  brand: string;
  title: string;
  price: number;
  balance: number;
  is_sold: boolean;
  created_at: string;
  seller_name: string;
  seller_email: string;
  buyer_name?: string;
  buyer_email?: string;
}

export default function BuyOrdersPage() {
  const [orders, setOrders] = useState<BuyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewOrder, setViewOrder] = useState<BuyOrder | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchBuyOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/buy-orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to load buy orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuyOrders();
  }, []);

  // Filter Logic
  const filteredOrders = orders.filter((order) =>
    order.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.seller_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.buyer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toString().includes(searchTerm)
  );

  // Pagination Logic
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const totalRevenue = orders.reduce((acc, curr) => acc + Number(curr.price || 0), 0);

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Buy Orders Management</h1>
          <p className="text-xs text-slate-500 font-medium">
            Monitor completed gift card purchases, track buyer & seller details, and review transaction revenue.
          </p>
        </div>
        <button
          onClick={fetchBuyOrders}
          className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 w-fit cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Orders
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase block">Total Completed Orders</span>
            <span className="text-2xl font-black text-slate-900">{orders.length} Orders</span>
          </div>
        </div>
        <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
            <span className="font-black text-lg">₹</span>
          </div>
          <div>
            <span className="text-xs text-emerald-600 font-bold uppercase block">Total Marketplace Revenue</span>
            <span className="text-2xl font-black text-emerald-700">₹{totalRevenue.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative bg-white p-3 rounded-2xl border border-slate-200/80">
        <Search className="w-4 h-4 absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by Brand, Seller Email, Buyer Email, or Order ID..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-4">Order / Card Info</th>
                <th className="p-4">Seller</th>
                <th className="p-4">Buyer</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Loading buy orders...
                  </td>
                </tr>
              ) : paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No completed buy orders found.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const formattedDate = order.created_at
                    ? new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '';

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{order.brand}</div>
                        <div className="text-slate-500 text-xs">{order.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Order ID: #{order.id} {formattedDate && `• ${formattedDate}`}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{order.seller_name || 'Seller'}</div>
                        <div className="text-[11px] text-slate-400">{order.seller_email}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{order.buyer_name || 'Guest / Buyer'}</div>
                        <div className="text-[11px] text-slate-400">{order.buyer_email || 'N/A'}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-black text-indigo-600 text-sm">₹{order.price}</div>
                        <div className="text-[10px] text-slate-400">Value: ₹{order.balance || 0}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> COMPLETED
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setViewOrder(order)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition flex items-center gap-1.5 ml-auto text-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </button>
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

      {/* ORDER DETAILS MODAL */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
            <button
              onClick={() => setViewOrder(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <XCircle className="w-6 h-6" />
            </button>

            <div>
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">Order Details</span>
              <h3 className="text-2xl font-black text-slate-900">{viewOrder.brand}</h3>
              <p className="text-sm text-slate-500">{viewOrder.title} (Order #{viewOrder.id})</p>
            </div>

            <div className="space-y-3">
              {/* Seller & Buyer Box */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Seller Information</span>
                  <span className="font-bold text-slate-800 text-sm">{viewOrder.seller_name || 'N/A'}</span>
                  <span className="text-slate-500 block text-[11px]">{viewOrder.seller_email}</span>
                </div>
                <hr className="border-slate-200" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Buyer Information</span>
                  <span className="font-bold text-slate-800 text-sm">{viewOrder.buyer_name || 'Guest / Direct Buyer'}</span>
                  <span className="text-slate-500 block text-[11px]">{viewOrder.buyer_email || 'N/A'}</span>
                </div>
              </div>

              {/* Financial Summary */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Face Value:</span>
                  <span className="font-bold text-slate-900">₹{viewOrder.balance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid Amount:</span>
                  <span className="font-black text-indigo-600 text-sm">₹{viewOrder.price}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setViewOrder(null)}
              className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-2xl transition text-sm cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}