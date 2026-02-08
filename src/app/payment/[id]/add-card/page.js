"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { loadCards, saveCards, saveSelectedCardId } from "../../../../lib/paymentCards";

export default function AddCardPage() {
  const router = useRouter();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    brand: "Visa",
    bank: "",
    cardholderName: "",
    number: "",
    expiry: "",
    cvv: "",
  });

  const setField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const number = formData.number.replace(/\s+/g, "");
    if (!formData.bank.trim()) return "Bank name is required.";
    if (!formData.cardholderName.trim()) return "Cardholder name is required.";
    if (!/^\d{12,19}$/.test(number)) return "Card number must be 12-19 digits.";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.expiry)) return "Expiry must be in MM/YY format.";
    if (!/^\d{3,4}$/.test(formData.cvv)) return "CVV must be 3 or 4 digits.";
    return "";
  };

  const handleSave = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    const digits = formData.number.replace(/\s+/g, "");
    const newCard = {
      id: `card_${Date.now()}`,
      bank: formData.bank.trim(),
      brand: formData.brand,
      cardholderName: formData.cardholderName.trim(),
      last4: digits.slice(-4),
      expiry: formData.expiry,
    };

    const existing = loadCards();
    const updated = [newCard, ...existing];
    saveCards(updated);
    saveSelectedCardId(newCard.id);

    router.push(`/payment/${id}/select`);
  };

  return (
    <div className="pb-10 bg-[#E2E8F0] min-h-screen">
      <div className="pt-8 px-6 pb-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="text-slate-800">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-slate-800">Card Attach</h1>
      </div>

      <div className="px-6 mt-2">
        <p className="text-xs text-slate-500 mb-6">
          Add your card details to complete this payment quickly and securely.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">Card Type</label>
            <select
              value={formData.brand}
              onChange={(e) => setField("brand", e.target.value)}
              className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm"
            >
              <option>Visa</option>
              <option>Mastercard</option>
              <option>RuPay</option>
              <option>Amex</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">Bank Name</label>
            <input
              type="text"
              value={formData.bank}
              onChange={(e) => setField("bank", e.target.value)}
              placeholder="Enter bank name"
              className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">Cardholder Name</label>
            <input
              type="text"
              value={formData.cardholderName}
              onChange={(e) => setField("cardholderName", e.target.value)}
              placeholder="Enter name"
              className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">Card Number</label>
            <input
              type="text"
              inputMode="numeric"
              value={formData.number}
              onChange={(e) => setField("number", e.target.value.replace(/[^\d ]/g, ""))}
              placeholder="Enter number"
              className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm placeholder:text-slate-400"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-800 mb-2">Expiration Date</label>
              <input
                type="text"
                inputMode="numeric"
                value={formData.expiry}
                onChange={(e) => setField("expiry", e.target.value.replace(/[^\d/]/g, ""))}
                placeholder="MM/YY"
                className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm placeholder:text-slate-400"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-800 mb-2">CVV</label>
              <input
                type="password"
                inputMode="numeric"
                value={formData.cvv}
                onChange={(e) => setField("cvv", e.target.value.replace(/\D/g, ""))}
                placeholder="CVV"
                className="w-full bg-white p-4 rounded-xl text-sm outline-none shadow-sm placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-xs text-red-500 mt-4">{error}</p>}

        <div className="mt-12 flex justify-center">
          <button
            onClick={handleSave}
            disabled={submitting}
            className="bg-[#5669FF] text-white font-bold py-3 px-12 rounded-full shadow-lg hover:bg-blue-700 transition disabled:opacity-70"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
