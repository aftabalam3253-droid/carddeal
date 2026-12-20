// app/terms/page.tsx
'use client';
import Link from 'next/link';
import { Scale, ShieldCheck, FileText, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      
      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex p-3 bg-indigo-600/10 text-indigo-600 rounded-2xl mb-4">
            <Scale className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-slate-600 text-sm mt-3 max-w-xl mx-auto">
            Please read these terms and conditions carefully before using GiftKart to buy or sell gift cards.
          </p>
        </div>

        {/* Quick Highlights / Trust Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Secure Trading</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Escrow-backed transactions for absolute safety.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Transparent Payouts</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Brand-wise clear timelines and zero hidden fees.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Compliance</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Mandatory KYC for high-value trades above ₹5,000.</p>
            </div>
          </div>
        </div>

        {/* Terms Content Container */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8 mb-12 text-slate-700 text-sm leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">1.</span> Acceptance of Terms
            </h2>
            <p>
              Welcome to <strong>GiftKart</strong>. By accessing our website, creating an account, or trading gift cards, you agree to be bound by these Terms of Service, our Privacy Policy, and KYC/Anti-Fraud guidelines. If you do not agree with any part of these terms, please refrain from using our platform.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">2.</span> User Eligibility & Accounts
            </h2>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>You must be at least 18 years of age and legally competent to enter into financial transactions in India.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>You are responsible for maintaining the confidentiality of your account credentials and registered mobile/WhatsApp number.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">3.</span> Gift Card Submission & Payout Terms
            </h2>
            <p>
              When selling gift cards on GiftKart, you warrant that you are the lawful owner of the voucher and that it has been acquired legally.
            </p>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Payout Timelines:</strong> Payout times are brand-specific and clearly displayed upon selection. Most valid cards are processed within 15–30 minutes post-verification.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Bank/UPI Matching:</strong> Payouts will only be transferred to bank accounts or UPI IDs matching the verified user profile name. Third-party payouts are strictly restricted.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">4.</span> KYC & Anti-Fraud Compliance
            </h2>
            <p>
              To prevent financial fraud and carding activities:
            </p>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Mandatory KYC verification (Aadhaar/PAN) is required for cumulative or individual transactions exceeding <strong>₹5,000</strong>.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Submitting invalid, already redeemed, or fraudulently obtained codes will lead to immediate account termination and potential legal reporting.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">5.</span> Limitation of Liability
            </h2>
            <p>
              GiftKart acts as an intermediary marketplace. We are not affiliated with the issuing brands of the gift cards sold on our platform. All trademarks and brand logos belong to their respective owners. GiftKart shall not be held liable for any indirect or consequential loss arising from system downtimes or delayed third-party banking transfers.
            </p>
          </section>

        </div>

        {/* Support Callout */}
        <div className="bg-slate-900 rounded-3xl p-8 text-white text-center space-y-4 shadow-xl border border-slate-800">
          <div className="w-12 h-12 bg-indigo-600/30 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Have questions about our terms?</h3>
          <p className="text-slate-300 text-xs max-w-md mx-auto">
            If you need further clarification on any of our policies, our support team is available to assist you.
          </p>
          <div className="pt-2">
            <Link 
              href="/support" 
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition"
            >
              Contact Support →
            </Link>
          </div>
        </div>

      </main>

    </div>
  );
}