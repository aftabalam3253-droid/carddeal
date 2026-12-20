import Link from 'next/link';
import { ShieldCheck, Lock, Headphones, RefreshCw, Info } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800 font-sans mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Trust Badges Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-slate-800 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start space-x-3">
            <div className="p-3 bg-blue-600/10 text-blue-400 rounded-xl border border-blue-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">100% Secure Transactions</h4>
              <p className="text-sm text-slate-400">Encrypted data &amp; code protection</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start space-x-3">
            <div className="p-3 bg-emerald-600/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Fast Payouts</h4>
              <p className="text-sm text-slate-400">Direct to UPI or Bank Account</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start space-x-3">
            <div className="p-3 bg-purple-600/10 text-purple-400 rounded-xl border border-purple-500/20">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">24/7 Support</h4>
              <p className="text-sm text-slate-400">Always here to help you out</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center space-x-2">
              <span className="text-2xl font-bold text-white tracking-wide">
                Card<span className="text-blue-500">Deal</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Buy discounted gift cards or turn your unused gift cards into instant bank cash securely. Fast, transparent, and trusted gift card exchange.
            </p>
            <div className="inline-flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-950/60 py-1.5 px-3 rounded-full border border-emerald-800/60">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>AES-256 Bit Secure Encryption</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link href="/buy" className="hover:text-blue-400 transition-colors">Buy Gift Cards</Link>
              </li>
              <li>
                <Link href="/sell" className="hover:text-blue-400 transition-colors">Sell Gift Card</Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-blue-400 transition-colors">How It Works</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-400 transition-colors">My Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Support &amp; Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/faq" className="hover:text-blue-400 transition-colors">FAQs &amp; Help</Link>
              </li>
              <li>
                <Link href="/kyc-policy" className="hover:text-blue-400 transition-colors">KYC &amp; Anti-Fraud Policy</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-400 transition-colors">Terms of Service</Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-blue-400 transition-colors">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-400 transition-colors">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Security Notice */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Security Notice</h4>
            <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Please double-check your gift card number and PIN before submitting. High-value transactions (₹5,000+) require mandatory KYC verification to prevent fraud and ensure safe settlements.
              </p>
            </div>
          </div>

        </div>

        {/* Trademark & Non-Affiliation Disclaimer */}
        <div className="py-4 px-4 mb-6 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <p>
            <strong className="text-slate-300 font-medium">Disclaimer:</strong> All brand names, logos, and trademarks not owned by{' '}
            <span className="text-slate-200 font-medium">CardDeal</span> are the property of their respective owners.{' '}
            <span className="text-slate-200 font-medium">CardDeal</span> is an independent gift card marketplace and is not affiliated with, sponsored by, or endorsed by any gift card retail merchant.
          </p>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 CardDeal. All rights reserved.</p>
          <div className="flex items-center space-x-4 text-slate-400">
            <span>Secure Payments via UPI &amp; Bank Transfer</span>
          </div>
        </div>

      </div>
    </footer>
  );
}