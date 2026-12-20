
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Menu,
  X,
  ChevronDown,
  PlusCircle,
  Home,
  Zap,
  Info,
  Phone,
  LayoutDashboard,
  ShieldCheck,
  WalletCards,
  UserRound
} from 'lucide-react';

interface UserProfile {
  id?: number;
  name?: string;
  email?: string;
  upi_id?: string;
  bank_acc_no?: string;
  kyc_status?: string;
}

export default function Header() {
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Fetch User Profile
  useEffect(() => {
    const fetchUserDataFromDB = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) return;

      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        const userId = parsedUser.id || parsedUser.userId;
        const token = localStorage.getItem('token');

        if (userId) {
          const response = await fetch(
            `http://localhost:5000/api/auth/profile/${userId}`,
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                ...(token
                  ? { Authorization: `Bearer ${token}` }
                  : {})
              }
            }
          );

          if (response.ok) {
            const dbUser = await response.json();

            if (dbUser) {
              setUser(dbUser);
              localStorage.setItem('user', JSON.stringify(dbUser));
            }
          } else {
            console.warn(
              'Could not fetch fresh profile, using cached user.'
            );
          }
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUserDataFromDB();
  }, []);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');

    setUser(null);
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);

    router.push('/login');
  };

  const firstLetter = user?.name
    ? user.name.charAt(0).toUpperCase()
    : 'U';

  const navLinks = [
    {
      name: 'Home',
      href: '/',
      icon: Home
    },
    {
      name: 'Sell Gift Cards',
      href: '/sell',
      icon: Zap
    },
    {
      name: 'How It Works',
      href: '/how-it-works',
      icon: Info
    },
    {
      name: 'Contact Us',
      href: '/support',
      icon: Phone
    }
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-sm">

      {/* MAIN HEADER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="h-[76px] flex items-center justify-between gap-4">

          {/* LEFT: LOGO */}
          <div className="flex items-center gap-3 shrink-0">

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
                <WalletCards className="w-6 h-6 text-white" />
              </div>

              <div className="flex flex-col leading-none">
                <span className="text-[23px] font-black tracking-[1.5px] text-slate-900">
                  CARDORA
                </span>

                <span className="text-[9px] font-bold tracking-[2px] text-indigo-600 mt-1">
                  SMART GIFT CARD MARKETPLACE
                </span>
              </div>
            </Link>
          </div>

          {/* CENTER: DESKTOP NAVIGATION */}
          <nav className="hidden lg:flex items-center gap-1">

            {navLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-all"
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}

          </nav>

          {/* RIGHT: USER PROFILE / AUTH */}
          <div className="flex items-center gap-3 shrink-0">

            {user ? (

              <div className="relative">

                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-2 transition"
                >
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    {firstLetter}
                  </div>

                  <div className="hidden sm:block text-left">
                    <p className="text-[11px] text-slate-400 font-medium">
                      Welcome back
                    </p>

                    <p className="text-xs font-bold text-slate-900 max-w-[110px] truncate">
                      {user.name || 'User'}
                    </p>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      isProfileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* PROFILE DROPDOWN */}
                {isProfileOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close profile menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setIsProfileOpen(false)}
                    />

                    <div className="absolute right-0 top-14 w-[290px] bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">

                      {/* Profile Header */}
                      <div className="p-5 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">

                        <div className="flex items-center gap-3">

                          <div className="w-12 h-12 rounded-xl bg-white/20 border border-white/20 flex items-center justify-center font-bold text-lg">
                            {firstLetter}
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-sm truncate">
                              {user.name || 'User'}
                            </p>

                            <p className="text-xs text-indigo-100 truncate mt-1">
                              {user.email || 'No email registered'}
                            </p>
                          </div>

                        </div>
                      </div>

                      {/* Account Details */}
                      <div className="p-4 space-y-3">

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" />
                            KYC Status
                          </span>

                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                            user.kyc_status?.toLowerCase() === 'verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}>
                            {user.kyc_status
                              ? user.kyc_status.toUpperCase()
                              : 'PENDING'}
                          </span>
                        </div>

                        <div className="border-t border-slate-100 pt-3">

                          <p className="text-[11px] text-slate-400 mb-1">
                            Payout UPI ID
                          </p>

                          {user.upi_id ? (
                            <p
                              className="text-xs font-bold text-indigo-700 truncate"
                              title={user.upi_id}
                            >
                              {user.upi_id}
                            </p>
                          ) : (
                            <Link
                              href="/dashboard/settings"
                              onClick={() => setIsProfileOpen(false)}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              Link UPI ID
                            </Link>
                          )}

                        </div>
                      </div>

                      {/* Dropdown Footer */}
                      <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">

                        <Link
                          href="/dashboard"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 text-xs font-bold text-indigo-700 hover:text-indigo-900"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>

                      </div>
                    </div>
                  </>
                )}

              </div>

            ) : (

              <div className="flex items-center gap-2">

                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-200 hover:shadow-lg transition-all"
                >
                  <UserRound className="w-4 h-4" />
                  Sign Up
                </Link>

              </div>

            )}

          </div>
        </div>
      </div>

      {/* MOBILE SIDEBAR */}
      {isMobileMenuOpen && (

        <div className="fixed inset-0 z-[60] lg:hidden">

          {/* Overlay */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          {/* Drawer */}
          <aside className="absolute left-0 top-0 bottom-0 w-[300px] max-w-[85%] bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">

            {/* Drawer Header */}
            <div className="p-5 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">

              <div className="flex items-center justify-between mb-6">

                <Link
                  href="/"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <WalletCards className="w-6 h-6" />
                  </div>

                  <div>
                    <p className="font-black text-lg tracking-wider">
                      CARDORA
                    </p>

                    <p className="text-[8px] tracking-[1.5px] text-indigo-100">
                      GIFT CARD MARKETPLACE
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={closeMobileMenu}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 transition"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>

              </div>

              {/* User Info */}
              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-xl bg-white text-indigo-700 flex items-center justify-center font-black text-lg shadow-md">
                  {user ? firstLetter : 'G'}
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    {user?.name || 'Welcome, Guest'}
                  </p>

                  <Link
                    href={user ? '/dashboard' : '/login'}
                    onClick={closeMobileMenu}
                    className="text-xs text-indigo-100 hover:text-white underline underline-offset-2 mt-1 inline-block"
                  >
                    {user ? 'View Your Account' : 'Login / Register'}
                  </Link>
                </div>

              </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto p-4">

              <p className="px-3 mb-3 text-[10px] font-black uppercase tracking-[2px] text-slate-400">
                Main Menu
              </p>

              <nav className="space-y-1">

                {navLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileMenu}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
                    >
                      <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>

                      {item.name}
                    </Link>
                  );
                })}

              </nav>

              {user && (
                <>
                  <div className="border-t border-slate-100 my-4" />

                  <p className="px-3 mb-3 text-[10px] font-black uppercase tracking-[2px] text-slate-400">
                    My Account
                  </p>

                  <Link
                    href="/dashboard"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                  </Link>

                  <Link
                    href="/dashboard/settings"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition"
                  >
                    <UserRound className="w-5 h-5" />
                    Account Settings
                  </Link>
                </>
              )}

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50">

              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-sm transition"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">

                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm"
                  >
                    Login
                  </Link>

                  <Link
                    href="/signup"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition"
                  >
                    Sign Up
                  </Link>

                </div>
              )}

              <p className="text-center text-[10px] text-slate-400 mt-4">
                © {new Date().getFullYear()} CARDORA. All rights reserved.
              </p>

            </div>

          </aside>
        </div>
      )}

    </header>
  );
}
