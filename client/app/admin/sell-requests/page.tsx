'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, XCircle, CheckCircle2, Clock, User, Calendar, ArrowRight } from 'lucide-react';

export default function SellRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchRequests = () => {
    fetch(`http://localhost:5000/api/admin/sell-requests?t=${Date.now()}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRequests(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading sell requests:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sell Requests Ledger</h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">Complete audit history of all user-submitted gift cards.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold text-[11px]">
                <th className="p-4">#ID</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Seller Details</th>
                <th className="p-4">Card Balance</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Submitted Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">Loading requests...</td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">No sell requests found.</td>
                </tr>
              ) : (
                requests.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-mono text-[11px] font-bold">#LS{item.id}</td>
                    <td className="p-4 font-bold text-slate-900">{item.brand}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-slate-800 font-bold">
                        <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span className="truncate max-w-[160px]">
                          {item.email || (item.seller_id ? `User #${item.seller_id}` : 'N/A')}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800">₹{item.balance}</td>
                    <td className="p-4 font-bold text-indigo-600">₹{item.price}</td>
                    <td className="p-4 text-slate-500 font-medium">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </span>
                      </div>
                    </td>
                   <td className="p-4">
                      {item.status && item.status.toLowerCase() === 'verified' ? (
                        <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : item.status && item.status.toLowerCase() === 'rejected' ? (
                        <div className="space-y-1">
                          <span className="bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                          {item.rejection_reason && (
                            <p className="text-[10px] text-rose-500 font-medium max-w-[180px] truncate" title={item.rejection_reason}>
                              Reason: {item.rejection_reason}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {item.status && item.status.toLowerCase() === 'verified' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          ✓ Approved & Live
                        </span>
                      ) : item.status && item.status.toLowerCase() === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-xs bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                          ✕ Rejected
                        </span>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => router.push(`/admin/verification?inspect=${item.id}`)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs inline-flex items-center gap-1 transition cursor-pointer"
                          >
                            Verify <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}