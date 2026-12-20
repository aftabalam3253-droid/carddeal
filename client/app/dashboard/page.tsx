"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

type PayoutMethod = "UPI" | "BANK";
type ListingFilter = "ALL" | "PENDING" | "SOLD_PAID" | "REJECTED";

interface UserProfileInfo {
  name: string;
  email: string;
  kycStatus: "VERIFIED" | "PENDING" | "NOT_SUBMITTED";
  memberSince: string;
}

interface PayoutProfileData {
  payoutMethod: PayoutMethod;
  accountHolderName: string;
  upiId: string;
  bankAccountNumber: string;
  ifscCode: string;
  whatsapp: string;
}

interface ActivityStats {
  totalListed: number;
  totalSold: number;
  totalEarnings: number;
  pendingPayouts: number;
}

interface OrderItem {
  id: string;
  type: "SOLD" | "BOUGHT";
  brand: string;
  cardnumber?: string;
  pin?: string;
  amount: number;
  balance?: number;
  expiryDate?: string;
  isSold?: boolean;
  status: "PENDING" | "VERIFIED" | "PAID" | "REJECTED" | "SOLD";
  date?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function maskAccountNumber(acc: string): string {
  const clean = (acc || "").replace(/\s+/g, "");
  if (!clean) return "Not added";
  if (clean.length <= 4) return clean;
  return `${"X".repeat(clean.length - 4)}${clean.slice(-6)}`;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [savingPayout, setSavingPayout] = useState(false);
  const [isEditingPayout, setIsEditingPayout] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [listingFilter, setListingFilter] = useState<ListingFilter>("ALL");
  const [showPayoutDetails, setShowPayoutDetails] = useState(false);
  const [userInfo, setUserInfo] = useState<UserProfileInfo>({
    name: "",
    email: "",
    kycStatus: "NOT_SUBMITTED",
    memberSince: "",
  });

  const [payoutData, setPayoutData] = useState<PayoutProfileData>({
    payoutMethod: "UPI",
    accountHolderName: "",
    upiId: "",
    bankAccountNumber: "",
    ifscCode: "",
    whatsapp: "",
  });

  const [stats, setStats] = useState<ActivityStats>({
    totalListed: 0,
    totalSold: 0,
    totalEarnings: 0,
    pendingPayouts: 0,
  });

  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [selectedCard, setSelectedCard] = useState<{
  item: OrderItem;
  serialNo: number;
} | null>(null);
const [revealSecrets, setRevealSecrets] = useState(false);
const [copiedField, setCopiedField] = useState<"CARD" | "PIN" | null>(null);

const handleOpenCardModal = (item: OrderItem, serialNo: number) => {
  setSelectedCard({ item, serialNo });
  setRevealSecrets(false);
  setCopiedField(null);
};

const handleCopyText = async (text: string, field: "CARD" | "PIN") => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  } catch {
    // ignore clipboard error
  }
};
  useEffect(() => {
    const loadAllProfileData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          setErrorMessage("Please login to view your profile.");
          setLoading(false);
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        // 1. Payout profile fetch
        const payoutRes = await fetch(`${API_BASE}/api/cards/payout-profile`, {
          headers,
        });

        if (payoutRes.ok) {
          const payoutJson = await payoutRes.json();
          const p = payoutJson?.data;
          if (p) {
            const method: PayoutMethod =
              String(p.payoutMethod || "UPI").toUpperCase() === "BANK"
                ? "BANK"
                : "UPI";

            setPayoutData({
              payoutMethod: method,
              accountHolderName:
                p.accountHolderName ??
                p.account_holder_name ??
                p.upi?.upiName ??
                p.upiName ??
                "",
              upiId: p.upi?.upiId ?? p.upiId ?? p.upi_id ?? "",
              bankAccountNumber:
                p.bank?.accountNumber ??
                p.bankAccountNumber ??
                p.account_number ??
                "",
              ifscCode: p.bank?.ifscCode ?? p.ifscCode ?? p.ifsc_code ?? "",
              whatsapp: p.whatsapp ?? p.whatsappNo ?? p.whatsapp_no ?? "",
            });
          }
        }

        // 2. User summary, activity & listed cards fetch
        const [meRes, listingsRes] = await Promise.allSettled([
          fetch(`${API_BASE}/api/auth/me`, { headers }),
          fetch(`${API_BASE}/api/cards/my-listings`, { headers }),
        ]);

        if (meRes.status === "fulfilled" && meRes.value.ok) {
          const meJson = await meRes.value.json();
          const u = meJson?.data || meJson?.user || meJson;
          if (u) {
            setUserInfo({
              name: u.name || u.fullName || "User",
              email: u.email || "",
              kycStatus:
                u.kycStatus === "VERIFIED" || u.kyc_verified
                  ? "VERIFIED"
                  : u.kycStatus === "PENDING"
                  ? "PENDING"
                  : "NOT_SUBMITTED",
              memberSince: u.createdAt
                ? new Date(u.createdAt).toLocaleDateString("en-IN")
                : "",
            });
          }
        }

        let hasActivityData = false;

        // 3. Listed gift cards fetch & map
        if (listingsRes.status === "fulfilled" && listingsRes.value.ok) {
          const listingsJson = await listingsRes.value.json();
          const rawList = Array.isArray(listingsJson)
            ? listingsJson
            : listingsJson?.data ||
              listingsJson?.cards ||
              listingsJson?.listings ||
              [];

          const formattedListings: OrderItem[] = rawList.map(
            (card: any, idx: number) => {
              const isSold = Boolean(card.is_sold ?? card.isSold);
              const rawStatus = String(card.status || "PENDING").toUpperCase();
              const resolvedStatus: OrderItem["status"] = isSold
                ? rawStatus === "PAID"
                  ? "PAID"
                  : "SOLD"
                : (rawStatus as OrderItem["status"]);

              return {
                id: String(card.id ?? idx),
                type: "SOLD",
                brand: card.brand || "Gift Card",
                cardnumber: String(card.card_number ?? ""),
                pin: String(card.pin ??""),
                amount: Number(card.price ??0),
                balance: Number(card.balance  ?? 0),
                expiryDate: card.expiry_date
                  ? new Date(card.expiry_date).toLocaleDateString("en-IN")
                  : "",
                isSold,
                status: resolvedStatus,
                date:
                  card.created_at || card.createdAt
                    ? new Date(
                        card.created_at || card.createdAt
                      ).toLocaleDateString("en-IN")
                    : "",
              };
            }
          );

          if (!hasActivityData) {
            setRecentOrders(formattedListings);

            const paidOrSold = formattedListings.filter(
              (c) => c.isSold || c.status === "PAID" || c.status === "SOLD"
            );
            const pendingCount = formattedListings.filter(
              (c) => !c.isSold && c.status === "PENDING"
            ).length;
            const totalEarned = paidOrSold.reduce(
              (sum, c) => sum + c.amount,
              0
            );

            setStats({
              totalListed: formattedListings.length,
              totalSold: paidOrSold.length,
              totalEarnings: totalEarned,
              pendingPayouts: pendingCount,
            });
          }
        }
      } catch (err) {
        console.error("Profile load error:", err);
        setErrorMessage("Could not load profile details.");
      } finally {
        setLoading(false);
      }
    };

    loadAllProfileData();
  }, []);

  const handleSavePayoutProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPayout(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(`${API_BASE}/api/cards/payout-profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          payoutMethod: payoutData.payoutMethod,
          accountHolderName: payoutData.accountHolderName.trim(),
          upiId: payoutData.upiId.trim(),
          bankAccountNumber: payoutData.bankAccountNumber.trim(),
          ifscCode: payoutData.ifscCode.trim().toUpperCase(),
          whatsapp: payoutData.whatsapp.trim(),
        }),
      });
      const text = await res.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text || `HTTP ${res.status}` };
      }

      if (!res.ok) {
        setErrorMessage(
          data?.message || `Failed to update payout profile (${res.status}).`
        );
        return;
      }

      setIsEditingPayout(false);
      setStatusMessage("Payout profile updated successfully.");
    } catch (err) {
      console.error("Save payout error:", err);
      setErrorMessage("Network error while saving payout profile.");
    } finally {
      setSavingPayout(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const filteredListings = recentOrders.filter((item) => {
    if (listingFilter === "PENDING") {
      return !item.isSold && item.status === "PENDING";
    }
    if (listingFilter === "SOLD_PAID") {
      return (
        item.isSold ||
        item.status === "SOLD" ||
        item.status === "PAID" ||
        item.status === "VERIFIED"
      );
    }
    if (listingFilter === "REJECTED") {
      return item.status === "REJECTED";
    }
    return true;
  });

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 text-sm text-slate-500">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* 1. Account & Identity Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">
              {userInfo.name || payoutData.accountHolderName || "My Profile"}
            </h1>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                userInfo.kycStatus === "VERIFIED"
                  ? "bg-emerald-100 text-emerald-700"
                  : userInfo.kycStatus === "PENDING"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              KYC: {userInfo.kycStatus.replace("_", " ")}
            </span>
          </div>
          {userInfo.email && (
            <p className="text-sm text-slate-500 mt-1">{userInfo.email}</p>
          )}
          {userInfo.memberSince && (
            <p className="text-xs text-slate-400 mt-0.5">
              Member since {userInfo.memberSince}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/sell"
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Sell Gift Card
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Logout
          </button>
        </div>
      </section>

      {statusMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {errorMessage}
        </div>
      )}

      {/* 2. Activity Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Listed
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {stats.totalListed}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Cards submitted</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Cards Sold
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1.5 tabular-nums">
            {stats.totalSold}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Completed / paid</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Earnings
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1.5 tabular-nums">
            ₹{stats.totalEarnings.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Settled payouts</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Pending Review
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-1.5 tabular-nums">
            {stats.pendingPayouts}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Awaiting verification</p>
        </div>
      </section>

      {/* Saved Payout Profile (Collapsible Header + View/Edit) */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all">
        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 ${
            showPayoutDetails || isEditingPayout ? "border-b border-slate-100 bg-slate-50/40" : "bg-white"
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-600/15">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900">
                  Saved Payout Profile
                </h2>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {payoutData.payoutMethod}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {showPayoutDetails || isEditingPayout
                  ? "Auto-fills on the Sell Gift Card page for faster payouts."
                  : "Click Show Details to view or edit your payout destination."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {!isEditingPayout && (
              <button
                type="button"
                onClick={() => {
                  setShowPayoutDetails(true);
                  setIsEditingPayout(true);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Edit Payout Details
              </button>
            )}

            {!isEditingPayout && (
              <button
                type="button"
                onClick={() => setShowPayoutDetails((prev) => !prev)}
                aria-expanded={showPayoutDetails}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/15 hover:bg-indigo-100/80 transition cursor-pointer"
              >
                <span>{showPayoutDetails ? "Hide Details" : "Show Details"}</span>
                <svg
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    showPayoutDetails ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {(showPayoutDetails || isEditingPayout) && (
          <div className="p-6">
            {!isEditingPayout ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Default Method
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block">
                    {payoutData.payoutMethod}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Account Holder Name
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block">
                    {payoutData.accountHolderName || "Not added"}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    UPI ID
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block font-mono text-xs sm:text-sm">
                    {maskAccountNumber(payoutData.upiId) || "Not added"}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    WhatsApp Number
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block tabular-nums">
                    {payoutData.whatsapp || "Not added"}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    Bank Account
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block font-mono text-xs sm:text-sm">
                    {maskAccountNumber(payoutData.bankAccountNumber)}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                    IFSC Code
                  </span>
                  <span className="font-semibold text-slate-800 mt-1 block font-mono text-xs sm:text-sm">
                    {payoutData.ifscCode || "Not added"}
                  </span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSavePayoutProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Default Payout Method
                    </label>
                    <select
                      value={payoutData.payoutMethod}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          payoutMethod: e.target.value === "BANK" ? "BANK" : "UPI",
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    >
                      <option value="UPI">UPI Transfer</option>
                      <option value="BANK">Bank Account</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Account Holder Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={payoutData.accountHolderName}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          accountHolderName: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={payoutData.upiId}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          upiId: e.target.value,
                        }))
                      }
                      placeholder="username@upi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={payoutData.whatsapp}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          whatsapp: e.target.value,
                        }))
                      }
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Bank Account Number
                    </label>
                    <input
                      type="text"
                      value={payoutData.bankAccountNumber}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          bankAccountNumber: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      value={payoutData.ifscCode}
                      onChange={(e) =>
                        setPayoutData((prev) => ({
                          ...prev,
                          ifscCode: e.target.value.toUpperCase(),
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={savingPayout}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                  >
                    {savingPayout ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingPayout(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>
      {/* 4. My Listings & Recent Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              My Listings & Recent Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredListings.length} of {recentOrders.length} gift card listings
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-100/90 p-1">
            {(
              [
                {
                  key: "ALL",
                  label: "All",
                  count: recentOrders.length,
                },
                {
                  key: "PENDING",
                  label: "Pending",
                  count: recentOrders.filter((c) => !c.isSold && c.status === "PENDING")
                    .length,
                },
                {
                  key: "SOLD_PAID",
                  label: "Sold / Paid",
                  count: recentOrders.filter(
                    (c) =>
                      c.isSold ||
                      c.status === "SOLD" ||
                      c.status === "PAID" ||
                      c.status === "VERIFIED"
                  ).length,
                },
                {
                  key: "REJECTED",
                  label: "Rejected",
                  count: recentOrders.filter((c) => c.status === "REJECTED").length,
                },
              ] as const
            ).map((tab) => {
              const active = listingFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setListingFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white shadow-2xs"
                      : "text-slate-700 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white text-indigo-700"
                        : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-8 px-4 text-center">
            <p className="text-sm font-medium text-slate-600">
              {recentOrders.length === 0
                ? "No recent gift card activity found yet."
                : "No listings found for this filter."}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Cards you list for sale will appear here with their live status and payout details.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredListings.map((item, index) => {
              const isPositive =
                item.status === "PAID" ||
                item.status === "VERIFIED" ||
                item.status === "SOLD";
              const isRejected = item.status === "REJECTED";

              const accentBorder = isPositive
                ? "border-l-4 border-l-emerald-500"
                : isRejected
                ? "border-l-4 border-l-rose-500"
                : "border-l-4 border-l-amber-400";

              const badgeStyle =
                item.status === "PAID" || item.status === "VERIFIED"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                  : item.status === "SOLD"
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20"
                  : isRejected
                  ? "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";

              return (
                <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenCardModal(item, index + 1)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleOpenCardModal(item, index + 1);
                      }
                    }}
                    className={`cursor-pointer rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 transition-all hover:bg-white hover:border-indigo-300 hover:shadow-sm ${accentBorder}`}
                  >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold tracking-tight text-slate-900">
                          {item.brand}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          #{index + 1}
                        </span>
                        {item.isSold && (
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-blue-700 ring-1 ring-blue-600/20">
                            IS SOLD
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        {item.date && (
                          <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200/80">
                            Listed:{" "}
                            <strong className="font-semibold text-slate-800">
                              {item.date}
                            </strong>
                          </span>
                        )}
                        {item.expiryDate && (
                          <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200/80">
                            Expiry:{" "}
                            <strong className="font-semibold text-slate-800">
                              {item.expiryDate}
                            </strong>
                          </span>
                        )}
                        {typeof item.balance === "number" && (
                          <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200/80">
                            Card Value:{" "}
                            <strong className="font-semibold text-slate-800 tabular-nums">
                              ₹{item.balance.toLocaleString("en-IN")}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right: Payout Amount & Status Badge */}
                    <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Payout
                        </p>
                        <p className="text-lg font-bold text-slate-900 tabular-nums">
                          ₹{Number(item.amount).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <span
                        className={`mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${badgeStyle}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                  {/* Card Credentials Inspection Modal */}
{selectedCard && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    onClick={() => setSelectedCard(null)}
  >
    <div
      className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Modal Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-bold text-slate-900">
              {selectedCard.item.brand}
            </h3>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
              #{selectedCard.serialNo}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-600/20">
              {selectedCard.item.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Verify your submitted card number & PIN.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCard(null)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
          aria-label="Close modal"
        >
          ✕
        </button>
      </div>

      {/* Card Number & PIN Box */}
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Card Number
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealSecrets((prev) => !prev)}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {revealSecrets ? "Hide" : "Show"}
              </button>
              {selectedCard.item.cardnumber && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(selectedCard.item.cardnumber || "", "CARD")
                  }
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copiedField === "CARD" ? "Copied!" : "Copy"}
                </button>
              )}
            </div>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tracking-wider text-slate-900 break-all">
            {selectedCard.item.cardnumber
              ? revealSecrets
                ? selectedCard.item.cardnumber
                : "•".repeat(Math.min(selectedCard.item.cardnumber.length, 16))
              : "Not available"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Card PIN
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealSecrets((prev) => !prev)}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {revealSecrets ? "Hide" : "Show"}
              </button>
              {selectedCard.item.pin && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(selectedCard.item.pin || "", "PIN")
                  }
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copiedField === "PIN" ? "Copied!" : "Copy"}
                </button>
              )}
            </div>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tracking-wider text-slate-900 break-all">
            {selectedCard.item.pin
              ? revealSecrets
                ? selectedCard.item.pin
                : "•".repeat(Math.min(selectedCard.item.pin.length, 6))
              : "Not available"}
          </p>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs border border-slate-100">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase">
            Card Value
          </span>
          <strong className="text-slate-800 tabular-nums">
            ₹{Number(selectedCard.item.balance ?? selectedCard.item.amount).toLocaleString("en-IN")}
          </strong>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase">
            Payout
          </span>
          <strong className="text-slate-800 tabular-nums">
            ₹{Number(selectedCard.item.amount).toLocaleString("en-IN")}
          </strong>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase">
            Expiry
          </span>
          <strong className="text-slate-800">
            {selectedCard.item.expiryDate || "N/A"}
          </strong>
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => setSelectedCard(null)}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}