
'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  ShieldCheck,
  Clock,
  HelpCircle,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  X,
  ChevronDown,
  Wallet,
} from 'lucide-react';
import KycModal from '@/components/KycModal';

interface BrandRule {
  id: number;
  name: string;
  commission_rate: number;
  payout_time: string;
  requires_pin: boolean;
  has_expiry: boolean;
  expiry_optional: boolean;
  helper_note?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const PURCHASE_PROOF_LIMIT = 5000;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

function normalizeDbRules(rawList: any[]): BrandRule[] {
  return rawList
    .map((item: any, index: number) => ({
      id: Number(item.brand_id ?? item.id ?? index + 1),
      name: String(item.name ?? item.brand_name ?? '').trim(),
      commission_rate: Number(item.commission_rate ?? 12),
      payout_time: String(item.payout_time ?? '15-30 mins').trim(),
      requires_pin:
        item.requires_pin !== undefined
          ? Boolean(item.requires_pin)
          : true,
      has_expiry:
        item.has_expiry !== undefined
          ? Boolean(item.has_expiry)
          : true,
      expiry_optional: Boolean(item.expiry_optional ?? false),
      helper_note: item.helper_note
        ? String(item.helper_note)
        : '',
    }))
    .filter((rule: BrandRule) => rule.name.length > 0);
}

function SellPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [brandRules, setBrandRules] = useState<BrandRule[]>([]);
  const [loadingRules, setLoadingRules] = useState(true);
  const [rulesError, setRulesError] = useState<string | null>(null);

  const [user, setUser] = useState<any>(null);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [payoutMethod, setPayoutMethod] =
    useState<'UPI' | 'BANK'>('UPI');

  const [submitting, setSubmitting] = useState(false);
  const [payoutEditing, setPayoutEditing] = useState(false);

  const [purchaseProof, setPurchaseProof] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState('');

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    brand: '',
    balance: '',
    price: '',
    cardNumber: '',
    pin: '',
    expiryDate: '',
    whatsapp: '',
    upiId: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
  });

  const activeRule = useMemo(() => {
    if (!brandRules.length) return null;

    return (
      brandRules.find(
        (b) =>
          b.name.toLowerCase() === formData.brand.toLowerCase()
      ) || brandRules[0]
    );
  }, [brandRules, formData.brand]);

  const balanceNum = Number(formData.balance || 0);
  const requiresPurchaseProof = balanceNum >= PURCHASE_PROOF_LIMIT;

  const calcPayout = (
    balanceVal: string,
    rule: BrandRule | null
  ) => {
    if (!rule) return '';

    const num = Number(balanceVal);
    if (!balanceVal || !Number.isFinite(num) || num <= 0) {
      return '';
    }

    return String(
      Math.round(
        num * (1 - Number(rule.commission_rate) / 100)
      )
    );
  };

  const updateField = (
    field: keyof typeof formData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Load logged-in user
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Unable to load user:', error);
    }
  }, []);

  // Load brand rules
  useEffect(() => {
    const fetchRules = async () => {
      setLoadingRules(true);
      setRulesError(null);

      try {
        let res = await fetch(
          `${API_URL}/api/admin/brands-rules`,
          { cache: 'no-store' }
        );

        if (!res.ok) {
          res = await fetch(
            `${API_URL}/api/cards/brands`,
            { cache: 'no-store' }
          );
        }

        if (!res.ok) {
          throw new Error('Unable to load gift card brands.');
        }

        const json = await res.json();

        const rows = Array.isArray(json)
          ? json
          : Array.isArray(json.brands)
          ? json.brands
          : Array.isArray(json.data)
          ? json.data
          : [];

        const rules = normalizeDbRules(rows);
        setBrandRules(rules);

        if (!rules.length) {
          setRulesError(
            'No active gift card brands are available.'
          );
        }
      } catch (error: any) {
        console.error(error);
        setRulesError(
          error?.message || 'Failed to load brand rules.'
        );
      } finally {
        setLoadingRules(false);
      }
    };

    fetchRules();
  }, []);

  // Load saved payout profile
  useEffect(() => {
    const fetchPayoutProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch(
          `${API_URL}/api/cards/payout-profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) return;

        const json = await res.json();
        const profile = json?.data;

        if (!profile) return;

        const savedUpiId =
          profile.upi?.upiId ??
          profile.upiId ??
          '';

        const savedHolderName =
          profile.accountHolderName ??
          profile.upi?.upiName ??
          profile.upiName ??
          '';

        const savedWhatsapp = profile.whatsapp ?? '';

        setFormData((prev) => ({
          ...prev,
          upiId: prev.upiId || savedUpiId,
          accountHolderName:
            prev.accountHolderName || savedHolderName,
          whatsapp: prev.whatsapp || savedWhatsapp,
        }));

        if (profile.payoutMethod) {
          const method = String(
            profile.payoutMethod
          ).toUpperCase();

          if (method === 'UPI' || method === 'BANK') {
            setPayoutMethod(method);
          }
        }

        setPayoutEditing(false);
      } catch (error) {
        console.error(
          'Payout profile loading error:',
          error
        );
      }
    };

    fetchPayoutProfile();
  }, []);

  // Load brand and balance from URL
  useEffect(() => {
    if (!brandRules.length) return;

    const queryBrand = searchParams.get('brand');
    const queryBalance =
      searchParams.get('balance') ||
      searchParams.get('price');

    const matchedRule =
      (queryBrand &&
        brandRules.find(
          (b) =>
            b.name.toLowerCase() ===
            queryBrand.toLowerCase()
        )) ||
      brandRules.find(
        (b) =>
          b.name.toLowerCase() ===
          formData.brand.toLowerCase()
      ) ||
      brandRules[0];

    const nextBalance = queryBalance
      ? String(Number(queryBalance) || queryBalance)
      : formData.balance;

    setFormData((prev) => ({
      ...prev,
      brand: matchedRule.name,
      balance: nextBalance,
      price: calcPayout(nextBalance, matchedRule),
      pin: matchedRule.requires_pin ? prev.pin : '',
      expiryDate: matchedRule.has_expiry
        ? prev.expiryDate
        : '',
    }));
  }, [brandRules, searchParams]);

  // Remove purchase proof when amount goes below ₹5,000
  useEffect(() => {
    if (balanceNum < PURCHASE_PROOF_LIMIT) {
      setPurchaseProof(null);
      setProofPreview('');
    }
  }, [balanceNum]);

  // KYC check
  useEffect(() => {
    if (
      balanceNum >= 5000 &&
      user &&
      user.kyc_status !== 'verified'
    ) {
      setIsKycModalOpen(true);
    }
  }, [balanceNum, user?.kyc_status]);

  const handleBrandChange = (selectedName: string) => {
    const nextRule = brandRules.find(
      (b) =>
        b.name.toLowerCase() ===
        selectedName.toLowerCase()
    );

    if (!nextRule) return;

    setFormData((prev) => ({
      ...prev,
      brand: nextRule.name,
      price: calcPayout(prev.balance, nextRule),
      pin: nextRule.requires_pin ? prev.pin : '',
      expiryDate: nextRule.has_expiry
        ? prev.expiryDate
        : '',
    }));
  };

  const handleBalanceChange = (value: string) => {
    const num = Number(value);

    setFormData((prev) => ({
      ...prev,
      balance: value,
      price: calcPayout(value, activeRule),
    }));

    if (
      value &&
      Number.isFinite(num) &&
      num >= 5000 &&
      user?.kyc_status !== 'verified'
    ) {
      setIsKycModalOpen(true);
    }
  };

  // Purchase screenshot selection
  const handleProofChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setStatusMessage({
        type: 'error',
        text: 'Only JPG, PNG and WEBP images are allowed.',
      });
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatusMessage({
        type: 'error',
        text: 'Image size must be 5 MB or less.',
      });
      e.target.value = '';
      return;
    }

    setPurchaseProof(file);
    setProofPreview(URL.createObjectURL(file));
    setStatusMessage(null);
  };

  const removeProof = () => {
    if (proofPreview) {
      URL.revokeObjectURL(proofPreview);
    }

    setPurchaseProof(null);
    setProofPreview('');
  };

  // Submit gift card
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!activeRule) {
      setStatusMessage({
        type: 'error',
        text: 'Please select a valid gift card brand.',
      });
      return;
    }

    const amount = Number(formData.balance);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 1000000
    ) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid gift card balance.',
      });
      return;
    }

    if (amount >= 5000 && user?.kyc_status !== 'verified') {
      setIsKycModalOpen(true);
      setStatusMessage({
        type: 'error',
        text: 'KYC verification is required for gift cards worth ₹5,000 or more.',
      });
      return;
    }

    if (!formData.cardNumber.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Card number is required.',
      });
      return;
    }

    if (
      activeRule.requires_pin &&
      !formData.pin.trim()
    ) {
      setStatusMessage({
        type: 'error',
        text: `PIN is required for ${activeRule.name} cards.`,
      });
      return;
    }

    if (
      activeRule.has_expiry &&
      !activeRule.expiry_optional &&
      !formData.expiryDate.trim()
    ) {
      setStatusMessage({
        type: 'error',
        text: `Expiry date is required for ${activeRule.name} cards.`,
      });
      return;
    }

    if (amount >= PURCHASE_PROOF_LIMIT && !purchaseProof) {
      setStatusMessage({
        type: 'error',
        text: 'Please upload your gift card purchase screenshot. It is mandatory for cards worth ₹5,000 or more.',
      });
      return;
    }

    if (!/^[0-9]{10,15}$/.test(formData.whatsapp.trim())) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid WhatsApp number.',
      });
      return;
    }

    if (
      payoutMethod === 'UPI' &&
      !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(
        formData.upiId.trim()
      )
    ) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid UPI ID.',
      });
      return;
    }

    if (formData.accountHolderName.trim().length < 2) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter account holder name.',
      });
      return;
    }

    if (
      payoutMethod === 'BANK' &&
      (!formData.accountNumber.trim() ||
        !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(
          formData.ifscCode.trim().toUpperCase()
        ))
    ) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter valid bank account and IFSC details.',
      });
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setStatusMessage({
          type: 'error',
          text: 'Please login before submitting your gift card.',
        });
        setSubmitting(false);
        return;
      }

      // FormData is required to send image file
      const payload = new FormData();

      payload.append('brand', activeRule.name);
      payload.append('balance', String(amount));
      payload.append(
        'cardNumber',
        formData.cardNumber.trim()
      );
      payload.append(
        'pin',
        activeRule.requires_pin
          ? formData.pin.trim()
          : ''
      );
      payload.append(
        'expiryDate',
        activeRule.has_expiry
          ? formData.expiryDate.trim()
          : ''
      );
      payload.append(
        'payoutMethod',
        payoutMethod.toLowerCase()
      );
      payload.append(
        'whatsapp',
        formData.whatsapp.trim()
      );
      payload.append(
        'upiId',
        payoutMethod === 'UPI'
          ? formData.upiId.trim()
          : ''
      );
      payload.append(
        'accountHolderName',
        formData.accountHolderName.trim()
      );
      payload.append(
        'accountNumber',
        payoutMethod === 'BANK'
          ? formData.accountNumber.trim()
          : ''
      );
      payload.append(
        'ifscCode',
        payoutMethod === 'BANK'
          ? formData.ifscCode.trim().toUpperCase()
          : ''
      );

      if (purchaseProof) {
        payload.append(
          'purchaseProof',
          purchaseProof
        );
      }

      const res = await fetch(`${API_URL}/api/cards`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        throw new Error(
          data.message ||
            'Unable to submit your gift card request.'
        );
      }

      setStatusMessage({
        type: 'success',
        text: `Your sell request has been submitted successfully. After Cardora successfully sells your gift card to a buyer, your payout will be processed within ${activeRule.payout_time}.`,
      });

      setFormData((prev) => ({
        ...prev,
        balance: '',
        price: '',
        cardNumber: '',
        pin: '',
        expiryDate: '',
      }));

      removeProof();
    } catch (error: any) {
      setStatusMessage({
        type: 'error',
        text:
          error?.message ||
          'Network error while submitting request.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const receiveNum = Number(formData.price || 0);
  const deductionNum =
    balanceNum > 0 && receiveNum >= 0
      ? Math.max(
          0,
          Number((balanceNum - receiveNum).toFixed(2))
        )
      : 0;

  const faqItems = [
    {
      q: 'How does Cardora purchase my gift card?',
      a: 'Submit your unused gift card with accurate details. Cardora reviews and verifies it. Once accepted, Cardora lists it for buyers. Your seller payment becomes payable after it is successfully sold.',
    },
    {
      q: 'When will I receive my payment?',
      a: `Your payment is not released immediately after verification. Once Cardora successfully sells your gift card to a buyer, your payout is processed within the configured payout time (${activeRule?.payout_time || '15-30 mins'}).`,
    },
    {
      q: 'Why is a purchase screenshot required?',
      a: 'For gift cards worth ₹5,000 or more, you must upload the purchase screenshot or image as proof of purchase. The image helps Cardora review your submission.',
    },
    {
      q: 'How is my payout calculated?',
      a: `The applicable brand commission (${activeRule?.commission_rate ?? 12}%) is deducted from your gift card balance. The estimated payout is shown automatically.`,
    },
    {
      q: 'What happens if my gift card is not sold?',
      a: 'If your gift card has not been sold to a buyer, seller payment is not generated yet. You can check your request status in your dashboard.',
    },
    {
      q: 'When is KYC required?',
      a: 'KYC verification is required for gift cards worth ₹5,000 or more under the current Cardora policy.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            <Sparkles className="h-4 w-4" />
            Smart Gift Card Marketplace
          </span>

          <h1 className="mt-4 text-2xl font-black text-slate-900 sm:text-4xl">
            Sell Your Gift Cards with{' '}
            <span className="text-indigo-600">CARDORA</span>
          </h1>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Submit your unused gift card securely. Seller payment
            is processed after successful resale to a buyer.
          </p>

          {activeRule && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-700 shadow-sm">
              <Clock className="h-4 w-4" />
              Payout Processing: {activeRule.payout_time}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Sell Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">

            <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Sell Gift Card
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Fill in the details below.
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
                <Lock className="h-3.5 w-3.5" />
                Secure
              </span>
            </div>

            {rulesError && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                {rulesError}
              </div>
            )}

            {statusMessage && (
              <div
                className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold leading-5 ${
                  statusMessage.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {statusMessage.type === 'success' && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {loadingRules ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading brands...
              </div>
            ) : !activeRule ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No gift card brands available.
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* Brand and Amount */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      1. Gift Card Details
                    </h3>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
                      {activeRule.commission_rate}% Fee
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Brand *
                      </label>
                      <select
                        value={activeRule.name}
                        onChange={(e) =>
                          handleBrandChange(e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      >
                        {brandRules.map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Gift Card Balance (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="1000000"
                        required
                        value={formData.balance}
                        onChange={(e) =>
                          handleBalanceChange(e.target.value)
                        }
                        placeholder="e.g. 5000"
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>

                  {/* Payout Calculation */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>Gift Card Balance</span>
                      <strong className="text-slate-900">
                        ₹{balanceNum.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-slate-600">
                      <span>
                        Commission ({activeRule.commission_rate}%)
                      </span>
                      <strong className="text-rose-600">
                        -₹{deductionNum.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                      <span className="text-sm font-extrabold text-slate-900">
                        Estimated Payout
                      </span>
                      <strong className="text-xl font-black text-emerald-700">
                        ₹{receiveNum.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-[11px] leading-5 text-indigo-800">
                      Payment is released only after Cardora
                      successfully sells your gift card to a buyer.
                    </p>
                  </div>

                  {activeRule.helper_note && (
                    <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-slate-700">
                      {activeRule.helper_note}
                    </p>
                  )}
                </section>

                {/* Card Credentials */}
                <section className="space-y-3 border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    2. Card Credentials
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Card Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.cardNumber}
                        onChange={(e) =>
                          updateField(
                            'cardNumber',
                            e.target.value
                          )
                        }
                        placeholder="Enter card number"
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>

                    {activeRule.requires_pin && (
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          Card PIN *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.pin}
                          onChange={(e) =>
                            updateField('pin', e.target.value)
                          }
                          placeholder="Enter PIN"
                          className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                    )}

                    {activeRule.has_expiry && (
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          Expiry Date{' '}
                          {activeRule.expiry_optional
                            ? '(Optional)'
                            : '*'}
                        </label>
                        <input
                          type="date"
                          required={!activeRule.expiry_optional}
                          value={formData.expiryDate}
                          onChange={(e) =>
                            updateField(
                              'expiryDate',
                              e.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                    )}
                  </div>
                </section>

                {/* Purchase Proof */}
                {requiresPurchaseProof && (
                  <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                          Purchase Screenshot *
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          ₹5,000 या उससे अधिक के Gift Card के
                          लिए खरीदारी का Screenshot अनिवार्य है।
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                        Required
                      </span>
                    </div>

                    {!purchaseProof ? (
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-300 bg-white px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
                        <Upload className="h-8 w-8 text-indigo-600" />
                        <span className="mt-2 text-sm font-bold text-slate-800">
                          Upload Purchase Screenshot
                        </span>
                        <span className="mt-1 text-[11px] text-slate-500">
                          JPG, PNG or WEBP · Maximum 5 MB
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProofChange}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <div className="rounded-xl border border-emerald-200 bg-white p-3">
                        <div className="flex items-center gap-3">
                          {proofPreview ? (
                            <img
                              src={proofPreview}
                              alt="Purchase proof preview"
                              className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-10 w-10 text-emerald-600" />
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-slate-800">
                              {purchaseProof.name}
                            </p>
                            <p className="mt-1 text-[11px] text-emerald-700">
                              Image selected successfully
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={removeProof}
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                            aria-label="Remove image"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* Payout Details */}
                <section className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      3. Payout Details
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">
                      <Clock className="h-3.5 w-3.5" />
                      {activeRule.payout_time}
                    </span>
                  </div>

                  {!payoutEditing &&
                  (formData.upiId ||
                    formData.accountNumber) ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Wallet className="h-5 w-5 text-emerald-700" />
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              Saved Payout Details
                            </p>
                            <p className="mt-1 text-[11px] text-slate-600">
                              {payoutMethod === 'UPI'
                                ? formData.upiId
                                : `Bank account ending ${formData.accountNumber.slice(-4)}`}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPayoutEditing(true)}
                          className="text-xs font-bold text-indigo-700 hover:underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                        <button
                          type="button"
                          onClick={() => setPayoutMethod('UPI')}
                          className={`rounded-lg py-2.5 text-xs font-bold ${
                            payoutMethod === 'UPI'
                              ? 'bg-white text-indigo-700 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          UPI
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayoutMethod('BANK')}
                          className={`rounded-lg py-2.5 text-xs font-bold ${
                            payoutMethod === 'BANK'
                              ? 'bg-white text-indigo-700 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          Bank Account
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            Account Holder Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.accountHolderName}
                            onChange={(e) =>
                              updateField(
                                'accountHolderName',
                                e.target.value
                              )
                            }
                            placeholder="Full name"
                            className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                          />
                        </div>

                        {payoutMethod === 'UPI' ? (
                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                              UPI ID *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.upiId}
                              onChange={(e) =>
                                updateField(
                                  'upiId',
                                  e.target.value
                                )
                              }
                              placeholder="name@upi"
                              className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                            />
                          </div>
                        ) : (
                          <>
                            <div>
                              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                Account Number *
                              </label>
                              <input
                                type="text"
                                required
                                value={formData.accountNumber}
                                onChange={(e) =>
                                  updateField(
                                    'accountNumber',
                                    e.target.value
                                  )
                                }
                                placeholder="Account number"
                                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                IFSC Code *
                              </label>
                              <input
                                type="text"
                                required
                                value={formData.ifscCode}
                                onChange={(e) =>
                                  updateField(
                                    'ifscCode',
                                    e.target.value.toUpperCase()
                                  )
                                }
                                placeholder="HDFC0001234"
                                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm uppercase outline-none focus:border-indigo-500"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPayoutEditing(false)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Cancel editing
                      </button>
                    </>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.whatsapp}
                      onChange={(e) =>
                        updateField('whatsapp', e.target.value)
                      }
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
                    Your saved payout details will be used to
                    process payment after successful resale.
                  </p>
                </section>

                {/* Submit */}
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting...'
                      : 'Submit Sell Request'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Encrypted Card Details
              </span>
              <Link
                href="/terms"
                className="font-semibold text-indigo-700 hover:underline"
              >
                Terms & Payout Policy
              </Link>
            </div>
          </div>

          {/* Right Side */}
          <aside className="space-y-5 lg:col-span-5">

            {/* FAQs */}
            <div
              id="sell-faq"
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Seller FAQs
                  </h2>
                  <p className="text-xs text-slate-500">
                    Common questions about selling.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {faqItems.map((item, index) => (
                  <details
                    key={item.q}
                    open={index === 0}
                    className="group rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 text-xs font-bold text-slate-800">
                      {item.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                    </summary>
                    <div className="border-t border-slate-100 px-3 pb-3 pt-2 text-xs leading-5 text-slate-600">
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>

              <Link
                href="/faq"
                className="mt-4 inline-flex text-xs font-bold text-indigo-700 hover:underline"
              >
                View All FAQs →
              </Link>
            </div>

            {/* Process */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                How Cardora Works
              </h2>

              <div className="mt-4 space-y-3">
                {[
                  ['1. Submit Gift Card', 'Enter your card details and purchase proof if required.'],
                  ['2. Card Verification', 'Cardora reviews your card and submitted details.'],
                  ['3. Listed on Cardora', 'Accepted cards are made available to buyers.'],
                  ['4. Successfully Sold', 'A buyer purchases your gift card.'],
                  ['5. Seller Payment', `Your payout is processed after resale. Time: ${activeRule?.payout_time || 'As configured'}.`],
                ].map(([title, description]) => (
                  <div
                    key={title}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <h3 className="text-xs font-bold text-slate-900">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
              <h3 className="text-sm font-bold text-indigo-950">
                Important for Sellers
              </h3>
              <p className="mt-1 text-xs leading-5 text-indigo-900/80">
                Submit only valid and unused gift cards. For
                gift cards worth ₹5,000 or more, upload your
                purchase screenshot. Seller payment is made
                after successful resale.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <KycModal
        isOpen={isKycModalOpen}
        onClose={() => setIsKycModalOpen(false)}
        onSuccess={() => {
          setUser((prev: any) => {
            const updated = {
              ...prev,
              kyc_status: 'pending',
            };

            localStorage.setItem(
              'user',
              JSON.stringify(updated)
            );

            return updated;
          });

          setIsKycModalOpen(false);
        }}
      />
    </div>
  );
}

export default function SellPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Loading Sell Page...
        </div>
      }
    >
      <SellPageContent />
    </Suspense>
  );
}
