'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  HelpCircle,
  ShieldCheck,
  Wallet,
  Gift,
  UserRound,
  Headphones,
  Search,
  Clock3,
  BadgeCheck,
  ArrowRight,
  Sparkles,
  X,
} from 'lucide-react';

const categories = [
  {
    id: 'all',
    label: 'All Questions',
    icon: HelpCircle,
  },
  {
    id: 'selling',
    label: 'Selling Gift Cards',
    icon: Gift,
  },
  {
    id: 'payment',
    label: 'Payments & Commission',
    icon: Wallet,
  },
  {
    id: 'security',
    label: 'Verification & Security',
    icon: ShieldCheck,
  },
  {
    id: 'account',
    label: 'Account & KYC',
    icon: UserRound,
  },
  {
    id: 'support',
    label: 'Help & Support',
    icon: Headphones,
  },
];

const faqs = [
  {
    category: 'selling',
    question: 'How can I sell my gift card on Cardora?',
    answer:
      'First, create an account or log in to Cardora. Go to the Sell Gift Cards page, select your gift card brand, enter the required card details and payout information, then submit your request. Your request will be reviewed by our team.',
  },
  {
    category: 'selling',
    question: 'Which gift card brands can I sell?',
    answer:
      'You can sell gift cards from the brands currently listed on our Sell Gift Cards page. Available brands and their requirements may change from time to time.',
  },
  {
    category: 'selling',
    question: 'Can I submit more than one gift card?',
    answer:
      'Yes. You can submit multiple gift card requests through your Cardora account. Please submit the correct details for each gift card separately.',
  },
  {
    category: 'selling',
    question: 'Can I sell an expired or already-used gift card?',
    answer:
      'Gift cards must be valid and unused to be considered for acceptance. Expired, redeemed or invalid gift cards may be rejected during verification.',
  },
  {
    category: 'selling',
    question: 'Can I edit my gift card details after submitting?',
    answer:
      'Once a request has been submitted, its details may be under review. If you need to correct any information, contact our support team before taking further action.',
  },
  {
    category: 'payment',
    question: 'When will I receive my payment?',
    answer:
      'Cardora follows a resale-based payment model. First, Cardora reviews and accepts your gift card. Your seller payment becomes payable after Cardora successfully sells that gift card to a buyer.',
  },
  {
    category: 'payment',
    question: 'Will I receive payment immediately after submitting my card?',
    answer:
      'No. Submitting a gift card does not mean that payment is immediate. Your card must go through the applicable review and verification process, and payment is made after successful resale to a buyer.',
  },
  {
    category: 'payment',
    question: 'How much commission does Cardora charge?',
    answer:
      'Commission depends on the gift card brand and its applicable rate. Please check the displayed payout calculation on the Sell Gift Cards page before submitting your request.',
  },
  {
    category: 'payment',
    question: 'How will I receive my payment?',
    answer:
      'You can provide the supported payout details, such as UPI or bank account information, while submitting your gift card. Please make sure your details are correct.',
  },
  {
    category: 'payment',
    question: 'What happens if my gift card is not sold?',
    answer:
      'Under Cardora’s resale-based model, seller payment is due only after a successful sale to a buyer. If a card remains unsold, payment is not generated. Please contact support for information about the status and applicable next steps.',
  },
  {
    category: 'security',
    question: 'How does Cardora verify gift cards?',
    answer:
      'Cardora reviews submitted gift card details and checks them according to the applicable brand requirements. A request may be rejected if the card details are incorrect or do not meet the required conditions.',
  },
  {
    category: 'security',
    question: 'Are my gift card number and PIN secure?',
    answer:
      'Cardora uses encryption to protect sensitive gift card information. Never share your account password or OTP with anyone claiming to be Cardora support.',
  },
  {
    category: 'security',
    question: 'What happens if my gift card is invalid?',
    answer:
      'If a gift card fails the applicable validation or verification checks, the request may be rejected. Always check your gift card details before submitting.',
  },
  {
    category: 'account',
    question: 'Why might Cardora ask me to complete KYC?',
    answer:
      'KYC helps verify your identity and supports a safer marketplace. Depending on applicable transaction limits and platform requirements, you may be asked to complete identity verification.',
  },
  {
    category: 'account',
    question: 'Which payout details can I update?',
    answer:
      'You can manage your available payout information through your account or contact support if you need assistance updating your details.',
  },
  {
    category: 'account',
    question: 'Can I use Cardora repeatedly to sell gift cards?',
    answer:
      'Yes. You can use your Cardora account to submit multiple gift card requests, subject to the platform’s verification and acceptance requirements.',
  },
  {
    category: 'support',
    question: 'Where can I check my sell request status?',
    answer:
      'Log in to your Cardora account and open your Dashboard or My Listings section to check the status of your submitted requests.',
  },
  {
    category: 'support',
    question: 'Why is my sell request showing Pending?',
    answer:
      'Pending means your request is still waiting for the next applicable step, such as review, verification or resale. Please check your dashboard for the latest available status.',
  },
  {
    category: 'support',
    question: 'How can I contact Cardora support?',
    answer:
      'If you have questions about a sell request, verification or payment, visit our Support page and share the details of your issue.',
  },
];

export default function FAQPage() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  const [activeCategory, setActiveCategory] = useState('all');
  const [openIndex, setOpenIndex] = useState<string | null>('payment-0');
  const [search, setSearch] = useState('');

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === 'all' || faq.category === activeCategory;

      const matchesSearch =
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const activeCategoryLabel =
    categories.find((item) => item.id === activeCategory)?.label ||
    'All Questions';

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-slate-800">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#101d3a]">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 text-center sm:pt-20">

          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100">
            <Sparkles size={14} />
            CARDORA HELP CENTER
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
            How can we help
            <span className="block text-blue-300">you today?</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Everything you need to know about selling gift cards,
            payments, verification and your Cardora account.
          </p>

          {/* Search */}
          <div className="mx-auto mt-9 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/20 bg-white p-2 shadow-2xl shadow-black/20">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Search size={21} />
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, payments, gift cards..."
              className="min-w-0 flex-1 bg-transparent px-1 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                className="mr-2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Search for answers or browse our help categories below.
          </p>
        </div>
      </section>

      {/* Trust Information */}
      <section className="relative mx-auto -mt-8 max-w-6xl px-5">
        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-lg shadow-slate-200/50 sm:grid-cols-3 sm:p-5">

          <div className="flex items-center gap-3 p-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Secure Information
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Protected card details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-y border-slate-100 p-2 sm:border-x sm:border-y-0 sm:px-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BadgeCheck size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Clear Process
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Understand each step
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Headphones size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Seller Assistance
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Help when you need it
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Main FAQ Section */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:py-16">

        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[2px] text-blue-700">
            Find Your Answers
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Browse topics or select a question to see its answer.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[270px_1fr]">

          {/* Category Sidebar */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

            <h3 className="mb-4 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Browse Categories
            </h3>

            <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {categories.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategory === category.id;

                const count =
                  category.id === 'all'
                    ? faqs.length
                    : faqs.filter((faq) => faq.category === category.id).length;

                return (
                  <button
                    key={category.id}
                    onClick={() => {
                      setActiveCategory(category.id);
                      setOpenIndex(null);
                    }}
                    className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition lg:w-full ${
                      isActive
                        ? 'bg-[#172e59] text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />

                    <span className="flex-1 whitespace-nowrap font-semibold">
                      {category.label}
                    </span>

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sidebar Help Card */}
            <div className="mt-5 hidden rounded-xl bg-blue-50 p-4 lg:block">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
                <Headphones size={19} />
              </div>
              <h4 className="mt-3 text-sm font-bold text-slate-900">
                Need more help?
              </h4>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Our support team can help with your questions.
              </p>
              <Link
                href="/support"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
              >
                Contact Support <ArrowRight size={14} />
              </Link>
            </div>
          </aside>

          {/* FAQ Accordion */}
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {search ? 'Search Results' : activeCategoryLabel}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {filteredFaqs.length} questions found
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                Helpful Information
              </div>
            </div>

            {filteredFaqs.length > 0 ? (
              <div className="space-y-3">
                {filteredFaqs.map((faq, index) => {
                  const questionId = `${faq.category}-${faqs.indexOf(faq)}`;
                  const isOpen = openIndex === questionId;

                  return (
                    <div
                      key={questionId}
                      className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                        isOpen
                          ? 'border-blue-200 shadow-md shadow-blue-100/50'
                          : 'border-slate-200 shadow-sm hover:border-slate-300'
                      }`}
                    >
                      <button
                        onClick={() =>
                          setOpenIndex(isOpen ? null : questionId)
                        }
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              isOpen
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {index + 1}
                          </span>

                          <span className="min-w-0">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-blue-700">
                              {categories.find(
                                (item) => item.id === faq.category
                              )?.label}
                            </span>

                            <span className="block text-sm font-bold leading-6 text-slate-800 sm:text-base">
                              {faq.question}
                            </span>
                          </span>
                        </div>

                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                            isOpen
                              ? 'rotate-180 bg-blue-700 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <ChevronDown size={19} />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-6">
                          <p className="pl-10 text-sm leading-7 text-slate-600">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search size={25} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  No questions found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try another keyword or browse a different category.
                </p>
                <button
                  onClick={() => {
                    setSearch('');
                    setActiveCategory('all');
                  }}
                  className="mt-5 rounded-xl bg-[#172e59] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-900"
                >
                  View All Questions
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Support Section */}
      <section className="px-5 pb-16">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-r from-[#14264b] to-[#244d91] px-6 py-10 text-center shadow-xl sm:px-12 sm:py-12">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/5" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-blue-300/10" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white">
              <Headphones size={27} />
            </div>

            <h2 className="mt-5 text-2xl font-black text-white sm:text-3xl">
              Still have questions?
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-blue-100">
              Couldn&apos;t find the answer you were looking for?
              Get in touch with our support team for assistance.
            </p>

            <Link
              href="/support"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-[#172e59] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Contact Support
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer Note */}
      <div className="border-t border-slate-200 bg-white px-5 py-5 text-center">
        <p className="text-xs text-slate-400">
          &copy; {year} CARDORA. All rights reserved.
        </p>
      </div>

    </main>
  );
}
