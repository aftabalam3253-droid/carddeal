"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface BrandItem {
  id: string | number;
  name: string;
  commission_rate?: number | string;
  payout_time?: string;
  is_popular?: boolean;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AllBrandsPage() {
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadBrands = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);

        const res = await fetch(`${API_BASE}/api/cards/brands`);
        if (!res.ok) {
          throw new Error(`Failed to fetch brands (${res.status})`);
        }

        const json = await res.json();
        const list = Array.isArray(json)
          ? json
          : json?.data || json?.brands || [];

        const normalized: BrandItem[] = list.map((b: any, idx: number) => ({
          id: b.id ?? idx,
          name: b.name || b.brand_name || "Gift Card",
          commission_rate:
            b.commission_rate ?? b.fee ?? b.commissionRate ?? "",
          payout_time: b.payout_time ?? b.payoutTime ?? "Instant / Fast",
          is_popular: Boolean(b.is_popular ?? b.isPopular ?? false),
        }));

        if (active) {
          setBrands(normalized);
        }
      } catch (err: any) {
        console.error("Brands page load error:", err);
        if (active) {
          setErrorMessage(err?.message || "Could not load brands.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBrands();

    return () => {
      active = false;
    };
  }, []);

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <Link
            href="/"
            className="text-xs font-semibold text-indigo-600 hover:underline inline-block mb-1"
          >
            ← Back to Home
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            All Supported Gift Card Brands
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Check brand-wise payout fees and estimated payout times before selling.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search brand (e.g. Amazon, Flipkart)..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading all brands...
        </div>
      ) : errorMessage ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {errorMessage}
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 px-4 text-center">
          <p className="text-sm font-medium text-slate-600">
            No matching brands found.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Try another brand name or clear the search box.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredBrands.map((brand) => (
            <div
                key={brand.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 text-center shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm flex flex-col items-center justify-between gap-4"
                >
                <div className="w-full flex flex-col items-center space-y-2">
                    <h2 className="text-base font-bold text-slate-900 text-center">
                    {brand.name}
                    </h2>

                    {brand.is_popular && (
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-600/20">
                        Popular
                    </span>
                    )}

                    {brand.commission_rate !== "" && (
                    <p className="text-xs text-slate-500 text-center">
                        Fee:{" "}
                        <strong className="font-semibold text-slate-800">
                        {Number(brand.commission_rate)}%
                        </strong>
                    </p>
                    )}

                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/15">
                    {brand.payout_time}
                    </span>
                </div>

                <Link
                    href={`/sell?brand=${encodeURIComponent(brand.name)}`}
                    className="w-full text-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                >
                    Sell {brand.name} Card
                </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}