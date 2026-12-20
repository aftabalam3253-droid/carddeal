
"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Edit,
  Save,
  Plus,
  Loader2,
  CheckCircle2,
  Clock,
  KeyRound,
  Calendar,
  ExternalLink,
  X,
} from "lucide-react";

interface BrandItem {
  id: number;
  name: string;
  is_popular?: boolean;
  commission_rate: number | string;
  payout_time?: string;
  requires_pin?: boolean;
  has_expiry?: boolean;
  expiry_optional?: boolean;
  helper_note?: string;

  card_number_length?: number | null;
  card_number_pattern?: string | null;

  pin_length?: number | null;
  pin_pattern?: string | null;

  check_now_link?: string | null;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Edit state
  const [editData, setEditData] = useState({
    commissionRate: 12,
    payoutTime: "15-30 mins",
    requiresPin: true,
    hasExpiry: true,
    expiryOptional: false,
    helperNote: "",

    cardNumberLength: "",
    cardNumberPattern: "",

    pinLength: "",
    pinPattern: "",

    brandLink: "",
  });

  // Add new brand state
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandFee, setNewBrandFee] = useState<number>(12);
  const [newPayoutTime, setNewPayoutTime] = useState("15-30 mins");
  const [newRequiresPin, setNewRequiresPin] = useState(true);
  const [newHasExpiry, setNewHasExpiry] = useState(true);
  const [newExpiryOptional, setNewExpiryOptional] = useState(false);

  // New Card Validation fields
  const [newCardNumberLength, setNewCardNumberLength] = useState("");
  const [newCardNumberPattern, setNewCardNumberPattern] = useState("");

  const [newPinLength, setNewPinLength] = useState("");
  const [newPinPattern, setNewPinPattern] = useState("");

  // Brand website URL
  const [newBrandLink, setNewBrandLink] = useState("");

  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const inputClass =
    "w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

  const compactInputClass =
    "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

  const getLengthValue = (value: string) => {
    return value.trim() === "" ? null : Number(value);
  };

  const formatLength = (length?: number | null) => {
    if (length) return `${length} digits`;
    return "Not Set";
  };

  // 1. Fetch brands + card rules
  const fetchBrands = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const rulesRes = await fetch(`${API_URL}/api/admin/brands-rules`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (rulesRes.ok) {
        const rulesJson = await rulesRes.json();

        const rows = Array.isArray(rulesJson)
          ? rulesJson
          : Array.isArray(rulesJson.brands)
          ? rulesJson.brands
          : Array.isArray(rulesJson.data)
          ? rulesJson.data
          : [];

        const normalized: BrandItem[] = rows.map((r: any) => ({
          id: Number(r.brand_id ?? r.id),
          name: r.name ?? r.brand_name ?? "Gift Card",
          is_popular: r.is_popular,
          commission_rate: r.commission_rate ?? 12,
          payout_time: r.payout_time ?? "15-30 mins",
          requires_pin: r.requires_pin ?? true,
          has_expiry: r.has_expiry ?? true,
          expiry_optional: r.expiry_optional ?? false,
          helper_note: r.helper_note ?? "",

          card_number_length: r.card_number_length ?? null,
          card_number_pattern: r.card_number_pattern ?? "",

          pin_length: r.pin_length ?? null,
          pin_pattern: r.pin_pattern ?? "",

          check_now_link: r.check_now_link ?? "",
        }));

        setBrands(normalized);
        return;
      }

      // Fallback: existing public brands API
      const res = await fetch(`${API_URL}/api/cards/brands`);

      if (!res.ok) {
        throw new Error("Failed to load brands.");
      }

      const data = await res.json();

      const list = Array.isArray(data)
        ? data
        : data?.data || data?.brands || [];

      setBrands(
        list.map((b: any, index: number) => ({
          id: Number(b.brand_id ?? b.id ?? index),
          name: b.name ?? b.brand_name ?? "Gift Card",
          is_popular: b.is_popular,
          commission_rate: b.commission_rate ?? 12,
          payout_time: b.payout_time ?? "15-30 mins",
          requires_pin: b.requires_pin ?? true,
          has_expiry: b.has_expiry ?? true,
          expiry_optional: b.expiry_optional ?? false,
          helper_note: b.helper_note ?? "",

          card_number_length: b.card_number_length ?? null,
          card_number_pattern: b.card_number_pattern ?? "",

          pin_length: b.pin_length ?? null,
          pin_pattern: b.pin_pattern ?? "",

          check_now_link: b.check_now_link ?? "",
        }))
      );
    } catch (err) {
      console.error("Error fetching brands:", err);
      setErrorMsg("Could not load brands. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  // 2. Start editing existing brand
  const startEditing = (brand: BrandItem) => {
    setErrorMsg("");
    setMessage("");
    setEditingId(brand.id);

    setEditData({
      commissionRate: Number(brand.commission_rate ?? 12),
      payoutTime: brand.payout_time || "15-30 mins",
      requiresPin: brand.requires_pin ?? true,
      hasExpiry: brand.has_expiry ?? true,
      expiryOptional: brand.expiry_optional ?? false,
      helperNote: brand.helper_note || "",

      cardNumberLength: brand.card_number_length?.toString() ?? "",
      cardNumberPattern: brand.card_number_pattern || "",

      pinLength: brand.pin_length?.toString() ?? "",
      pinPattern: brand.pin_pattern || "",

      brandLink: brand.check_now_link || "",
    });
  };

  // Common payload for updating existing brand rules
  const getEditPayload = () => ({
    commission_rate: Number(editData.commissionRate),
    payout_time: editData.payoutTime.trim() || "15-30 mins",
    requires_pin: editData.requiresPin,
    has_expiry: editData.hasExpiry,
    expiry_optional: editData.hasExpiry ? editData.expiryOptional : false,
    helper_note: editData.helperNote.trim(),

    card_number_length: getLengthValue(editData.cardNumberLength),
    card_number_pattern: editData.cardNumberPattern.trim() || null,

    pin_length: getLengthValue(editData.pinLength),
    pin_pattern: editData.pinPattern.trim() || null,

    check_now_link: editData.brandLink.trim() || null,
  });

  // 3. Save existing brand + card validation rules
  const handleSaveBrandRule = async (brandId: number) => {
    setErrorMsg("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const payload = getEditPayload();

      const ruleRes = await fetch(
        `${API_URL}/api/admin/brands-rules/${brandId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        }
      );

      if (ruleRes.ok) {
        setMessage(
          "Brand rules and validation settings updated successfully!"
        );
        setEditingId(null);
        await fetchBrands();
        setTimeout(() => setMessage(""), 3000);
        return;
      }

      // Existing fallback update route
      const res = await fetch(
        `${API_URL}/api/admin/brands/update-commission`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            brandId,
            commissionRate: Number(editData.commissionRate),
            ...payload,
          }),
        }
      );

      if (res.ok) {
        setMessage(
          "Brand rules and validation settings updated successfully!"
        );
        setEditingId(null);
        await fetchBrands();
        setTimeout(() => setMessage(""), 3000);
      } else {
        const errData = await res.json().catch(() => ({}));
        setErrorMsg(errData.message || "Update failed.");
      }
    } catch (err) {
      console.error("Error updating brand rule:", err);
      setErrorMsg("Network error while updating.");
    }
  };

  // 4. Add new brand + card rule
  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newBrandName.trim()) {
      setErrorMsg("Brand name is required.");
      return;
    }

    setErrorMsg("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/api/admin/brands/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: newBrandName.trim(),
          commission_rate: Number(newBrandFee),
          payout_time: newPayoutTime.trim() || "15-30 mins",
          requires_pin: newRequiresPin,
          has_expiry: newHasExpiry,
          expiry_optional: newHasExpiry ? newExpiryOptional : false,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setErrorMsg(errData.message || "Could not add brand.");
        return;
      }

      const created = await res.json().catch(() => ({}));

      const createdBrandId =
        created?.brand?.id ?? created?.brand_id ?? created?.id;

      if (createdBrandId) {
        const rulesRes = await fetch(
          `${API_URL}/api/admin/brands-rules/${createdBrandId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              commission_rate: Number(newBrandFee),
              payout_time: newPayoutTime.trim() || "15-30 mins",
              requires_pin: newRequiresPin,
              has_expiry: newHasExpiry,
              expiry_optional: newHasExpiry ? newExpiryOptional : false,
              helper_note: "",

              card_number_length: getLengthValue(newCardNumberLength),
              card_number_pattern:
                newCardNumberPattern.trim() || null,

              pin_length: getLengthValue(newPinLength),
              pin_pattern: newPinPattern.trim() || null,

              check_now_link: newBrandLink.trim() || null,
            }),
          }
        );

        if (!rulesRes.ok) {
          const errData = await rulesRes.json().catch(() => ({}));

          setErrorMsg(
            `Brand created, but saving its rules failed: ${
              errData.message ||
              "Please edit the brand and save its rules."
            }`
          );

          await fetchBrands();
          return;
        }
      }

      // Reset form
      setNewBrandName("");
      setNewBrandFee(12);
      setNewPayoutTime("15-30 mins");
      setNewRequiresPin(true);
      setNewHasExpiry(true);
      setNewExpiryOptional(false);

      setNewCardNumberLength("");
      setNewCardNumberPattern("");

      setNewPinLength("");
      setNewPinPattern("");

      setNewBrandLink("");

      await fetchBrands();

      setMessage("New brand and card validation rules added successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Error adding brand:", err);
      setErrorMsg("Network error while adding brand.");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto font-sans">
      {/* PAGE HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Tag className="w-6 h-6 text-indigo-600" />
          Manage Brand Commission &amp; Card Rules
        </h1>

        <p className="text-xs text-slate-500 mt-1">
          Har gift card brand ka commission rate, payout time, PIN requirement,
          expiry requirement aur card validation yahin se control karein.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {errorMsg && (
        <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* ADD NEW BRAND + CARD RULE FORM */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-7">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">
          Add New Brand &amp; Rules
        </h2>

        <form onSubmit={handleAddBrand} className="space-y-4">
          {/* BASIC BRAND FIELDS */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Brand Name
              </label>

              <input
                type="text"
                required
                placeholder="e.g. Nykaa, Uber"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Commission Rate (%)
              </label>

              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={newBrandFee}
                onChange={(e) => setNewBrandFee(Number(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Payout Time
              </label>

              <input
                type="text"
                required
                placeholder="e.g. 15-30 mins"
                value={newPayoutTime}
                onChange={(e) => setNewPayoutTime(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add Brand
              </button>
            </div>
          </div>

          {/* PIN AND EXPIRY SETTINGS */}
          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newRequiresPin}
                onChange={(e) => setNewRequiresPin(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>PIN Required</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newHasExpiry}
                onChange={(e) => {
                  setNewHasExpiry(e.target.checked);
                  if (!e.target.checked) setNewExpiryOptional(false);
                }}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>Show Expiry Field</span>
            </label>

            {newHasExpiry && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newExpiryOptional}
                  onChange={(e) =>
                    setNewExpiryOptional(e.target.checked)
                  }
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span>
                  Expiry Optional (Wallet add ke baad wali expiry)
                </span>
              </label>
            )}
          </div>

          {/* VALIDATION GRID */}
          <div className="border-t border-slate-100 pt-3.5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Card Number Validation */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2.5">
              <p className="text-[11px] font-bold text-slate-700 uppercase">
                Card Number Validation
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Card Number Length
                  </label>

                  <input
                    type="number"
                    min="1"
                    placeholder="16"
                    value={newCardNumberLength}
                    onChange={(e) =>
                      setNewCardNumberLength(e.target.value)
                    }
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Regex Pattern
                  </label>

                  <input
                    type="text"
                    placeholder="^[0-9]{16}$"
                    value={newCardNumberPattern}
                    onChange={(e) =>
                      setNewCardNumberPattern(e.target.value)
                    }
                    className={compactInputClass}
                  />
                </div>
              </div>
            </div>

            {/* PIN Validation */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2.5">
              <p className="text-[11px] font-bold text-slate-700 uppercase">
                PIN Validation
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    PIN Length
                  </label>

                  <input
                    type="number"
                    min="1"
                    placeholder="6"
                    value={newPinLength}
                    onChange={(e) => setNewPinLength(e.target.value)}
                    className={compactInputClass}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Regex Pattern
                  </label>

                  <input
                    type="text"
                    placeholder="^[0-9]{6}$"
                    value={newPinPattern}
                    onChange={(e) => setNewPinPattern(e.target.value)}
                    className={compactInputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* BRAND WEBSITE LINK */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center pt-1">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Brand Website Link
              </label>

              <input
                type="url"
                placeholder="https://www.example.com"
                value={newBrandLink}
                onChange={(e) => setNewBrandLink(e.target.value)}
                className={compactInputClass}
              />
            </div>

            <p className="text-[11px] text-slate-400 sm:pt-5">
              Brand ki official website ya balance check URL (optional).
            </p>
          </div>
        </form>
      </div>

      {/* EXISTING BRANDS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-bold text-xs uppercase tracking-wider text-slate-600">
          Existing Brands, Payout Time &amp; Card Rules
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            Loading brands...
          </div>
        ) : brands.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No brands found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                  <th className="py-3 px-4">Brand Name</th>
                  <th className="py-3 px-4">Commission Fee</th>
                  <th className="py-3 px-4">Payout Time</th>
                  <th className="py-3 px-4">Card Fields &amp; Rules</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {brands.map((brand) => {
                  const isEditing = editingId === brand.id;

                  return (
                    <React.Fragment key={brand.id}>
                      <tr
                        className={`transition ${
                          isEditing
                            ? "bg-indigo-50/40"
                            : "hover:bg-slate-50/70"
                        }`}
                      >
                        {/* BRAND NAME */}
                        <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span>{brand.name}</span>

                            {brand.check_now_link && (
                              <a
                                href={brand.check_now_link}
                                target="_blank"
                                rel="noreferrer"
                                title={brand.check_now_link}
                                className="text-slate-400 hover:text-indigo-600"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </td>

                        {/* COMMISSION FEE */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={editData.commissionRate}
                                onChange={(e) =>
                                  setEditData((prev) => ({
                                    ...prev,
                                    commissionRate: Number(e.target.value),
                                  }))
                                }
                                className="w-20 px-2 py-1 border border-indigo-300 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />

                              <span className="text-xs font-bold text-slate-500">
                                %
                              </span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {brand.commission_rate || 12}% Fee
                            </span>
                          )}
                        </td>

                        {/* PAYOUT TIME */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editData.payoutTime}
                              onChange={(e) =>
                                setEditData((prev) => ({
                                  ...prev,
                                  payoutTime: e.target.value,
                                }))
                              }
                              placeholder="e.g. 15-30 mins"
                              className="w-32 px-2.5 py-1 border border-indigo-300 rounded-lg text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <Clock className="w-3.5 h-3.5" />
                              {brand.payout_time || "15-30 mins"}
                            </span>
                          )}
                        </td>

                        {/* SUMMARY BADGES */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border whitespace-nowrap ${
                                (isEditing
                                  ? editData.requiresPin
                                  : brand.requires_pin !== false)
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                            >
                              <KeyRound className="w-3 h-3 shrink-0" />

                              {(isEditing
                                ? editData.requiresPin
                                : brand.requires_pin !== false)
                                ? "PIN: Yes"
                                : "PIN: No"}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border whitespace-nowrap ${
                                (isEditing
                                  ? !editData.hasExpiry
                                  : brand.has_expiry === false)
                                  ? "bg-slate-100 text-slate-500 border-slate-200"
                                  : "bg-sky-50 text-sky-700 border-sky-200"
                              }`}
                            >
                              <Calendar className="w-3 h-3 shrink-0" />

                              {(isEditing
                                ? !editData.hasExpiry
                                : brand.has_expiry === false)
                                ? "Expiry: Hidden"
                                : (isEditing
                                    ? editData.expiryOptional
                                    : brand.expiry_optional)
                                ? "Expiry: Optional"
                                : "Expiry: Required"}
                            </span>

                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-semibold whitespace-nowrap">
                              Card:{" "}
                              {formatLength(
                                isEditing
                                  ? getLengthValue(editData.cardNumberLength)
                                  : brand.card_number_length
                              )}

                              {(isEditing
                                ? editData.cardNumberPattern
                                : brand.card_number_pattern) && " · Regex"}
                            </span>

                            {(isEditing
                              ? editData.requiresPin
                              : brand.requires_pin !== false) && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-semibold whitespace-nowrap">
                                PIN:{" "}
                                {formatLength(
                                  isEditing
                                    ? getLengthValue(editData.pinLength)
                                    : brand.pin_length
                                )}

                                {(isEditing
                                  ? editData.pinPattern
                                  : brand.pin_pattern) && " · Regex"}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* ACTION BUTTONS */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSaveBrandRule(brand.id)
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Save
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(null);
                                  setErrorMsg("");
                                }}
                                className="text-slate-600 hover:text-slate-800 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" />
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditing(brand)}
                              className="text-slate-700 hover:text-indigo-600 bg-white border border-slate-200 hover:border-indigo-300 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              Edit Rule
                            </button>
                          )}
                        </td>
                      </tr>

                      {/* EXPANDED RULE EDITOR */}
                      {isEditing && (
                        <tr className="bg-slate-50/90">
                          <td
                            colSpan={5}
                            className="p-4 border-t border-indigo-100"
                          >
                            <div className="space-y-3.5">
                              {/* CHECKBOXES + HELPER NOTE */}
                              <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-700">
                                  <label className="inline-flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={editData.requiresPin}
                                      onChange={(e) =>
                                        setEditData((prev) => ({
                                          ...prev,
                                          requiresPin: e.target.checked,
                                        }))
                                      }
                                      className="rounded border-slate-300 text-indigo-600"
                                    />
                                    <span>PIN Required</span>
                                  </label>

                                  <label className="inline-flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={editData.hasExpiry}
                                      onChange={(e) => {
                                        const checked = e.target.checked;

                                        setEditData((prev) => ({
                                          ...prev,
                                          hasExpiry: checked,
                                          expiryOptional: checked
                                            ? prev.expiryOptional
                                            : false,
                                        }));
                                      }}
                                      className="rounded border-slate-300 text-indigo-600"
                                    />
                                    <span>Show Expiry</span>
                                  </label>

                                  {editData.hasExpiry && (
                                    <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600">
                                      <input
                                        type="checkbox"
                                        checked={editData.expiryOptional}
                                        onChange={(e) =>
                                          setEditData((prev) => ({
                                            ...prev,
                                            expiryOptional: e.target.checked,
                                          }))
                                        }
                                        className="rounded border-slate-300 text-indigo-600"
                                      />
                                      <span>Expiry Optional</span>
                                    </label>
                                  )}
                                </div>

                                <div className="w-full sm:w-80">
                                  <input
                                    type="text"
                                    value={editData.helperNote}
                                    onChange={(e) =>
                                      setEditData((prev) => ({
                                        ...prev,
                                        helperNote: e.target.value,
                                      }))
                                    }
                                    placeholder="Optional helper note for seller..."
                                    className={compactInputClass}
                                  />
                                </div>
                              </div>

                              {/* VALIDATION GRID */}
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                                {/* CARD NUMBER VALIDATION */}
                                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                                  <p className="text-[11px] font-bold text-slate-700 uppercase">
                                    Card Number Validation
                                  </p>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                                        Card Number Length
                                      </label>

                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="16"
                                        value={editData.cardNumberLength}
                                        onChange={(e) =>
                                          setEditData((prev) => ({
                                            ...prev,
                                            cardNumberLength: e.target.value,
                                          }))
                                        }
                                        className={compactInputClass}
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                                        Card Regex
                                      </label>

                                      <input
                                        type="text"
                                        placeholder="^[0-9]{16}$"
                                        value={editData.cardNumberPattern}
                                        onChange={(e) =>
                                          setEditData((prev) => ({
                                            ...prev,
                                            cardNumberPattern: e.target.value,
                                          }))
                                        }
                                        className={compactInputClass}
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* PIN VALIDATION */}
                                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                                  <p className="text-[11px] font-bold text-slate-700 uppercase">
                                    PIN Validation
                                  </p>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                                        PIN Length
                                      </label>

                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="6"
                                        value={editData.pinLength}
                                        onChange={(e) =>
                                          setEditData((prev) => ({
                                            ...prev,
                                            pinLength: e.target.value,
                                          }))
                                        }
                                        className={compactInputClass}
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                                        PIN Regex
                                      </label>

                                      <input
                                        type="text"
                                        placeholder="^[0-9]{6}$"
                                        value={editData.pinPattern}
                                        onChange={(e) =>
                                          setEditData((prev) => ({
                                            ...prev,
                                            pinPattern: e.target.value,
                                          }))
                                        }
                                        className={compactInputClass}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* BRAND WEBSITE LINK */}
                              <div className="bg-white border border-slate-200 rounded-xl p-3">
                                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                                  Brand Website Link
                                </label>

                                <input
                                  type="url"
                                  placeholder="https://www.example.com"
                                  value={editData.brandLink}
                                  onChange={(e) =>
                                    setEditData((prev) => ({
                                      ...prev,
                                      brandLink: e.target.value,
                                    }))
                                  }
                                  className={compactInputClass}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
