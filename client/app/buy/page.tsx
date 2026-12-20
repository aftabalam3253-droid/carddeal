"use client";

import React, { useEffect, useMemo, useState } from "react";

interface BuyCardItem {
  id: string;
  brand: string;
  balance: number; // Original Card Value (e.g. 1000)
  sellingPrice: number; // Buyer Price (e.g. 920)
  expiryDate: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BuyGiftCardsPage() {
  const [cards, setCards] = useState<BuyCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [sortBy, setSortBy] = useState<"DISCOUNT" | "PRICE_LOW">("DISCOUNT");

  // Brands fetched from backend for Request Modal
  const [brandOptions, setBrandOptions] = useState<string[]>([]);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [isOtherBrand, setIsOtherBrand] = useState(false);

  // Card Request Modal States
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [reqBrand, setReqBrand] = useState("");
  const [reqValue, setReqValue] = useState("");
  const [reqContact, setReqContact] = useState("");
  const [reqNotes, setReqNotes] = useState("");
  const [submittingReq, setSubmittingReq] = useState(false);
  const [reqSuccess, setReqSuccess] = useState<string | null>(null);
  const [reqError, setReqError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadAvailableCards = async () => {
      try {
        setLoading(true);
        const endpoints = [
          `${API_BASE}/api/cards`,
        ];

        for (const url of endpoints) {
          try {
            const res = await fetch(url);
            if (!res.ok) continue;

            const json = await res.json();
            const rawList = Array.isArray(json)
              ? json
              : json?.cards || json?.data || [];

            if (!Array.isArray(rawList)) continue;

            const normalized: BuyCardItem[] = rawList
              .filter((c: any) => {
                const status = String(c.status || "").toUpperCase();
                const isSold = Boolean(c.is_sold ?? c.isSold ?? false);
                return (
                  !isSold &&
                  (status === "VERIFIED" ||
                    status === "APPROVED" ||
                    status === "AVAILABLE" ||
                    status === "")
                );
              })
              .map((c: any, idx: number) => ({
                id: String(c.id ?? idx),
                brand: c.brand || c.brand_name || "Gift Card",
                balance: Number(c.balance ?? c.card_value ?? c.price ?? 0),
                sellingPrice: Number(
                  c.selling_price ?? c.sellingPrice ?? c.price ?? c.balance ?? 0
                ),
                expiryDate: c.expiry_date
                  ? new Date(c.expiry_date).toLocaleDateString("en-IN")
                  : c.expiryDate || "",
              }));

            if (active) {
              setCards(normalized);
            }
            break;
          } catch {
            // Try next endpoint
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const loadBrandOptions = async () => {
      try {
        setLoadingBrands(true);
        const endpoints = [
          `${API_BASE}/api/cards/brands`,
        ];

        for (const url of endpoints) {
          try {
            const res = await fetch(url);
            if (!res.ok) continue;

            const json = await res.json();
            const rawList = Array.isArray(json)
              ? json
              : json?.brands || json?.data || [];

            if (!Array.isArray(rawList)) continue;

            const names = Array.from(
              new Set(
                rawList
                  .map((b: any) =>
                    typeof b === "string"
                      ? b.trim()
                      : String(b?.name || b?.brand_name || "").trim()
                  )
                  .filter(Boolean)
              )
            );

            if (active && names.length > 0) {
              setBrandOptions(names);
            }
            break;
          } catch {
            // Try next endpoint
          }
        }
      } finally {
        if (active) {
          setLoadingBrands(false);
        }
      }
    };

    loadAvailableCards();
    loadBrandOptions();

    return () => {
      active = false;
    };
  }, []);

  const brands = useMemo(() => {
    const fromCards = cards.map((c) => c.brand);
    const merged = Array.from(new Set([...brandOptions, ...fromCards]));
    return ["ALL", ...merged];
  }, [cards, brandOptions]);

  const filteredCards = useMemo(() => {
    return cards
      .filter((c) => {
        const matchesBrand =
          selectedBrand === "ALL" || c.brand === selectedBrand;
        const matchesSearch = c.brand
          .toLowerCase()
          .includes(search.trim().toLowerCase());
        return matchesBrand && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "PRICE_LOW") return a.sellingPrice - b.sellingPrice;
        const discA = (a.balance - a.sellingPrice) / (a.balance || 1);
        const discB = (b.balance - b.sellingPrice) / (b.balance || 1);
        return discB - discA;
      });
  }, [cards, search, selectedBrand, sortBy]);

  const openRequestModal = () => {
    const initial =
      search.trim() ||
      (selectedBrand !== "ALL" ? selectedBrand : brandOptions[0] || "");

    const matched = brandOptions.find(
      (b) => b.toLowerCase() === initial.toLowerCase()
    );

    if (matched) {
      setReqBrand(matched);
      setIsOtherBrand(false);
    } else if (brandOptions.length > 0 && !initial) {
      setReqBrand(brandOptions[0]);
      setIsOtherBrand(false);
    } else {
      setReqBrand(initial);
      setIsOtherBrand(brandOptions.length === 0 || Boolean(initial));
    }

    setReqSuccess(null);
    setReqError(null);
    setIsRequestOpen(true);
  };

  const handleCardRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError(null);
    setReqSuccess(null);

    const numericValue = Number(reqValue);
    if (!reqBrand.trim()) {
      setReqError("Please select or enter a brand name.");
      return;
    }
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setReqError("Please enter a valid desired card value.");
      return;
    }

    try {
      setSubmittingReq(true);
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const res = await fetch(`${API_BASE}/api/cards/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          brand: reqBrand.trim(),
          desired_value: numericValue,
          contact_info: reqContact.trim() || undefined,
          notes: reqNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to submit request.");
      }

      setReqSuccess(
        data?.message ||
          "Card request submitted! We will notify you once available."
      );
      setReqValue("");
      setReqNotes("");
    } catch (err: any) {
      setReqError(err?.message || "Something went wrong.");
    } finally {
      setSubmittingReq(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Verified Marketplace
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Buy Discounted Gift Cards
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Every listed voucher is verified before going live. Instant code reveal after payment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
            {filteredCards.length} Verified Cards Available
          </span>

          <button
            type="button"
            onClick={openRequestModal}
            className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
          >
            + Request Card
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search brand (Amazon, Flipkart...)"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />

        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        >
          {brands.map((b) => (
            <option key={b} value={b}>
              {b === "ALL" ? "All Brands" : b}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "DISCOUNT" | "PRICE_LOW")}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        >
          <option value="DISCOUNT">Sort: Highest Discount</option>
          <option value="PRICE_LOW">Sort: Lowest Price</option>
        </select>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading available gift cards...
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-12 px-4 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            No matching gift cards available right now
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            New verified vouchers are added regularly as sellers list cards. Need a specific brand or amount? Submit a request below.
          </p>
          <button
            type="button"
            onClick={openRequestModal}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
          >
            Request a Gift Card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card) => {
            const savings = Math.max(0, card.balance - card.sellingPrice);
            const discountPct =
              card.balance > 0 ? Math.round((savings / card.balance) * 100) : 0;

            return (
              <div
                key={card.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-indigo-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {card.brand}
                    </h2>
                    {discountPct > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      ₹{card.sellingPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      ₹{card.balance.toLocaleString("en-IN")}
                    </span>
                    {savings > 0 && (
                      <span className="text-xs font-semibold text-emerald-600">
                        Save ₹{savings.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2.5">
                    <span>Valid till: {card.expiryDate || "N/A"}</span>
                    <span className="font-semibold text-indigo-600">
                      Verified ✓
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
                >
                  Buy Now
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Request a Gift Card Modal */}
      {isRequestOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={() => setIsRequestOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Request a Gift Card
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a brand and enter the card value you are looking for.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRequestOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCardRequestSubmit}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Brand Name *
                </label>

                {brandOptions.length > 0 ? (
                  <>
                    <select
                      value={isOtherBrand ? "__OTHER__" : reqBrand}
                      disabled={loadingBrands}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "__OTHER__") {
                          setIsOtherBrand(true);
                          setReqBrand("");
                        } else {
                          setIsOtherBrand(false);
                          setReqBrand(val);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      required
                    >
                      <option value="" disabled>
                        {loadingBrands
                          ? "Loading brands..."
                          : "-- Select a Brand --"}
                      </option>
                      {brandOptions.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      <option value="__OTHER__">Other (Type brand name)</option>
                    </select>

                    {isOtherBrand && (
                      <input
                        type="text"
                        value={reqBrand}
                        onChange={(e) => setReqBrand(e.target.value)}
                        placeholder="Enter brand name manually"
                        className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                        required
                      />
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    value={reqBrand}
                    onChange={(e) => setReqBrand(e.target.value)}
                    placeholder={
                      loadingBrands
                        ? "Loading brands..."
                        : "e.g. Amazon, Flipkart, Swiggy"
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    required
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Desired Card Value (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={reqValue}
                  onChange={(e) => setReqValue(e.target.value)}
                  placeholder="e.g. 1000"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Phone or Email (for update)
                </label>
                <input
                  type="text"
                  value={reqContact}
                  onChange={(e) => setReqContact(e.target.value)}
                  placeholder="Optional if already logged in"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="e.g. Need before tonight or specific denomination"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {reqError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-700 font-medium">
                  {reqError}
                </p>
              )}

              {reqSuccess && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700 font-medium">
                  {reqSuccess}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRequestOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submittingReq}
                  className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {submittingReq ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}