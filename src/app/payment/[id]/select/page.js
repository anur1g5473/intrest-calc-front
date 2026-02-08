"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import {
  getBrandLabel,
  getMaskedCard,
  getSelectedCardId,
  loadCards,
  saveSelectedCardId,
} from "../../../../lib/paymentCards";

export default function SelectPaymentPage() {
  const { id } = useParams();
  const router = useRouter();

  const [cards] = useState(() => loadCards());
  const [selectedCard, setSelectedCard] = useState(() => {
    const list = loadCards();
    const selected = getSelectedCardId();
    const fallback = list[0]?.id || null;
    return selected && list.some((c) => c.id === selected) ? selected : fallback;
  });

  const selectedExists = useMemo(
    () => cards.some((card) => card.id === selectedCard),
    [cards, selectedCard]
  );

  const handleSelect = (cardId) => {
    setSelectedCard(cardId);
    saveSelectedCardId(cardId);
  };

  return (
    <div className="pb-32 bg-[#E2E8F0] min-h-screen">
      <div className="pt-8 px-6 pb-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="text-slate-800">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-slate-800">Payment</h1>
        <div className="w-6" />
      </div>

      <div className="px-6 mt-4">
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          Repayment will be automatically collected from the card linked to your account.
        </p>

        <h2 className="text-sm font-bold text-slate-800 mb-4">Recent Cards</h2>

        <div className="space-y-4">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => handleSelect(card.id)}
              className={`p-4 rounded-2xl flex items-center justify-between border-2 transition-all cursor-pointer ${
                selectedCard === card.id
                  ? "bg-white border-blue-500 shadow-md"
                  : "bg-white border-transparent opacity-80"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedCard === card.id ? "border-[#5669FF]" : "border-slate-300"
                  }`}
                >
                  {selectedCard === card.id && <div className="w-2.5 h-2.5 bg-[#5669FF] rounded-full" />}
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">{card.bank}</p>
                  <p className="text-[10px] text-slate-400">{getMaskedCard(card)}</p>
                </div>
              </div>

              <div className="font-bold text-blue-800 text-xs italic opacity-80">{getBrandLabel(card)}</div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Link
            href={`/payment/${id}/add-card`}
            className="text-sm font-bold text-slate-600 underline flex items-center gap-2"
          >
            <Plus size={16} /> Add another card
          </Link>
        </div>
      </div>

      <div className="fixed bottom-6 left-6 right-6">
        <Link
          href={selectedExists ? `/payment/${id}/summary` : `/payment/${id}/add-card`}
          className="w-full bg-[#5669FF] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
