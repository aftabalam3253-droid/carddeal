// app/kyc-policy/page.tsx
'use client';
import Link from 'next/link';
import { ShieldCheck, Lock, AlertTriangle, FileText, CheckCircle2, HelpCircle } from 'lucide-react';

export default function KYCFraudPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex p-3 bg-indigo-600/10 text-indigo-600 rounded-2xl mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            KYC & Anti-Fraud Policy
          </h1>
          <p className="text-slate-600 text-sm mt-3 max-w-xl mx-auto">
            GiftKart is committed to providing a safe, transparent, and legally compliant marketplace for trading gift cards securely.
          </p>
        </div>

        {/* Quick Highlights / Trust Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">AES-256 Encryption</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Your data and documents are stored with bank-grade security.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Mandatory KYC</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Required for high-value transactions above ₹5,000.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start space-x-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900 mb-1">Zero Tolerance</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">Strict measures against fraudulent or stolen cards.</p>
            </div>
          </div>
        </div>

        {/* Policy Content Container */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8 mb-12 text-slate-700 text-sm leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">1.</span> Introduction & Purpose
            </h2>
            <p>
              At GiftKart, we maintain a robust security-first environment to protect honest sellers, buyers, and financial institutions from fraudulent activities, money laundering, and unauthorized card usage (carding). This policy outlines our Know Your Customer (KYC) guidelines and anti-fraud protocols.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">2.</span> KYC Verification Thresholds
            </h2>
            <p>
              To ensure compliance and prevent financial crimes, verification standards are applied based on transaction volume:
            </p>
            <ul className="space-y-2.5 pl-2">
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Standard Transactions (Under ₹5,000):</strong> Basic account signup, active WhatsApp/Email verification, and valid UPI/Bank account binding.</span>
              </li>
              <li className="flex items-start gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>High-Value Transactions (₹5,000 and Above):</strong> Mandatory government ID verification (Aadhaar or PAN Card) along with a quick identity match before payout processing.</span>
              </li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">3.</span> Anti-Fraud & Carding Prevention
            </h2>
            <p>
              Our automated risk-scoring system monitors submissions in real-time. The following actions result in immediate account suspension, funds withholding, and reporting to law enforcement authorities:
            </p>
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2 text-rose-900 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Prohibited Activities:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-rose-800 pl-2">
                <li>Submitting stolen, cracked, or fraudulently acquired gift card codes.</li>
                <li>Using third-party bank accounts or mismatched UPI IDs that do not belong to the verified seller.</li>
                <li>Attempting multiple transactions with invalid or already-redeemed vouchers.</li>
              </ul>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">4.</span> Data Privacy & Protection
            </h2>
            <p>
              All KYC documents and personal identifiers submitted by users are encrypted and stored securely. We strictly adhere to privacy standards and do not rent, sell, or share your sensitive information with third-party entities except when required by legal or regulatory authorities.
            </p>
          </section>

        </div>

        {/* Support Callout */}
        <div className="bg-slate-900 rounded-3xl p-8 text-white text-center space-y-4 shadow-xl border border-slate-800">
          <div className="w-12 h-12 bg-indigo-600/30 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Have questions regarding your KYC?</h3>
          <p className="text-slate-300 text-xs max-w-md mx-auto">
            If your verification is pending or you need assistance with document submission, our support team is available 9am to 9pm.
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