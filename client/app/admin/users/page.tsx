'use client';
import { useEffect, useState } from 'react';
import { 
  Users, 
  Shield, 
  Mail, 
  Calendar, 
  Ban, 
  UserCheck, 
  Search, 
  RefreshCw,
  Eye,
  X,
  ShoppingBag,
  Tag,
  ShieldCheck
} from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  // Modal State
  const [selectedUserActivity, setSelectedUserActivity] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/users');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch Activity Stats for Modal
  const handleViewActivity = async (userId: number) => {
    setModalLoading(true);
    setSelectedUserActivity({ loading: true });
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/activity`);
      const data = await res.json();
      if (res.ok) {
        setSelectedUserActivity(data);
      } else {
        alert('Failed to fetch activity details');
        setSelectedUserActivity(null);
      }
    } catch (err) {
      console.error('Error fetching activity:', err);
      setSelectedUserActivity(null);
    } finally {
      setModalLoading(false);
    }
  };

  // Block / Unblock User
  const handleToggleStatus = async (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    if (!confirm(`Are you sure you want to ${newStatus === 'blocked' ? 'BLOCK' : 'UNBLOCK'} User #${userId}?`)) {
      return;
    }

    setActionLoadingId(userId);
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
        );
      } else {
        alert('Failed to update user status');
      }
    } catch (err) {
      console.error('Error toggling status:', err);
      alert('Error connecting to server');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Toggle Role
  const handleToggleRole = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change User #${userId} role to ${newRole.toUpperCase()}?`)) {
      return;
    }

    setActionLoadingId(userId);
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        alert('Failed to update user role');
      }
    } catch (err) {
      console.error('Error toggling role:', err);
      alert('Error connecting to server');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = searchQuery.toLowerCase();
    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query) ||
      `#u${user.id}`.includes(query)
    );
  });

  return (
    <div className="space-y-6 text-slate-800 font-sans p-2 sm:p-4">
      {/* --- HEADER --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Users Management <Users className="w-6 h-6 text-indigo-600" />
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Inspect accounts, view transaction activity, and toggle user permissions.
          </p>
        </div>
        <button
          onClick={fetchUsers}
          className="self-start sm:self-auto flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      {/* --- SEARCH BAR --- */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 ml-2" />
        <input
          type="text"
          placeholder="Search by Name, Email, Role or ID (#U1)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs outline-none bg-transparent text-slate-800 font-medium placeholder:text-slate-400"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 pr-2 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* --- USERS TABLE --- */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold text-[11px]">
                <th className="p-4">#ID</th>
                <th className="p-4">User Name</th>
                <th className="p-4">Email Address</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 font-semibold">
                    Loading platform users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 font-semibold">
                    No users matching "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isBlocked = user.status === 'blocked';
                  const isAdmin = user.role === 'admin';

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/60 transition">
                      <td className="p-4 font-mono text-[11px] font-bold text-slate-500">#U{user.id}</td>
                      <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs">
                          {user.name ? user.name[0].toUpperCase() : 'U'}
                        </div>
                        {user.name}
                      </td>
                      <td className="p-4 text-slate-600">
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {user.email}
                        </div>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleRole(user.id, user.role)}
                          className={`px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer transition hover:scale-105 ${
                            isAdmin 
                              ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                              : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                          }`}
                        >
                          <Shield className="w-3 h-3" /> {user.role || 'user'}
                        </button>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          isBlocked ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewActivity(user.id)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-2.5 py-1.5 rounded-xl font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> View Activity
                          </button>
                          <button
                            disabled={actionLoadingId === user.id}
                            onClick={() => handleToggleStatus(user.id, user.status)}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] transition inline-flex items-center gap-1 border cursor-pointer ${
                              isBlocked
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {isBlocked ? <UserCheck className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                            {isBlocked ? 'Unblock' : 'Block'}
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
      </div>

      {/* --- USER ACTIVITY POPUP MODAL --- */}
      {selectedUserActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative animate-fadeIn max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedUserActivity(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
            >
              <X className="w-6 h-6" />
            </button>

            {modalLoading ? (
              <div className="py-12 text-center text-slate-500 font-semibold text-sm">
                Loading user details & history...
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{selectedUserActivity.user?.name}</h3>
                  <p className="text-sm text-slate-500">{selectedUserActivity.user?.email}</p>
                </div>

                {/* Stat Badges */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-center gap-4">
                    <Tag className="w-6 h-6 text-indigo-600" />
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase block">Cards Listed / Sold</span>
                      <span className="text-lg font-black text-indigo-700">{selectedUserActivity.stats?.totalSold || 0} Cards</span>
                    </div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-4">
                    <ShoppingBag className="w-6 h-6 text-emerald-600" />
                    <div>
                      <span className="text-xs text-slate-500 font-bold uppercase block">Cards Purchased</span>
                      <span className="text-lg font-black text-emerald-700">{selectedUserActivity.stats?.totalBought || 0} Cards</span>
                    </div>
                  </div>
                </div>

                {/* Sold Cards List */}
                <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-3">Listed Cards History:</h4>
                  {selectedUserActivity.soldCards?.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No cards listed by this user.</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedUserActivity.soldCards?.map((card: any) => {
                        const status = card.status ? card.status.toUpperCase() : 'PENDING';
                        
                        let badgeClass = 'bg-amber-100 text-amber-700';
                        if (status === 'VERIFIED') badgeClass = 'bg-emerald-100 text-emerald-700';
                        else if (status === 'REJECTED') badgeClass = 'bg-rose-100 text-rose-700';
                        else if (card.is_sold) badgeClass = 'bg-purple-100 text-purple-700';

                        const formattedDate = card.created_at 
                          ? new Date(card.created_at).toLocaleDateString('en-IN', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric' 
                            })
                          : '';

                        return (
                          <div key={card.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex justify-between items-center text-sm">
                            <div className="space-y-1.5 flex-1 pr-4">
                              <div>
                                <span className="font-bold text-slate-900 text-base">{card.brand}</span> 
                                <span className="text-slate-600 text-sm"> - {card.title}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-xs font-semibold text-slate-600">
                                  Face Value: <span className="text-slate-900 font-bold">₹{card.balance || 0}</span>
                                </span>
                                {formattedDate && (
                                  <span className="text-xs text-slate-400">📅 {formattedDate}</span>
                                )}
                              </div>

                              {/* Rejection Reason Display with fallback */}
                              {status === 'REJECTED' && (
                                <div className="text-xs text-rose-600 font-medium bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg inline-block mt-1">
                                  Reason: {card.rejection_reason || 'No specific reason provided'}
                                </div>
                              )}
                            </div>

                            <div className="text-right flex flex-col items-end gap-1 shrink-0">
                              <span className="text-[11px] text-slate-400 font-medium">Selling Price</span>
                              <span className="font-black text-indigo-600 text-base">₹{card.price}</span>
                              <span className={`px-3 py-1 rounded-full font-bold text-[10px] uppercase mt-0.5 ${badgeClass}`}>
                                {card.is_sold ? 'SOLD' : status}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setSelectedUserActivity(null)}
                  className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-2xl transition text-sm cursor-pointer mt-2"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}