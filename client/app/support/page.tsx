'use client';
import Link from 'next/link';
import { ArrowLeft, MessageSquare, Mail, ShieldCheck, Clock, HelpCircle } from 'lucide-react';

export default function SupportPage() {
  const WHATSAPP_NUMBER = '9341637063'; // Apne Support WhatsApp number se replace karein

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 mb-6 cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden p-6 sm:p-10">
          
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Seller Help Desk 9am to 9pm 🎧</h1>
            <p className="text-sm text-slate-500 mt-2">
              Have issues with gift card listing, verification, or bank payouts? We are here to help!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            {/* WhatsApp Support Option */}
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center mb-4 shadow-md">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Instant WhatsApp Support</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Connect directly with our payout team on WhatsApp for instant assistance.
                </p>
              </div>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi,%20I%20need%20help%20with%20my%20Gift%20Card%20listing`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-xs text-center transition shadow-md flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>

            {/* Email Support Option */}
            <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center mb-4 shadow-md">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Email Support Desk</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  For official inquiries, dispute resolutions, and payout history statements.
                </p>
              </div>
              <a
                href="mailto:aftabalam.3253@gmail.com"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs text-center transition shadow-md flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" /> Send Email
              </a>
            </div>
          </div>

          {/* Support Resolution Commitments */}
          <div className="border-t border-slate-100 pt-6">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-4">Resolution Response Times</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <Clock className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                <span><strong>Payout Queries:</strong><br />6 - 12 Hours</span>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span><strong>Card Verification:</strong><br />Instant / Max 12 Hours</span>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <HelpCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span><strong>General Queries:</strong><br />9am to 9pm</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}