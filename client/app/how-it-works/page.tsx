import Link from "next/link";

const sellerSteps = [
  {
    step: "01",
    title: "Submit Card Details",
    desc: "Select the brand, enter the card code, PIN (if required), face value, your expected price, and upload proof/screenshot.",
  },
  {
    step: "02",
    title: "Format & Balance Verification",
    desc: "Our admin team checks card format, expiry, duplicate status, and actual balance before listing it live.",
  },
  {
    step: "03",
    title: "Get Paid Safely",
    desc: "Once verified and sold, your payout is processed to your configured payout profile without hidden confusion.",
  },
];

const buyerSteps = [
  {
    step: "01",
    title: "Pick a Discounted Card",
    desc: "Browse verified brand gift cards on the Buy page and choose the denomination and discount deal that fits best.",
  },
  {
    step: "02",
    title: "Complete Checkout",
    desc: "Review the final payable amount and complete your order smoothly through CardDeal.",
  },
  {
    step: "03",
    title: "Redeem & Save",
    desc: "Access your gift card credentials from your account/order flow and redeem them on the respective brand platform.",
  },
];

const trustPoints = [
  {
    title: "Admin-Verified Listings",
    desc: "Every submitted card goes through verification so buyers get genuine, active cards instead of unverified listings.",
  },
  {
    title: "Clear Rules & Expiry Checks",
    desc: "Brand-specific formatting, validity checks, and duplicate prevention keep the marketplace clean for everyone.",
  },
  {
    title: "Transparent Pricing",
    desc: "Sellers set clear prices within platform rules, and buyers see exact deal value upfront before buying.",
  },
];

const faqs = [
  {
    q: "Why does a sold card take time before showing live or settling?",
    a: "Each card undergoes verification and status checks to prevent invalid codes, duplicate submissions, or mismatched balances.",
  },
  {
    q: "Can I sell both digital/e-gift cards and vouchers?",
    a: "Yes, supported brand gift cards with valid remaining balance and proof can be submitted through the Sell flow.",
  },
  {
    q: "What if a card fails verification?",
    a: "If a card is expired, already used, has an incorrect balance, or fails format/proof checks, it is rejected with a clear status.",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              CardDeal Guide
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              How CardDeal Works
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              A simple, structured way to sell unused gift cards for cash or buy
              verified gift cards at discounted rates—backed by step-by-step
              verification.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/buy"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Browse Gift Cards
              </Link>
              <Link
                href="/sell"
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Sell a Gift Card
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sellers & Buyers Process */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Sellers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                For Sellers
              </h2>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Turn Cards Into Cash
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              List your gift card in minutes and get paid after verification.
            </p>

            <div className="mt-6 space-y-5">
              {sellerSteps.map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Buyers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                For Buyers
              </h2>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                Save on Every Deal
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Get verified gift cards at great value for shopping, dining, and
              more.
            </p>

            <div className="mt-6 space-y-5">
              {buyerSteps.map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built Around Verification & Trust
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Gift card trading only works when both sides feel confident. Every
              listing follows clear checks before going live.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {trustPoints.map((point) => (
              <div
                key={point.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {point.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-xl font-bold">Ready to get started on CardDeal?</h3>
            <p className="mt-1 text-sm text-slate-300">
              Sell an unused voucher or grab a discounted card today.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/sell"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Sell Now
            </Link>
            <Link
              href="/buy"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Buy Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}