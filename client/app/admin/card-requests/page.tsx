"use client";

import React, { useEffect, useMemo, useState } from "react";

interface CardRequestItem {
  id: number;
  user_id?: number | null;
  user_name?: string | null;
  user_email?: string | null;
  brand: string;
  desired_value: number | string;
  contact_info?: string | null;
  notes?: string | null;
  status: string;
  created_at?: string;
}

const rawApiBase =
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000";
const API_BASE = rawApiBase.replace(/\/+$/, "");

async function parseJsonSafe(res: Response) {
  const rawText = await res.text();
  if (!rawText) return {};
  try {
    return JSON.parse(rawText);
  } catch {
    throw new Error(
      `Invalid JSON response (${res.status}) received from server.`
    );
  }
}

export default function AdminCardRequestsPage() {
  const [requests, setRequests] = useState<CardRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        setLoading(true);
        setErrorMsg(null);
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;

        const res = await fetch(`${API_BASE}/api/admin/requests`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const data = await parseJsonSafe(res);
        if (!res.ok) {
          throw new Error(
            data?.message || `Failed to load card requests (${res.status}).`
          );
        }

        const list = Array.isArray(data)
          ? data
          : data?.requests || data?.data || [];

        if (active) {
          setRequests(list);
        }
      } catch (err: any) {
        if (active) {
          setErrorMsg(
            err?.message === "Failed to fetch"
              ? `Cannot connect to ${API_BASE}. Check if backend server is running.`
              : err?.message || "Could not load requests."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadRequests();
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const open = requests.filter(
      (r) => String(r.status).toUpperCase() === "OPEN"
    ).length;
    const fulfilled = requests.filter(
      (r) => String(r.status).toUpperCase() === "FULFILLED"
    ).length;
    const closed = requests.filter(
      (r) => String(r.status).toUpperCase() === "CLOSED"
    ).length;
    return { all: requests.length, open, fulfilled, closed };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === "ALL") return requests;
    return requests.filter(
      (r) => String(r.status).toUpperCase() === statusFilter
    );
  }, [requests, statusFilter]);

  const handleStatusChange = async (id: number, nextStatus: string) => {
    try {
      setUpdatingId(id);
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const res = await fetch(`${API_BASE}/api/admin/requests/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update status.");
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (err: any) {
      alert(err?.message || "Error updating status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-900">Card Requests</h1>
        <p className="text-xs text-slate-500 mt-1">
          View out-of-stock gift card requests submitted by buyers and update their status.
        </p>
      </div>

      {/* Filter Tabs with Count Badges */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL", label: "All", count: counts.all },
          { key: "OPEN", label: "Open", count: counts.open },
          { key: "FULFILLED", label: "Fulfilled", count: counts.fulfilled },
          { key: "CLOSED", label: "Closed", count: counts.closed },
        ].map((tab) => {
          const activeTab = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                  activeTab
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading card requests...
        </div>
      ) : errorMsg ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center text-sm text-slate-500">
          No card requests in this filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Desired Value</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRequests.map((reqItem) => (
                <tr key={reqItem.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    #{reqItem.id}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {reqItem.brand}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    ₹{Number(reqItem.desired_value).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    {reqItem.user_name || reqItem.user_email ? (
                        <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">
                            {reqItem.user_name || `User #${reqItem.user_id}`}
                        </div>
                        {reqItem.user_email && (
                            <div className="text-[11px] text-slate-500">{reqItem.user_email}</div>
                        )}
                        {reqItem.contact_info && (
                            <div className="text-[11px] text-indigo-600">
                            Extra: {reqItem.contact_info}
                            </div>
                        )}
                        </div>
                    ) : reqItem.contact_info ? (
                        <span className="font-medium text-slate-900">{reqItem.contact_info}</span>
                    ) : reqItem.user_id ? (
                        `User #${reqItem.user_id}`
                    ) : (
                        "—"
                    )}
                    </td>
                  <td className="px-4 py-3 max-w-xs truncate">
                    {reqItem.notes || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-600/20">
                      {reqItem.status || "OPEN"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={reqItem.status || "OPEN"}
                      disabled={updatingId === reqItem.id}
                      onChange={(e) =>
                        handleStatusChange(reqItem.id, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="FULFILLED">FULFILLED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}