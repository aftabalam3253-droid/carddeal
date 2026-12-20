'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Zap, ShieldCheck, CheckCircle2, Clock, Info, AlertCircle } from 'lucide-react';

interface Brand {
  id?: number;
  name: string;
  is_popular?: boolean;
  commission_rate?: number;
  payout_time?: string;
}

export default function HomePage() {
  const router = useRouter();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [cardValue, setCardValue] = useState('');
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [error, setError] = useState('');

  // 1. Fetch Brands dynamically from Database API
 useEffect(() => {
  const fetchBrandsFromDB = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/cards/brands'
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch brands"
        );
      }

      if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid brands API response");
      }
      setBrands(result.data);
    } catch (err) {
      console.error("Error fetching brands:", err);
    }
  };

  fetchBrandsFromDB();
}, []);
  const getBrandFee = (brandName: string, dbObj?: Brand) => {
    if (dbObj?.commission_rate !== undefined && dbObj.commission_rate !== null) {
      return Number(dbObj.commission_rate);
    }
    return 13;
  };

  const currentBrandObj = brands.find(b => b.name === selectedBrand);
  const activeFeePercent = selectedBrand ? getBrandFee(selectedBrand, currentBrandObj) : 0;
  const activePayoutTime = currentBrandObj?.payout_time || '15-30 Minutes';
  
  const expectedPayout = cardValue && Number(cardValue) > 0 && selectedBrand
    ? Math.round(Number(cardValue) * (1 - activeFeePercent / 100))
    : 0;

  // 2. Validation & Routing to Sell Page with Auto-fill data
  const handleQuickSell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrand) {
      setError('Please select a brand first.');
      return;
    }
    if (!cardValue || Number(cardValue) <= 0) {
      setError('Please enter a valid gift card value.');
      return;
    }
    setError('');
    router.push(`/sell?brand=${encodeURIComponent(selectedBrand)}&balance=${cardValue}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col relative">

      {/* MAIN CONTENT */}
      <main className="flex-1">
        
        {/* HERO SECTION */}
        <section className="pt-10 pb-6 px-4 max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            Buy & Sell Gift Cards
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-3 max-w-md mx-auto">
            Sell your unused gift cards or buy available brand vouchers securely with brand-wise fast payouts.
          </p>
        </section>

        {/* INSTANT SELL WIDGET */}
        <section className="px-4 max-w-4xl mx-auto mb-12">
          <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
            
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  Sell Gift Cards Instantly
                </h2>
                <p className="text-slate-300 text-xs mt-1">
                  Brand-wise transparent payouts. Validated cards get paid within the specified time.
                </p>
              </div>
              <span className="bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Varies by Brand
              </span>
            </div>

            {/* Validation Error Banner */}
            {error && (
              <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/50 rounded-xl flex items-center space-x-2 text-rose-300 text-xs font-bold animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleQuickSell} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end bg-slate-800 p-4 rounded-2xl border border-slate-700">
              
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Select Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => { setSelectedBrand(e.target.value); setError(''); }}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded-xl px-3 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="" disabled>-- Select Brand --</option>
                  {brands.map((b, idx) => {
                    const rate = getBrandFee(b.name, b);
                    return (
                      <option key={idx} value={b.name}>
                        {b.name} — ({rate}% Fee) {b.payout_time ? `| ⏱️ ${b.payout_time}` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Enter Card Value (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2000"
                  value={cardValue}
                  onChange={(e) => { setCardValue(e.target.value); setError(''); }}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase text-emerald-400 mb-1.5 flex justify-between">
                  <span>Expected Payout:</span>
                  <span className="font-extrabold text-white text-xs">₹{expectedPayout}</span>
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-2 rounded-xl shadow-md text-xs transition flex items-center justify-center space-x-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Sell Now</span>
                  <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300 shrink-0" />
                </button>
              </div>

            </form>

            {/* LIVE PAYOUT TIME BADGE FOR SELECTED BRAND */}
            <div className="mt-4 bg-slate-800/50 border border-slate-700/60 rounded-2xl p-3 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center space-x-2">
                <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  {selectedBrand ? (
                    <>Estimated Payout Time for <strong className="text-white">{selectedBrand}</strong>:</>
                  ) : (
                    <span className="text-amber-400 font-semibold">Please select a brand above to check payout time</span>
                  )}
                </span>
              </div>
              {selectedBrand && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold px-3 py-1 rounded-xl text-[11px]">
                  ⚡ {activePayoutTime} after verification
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 pt-4 mt-4 border-t border-slate-800">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                <span>Brand-Wise Fast UPI Transfer</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Secure Escrow</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>No Hidden Charges</span>
              </div>
            </div>

          </div>
        </section>
        

        {/* 2. How Selling Works (3 Simple Steps) */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Simple & Secure Process
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                How Selling Gift Cards Works
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Direct UPI or Bank transfer once card details are verified.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
                01
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Select Brand & Value
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Choose your gift card brand, check live fee & payout time, and see your instant payout Estimated.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
                02
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Submit Encrypted Details
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Enter card number, PIN, and expiry safely. Your credentials are encrypted and only visible for Verification.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
                03
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Receive Fast Payout
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Once verified, get paid directly via your saved UPI ID or Bank Account and track status in My Listings.
              </p>
            </div>
          </div>
        </section>
        {/* POPULAR BRANDS SECTION */}
        <section className="px-4 max-w-6xl mx-auto mb-10">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Popular Brands & Payout Times
              </h2>
              <p className="text-xs text-slate-500">
                Tap any brand to estimate payout or sell faster
              </p>
            </div>

            <Link
              href="/brands"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {brands.length > 0 ? (
              brands.filter(b => b.is_popular).slice(0, 5).map((brand, idx) => {
                const bRate = getBrandFee(brand.name, brand);
                const bTime = brand.payout_time || '15-30 Mins';
                return (
                  <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-center space-y-2 hover:shadow-sm transition flex flex-col justify-between">
                    <div>
                      <div className="h-8 flex items-center justify-center font-bold text-slate-800 text-base">{brand.name}</div>
                      <span className="inline-block text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full mt-1">
                        Fee: {bRate}%
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-emerald-600 bg-emerald-50 py-1 px-2 rounded-xl mt-2">
                      ⏱️ {bTime}
                    </div>
                  </div>
                );
              })
            ) : (
              ['Amazon', 'Flipkart', 'Google Play', 'Myntra', 'Zomato'].map((b, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-center space-y-2">
                  <div className="h-8 flex items-center justify-center font-bold text-slate-800 text-base">{b}</div>
                  <span className="inline-block text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full mt-1">Fee: 13%</span>
                  <div className="text-[10px] font-bold text-emerald-600 bg-emerald-50 py-1 px-2 rounded-xl mt-2">⏱️ 15 Mins</div>
                </div>
              ))
            )}
          </div>
        </section>
        {/* SELLER TIPS & QUICK FAQ (SELL FOCUS) */}
        <section className="px-4 max-w-6xl mx-auto mb-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Avoid Rejection Checklist */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Faster Verification
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Tips to Avoid Card Rejection
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Double-check these points before submitting your card so payouts aren&apos;t delayed.
            </p>

            <ul className="mt-4 space-y-3 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                  ✓
                </span>
                <span>
                  <strong>Check Validity & Balance:</strong> Ensure the gift card is active, unexpired, and has the exact balance you enter.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                  ✓
                </span>
                <span>
                  <strong>Exact Card No &amp; PIN:</strong> Avoid extra spaces or missing digits. You can inspect your submitted card &amp; PIN anytime in Dashboard.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                  ✓
                </span>
                <span>
                  <strong>Keep Payout Profile Ready:</strong> Save your preferred UPI ID or Bank details in your profile for quick settlement.
                </span>
              </li>
            </ul>
          </div>

          {/* Right: Quick Selling FAQs */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Quick Answers
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Selling Gift Cards — FAQ
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Common questions from sellers before listing a card.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <p className="font-bold text-slate-900">
                  How fast do I get paid after selling?
                </p>
                <p className="text-slate-600 mt-1">
                  Most brands are processed within 15–30 minutes after verification, while a few categories can take up to 1–2 hours.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <p className="font-bold text-slate-900">
                  What if my card gets marked as Rejected?
                </p>
                <p className="text-slate-600 mt-1">
                  Open your Dashboard, click on the card under My Listings, and verify your card number and PIN. Need help? Visit{" "}
                  <Link href="/support" className="font-semibold text-indigo-600 hover:underline">
                    Support
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}