// app/privacy/page.tsx
'use client';
import Link from 'next/link';
import { Lock, ShieldCheck, EyeOff, Database, CheckCircle2, HelpCircle } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
    
      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex p-3 bg-indigo-600/10 text-indigo-600 rounded-2xl mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-slate-600 text-sm mt-3 max-w-xl mx-auto">
            Your privacy and financial security are our top priorities. Learn how GiftKart collects, encrypts, and protects your personal data.
          </p>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
            Last Updated: November 2026
          </p>
        </div>

        {/* Quick Highlights / Trust Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">AES-256 Encryption</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Gift card codes and KYC records are fully encrypted.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
              <EyeOff className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">No Data Selling</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">We never rent or sell your personal info to third parties.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Strict Access Control</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Data is used strictly for payout and fraud prevention.</p>
            </div>
          </div>
        </div>

        {/* Privacy Content Container */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8 mb-12 text-slate-700 text-sm leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">1.</span> Information We Collect
            </h2>
            <p>
              To provide seamless gift card trading and instant payouts, GiftKart collects only the essential information required to verify your identity and process transactions:
            </p>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Account Details:</strong> Your full name, email address, and active WhatsApp/mobile number for transaction alerts and support.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Payout Details:</strong> Your UPI ID or Bank Account details (Account Number, IFSC Code, and Account Holder Name) to transfer your earnings.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>KYC Verification Data:</strong> Government-issued ID details (Aadhaar/PAN) solely for transactions of <strong>₹5,000 or above</strong> to comply with anti-fraud regulations.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">2.</span> How We Use Your Information
            </h2>
            <p>
              Your data is strictly utilized to operate and secure the GiftKart marketplace:
            </p>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>To validate submitted gift card codes and disburse brand-wise payouts accurately.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>To verify that the bank account or UPI holder name matches your registered profile, preventing unauthorized third-party withdrawals.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>To detect suspicious activity, prevent carding fraud, and send real-time order status notifications.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">3.</span> Data Security & Encryption
            </h2>
            <p>
              We employ industry-standard security measures, including <strong>AES-256 bit encryption</strong> and secure HTTPS/TLS protocols, to protect your sensitive gift card codes, PINs, and personal records against unauthorized access, alteration, or disclosure.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">4.</span> Third-Party Sharing & Disclosure
            </h2>
            <p>
              GiftKart does <strong>not</strong> sell, trade, or rent your personal identification information to marketers or third parties. Information is shared only with trusted banking/payment gateway partners required to complete your UPI/IMPS/NEFT transfers, or when mandated by Indian law enforcement and regulatory authorities during fraud investigations.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">5.</span> Your Privacy Rights
            </h2>
            <p>
              You have the right to review, update, or request the deletion of your personal profile information at any time via your account dashboard or by contacting our support team. Please note that transaction logs and KYC records may be retained for a statutory period as required under Indian financial compliance laws.
            </p>
          </section>

        </div>

        {/* Support Callout */}
        <div className="bg-slate-900 rounded-3xl p-8 text-white text-center space-y-4 shadow-xl border border-slate-800">
          <div className="w-12 h-12 bg-indigo-600/30 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Concerns about your data privacy?</h3>
          <p className="text-slate-300 text-xs max-w-md mx-auto">
            If you have any questions about how your data is handled or wish to request a data update, reach out to our team anytime.
          </p>
          <div className="pt-2">
            <Link 
              href="/support" 
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition"
            >
              Contact Privacy Support →
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}