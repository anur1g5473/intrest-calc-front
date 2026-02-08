"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { getMaskedCard, getSelectedCardId, loadCards } from "../../../../lib/paymentCards";

export default function LoanSummaryPage() {
  const router = useRouter();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [cards] = useState(() => loadCards());
  const [selectedCardId] = useState(() => getSelectedCardId() || loadCards()[0]?.id || null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/transactions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    if (id) fetchDetails();
  }, [id]);

  const selectedCard = useMemo(
    () => cards.find((card) => card.id === selectedCardId) || cards[0],
    [cards, selectedCardId]
  );

  if (!data)
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" />
      </div>
    );

  const installmentAmount = Math.round((data.principalAmount * data.interestRate) / 100);
  const loanTerm = Math.max(1, Math.round((data.calculations?.daysElapsed || 30) / 30));

  return (
    <div className="pb-32 bg-[#E2E8F0] min-h-screen">
      <div className="pt-8 px-6 pb-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="text-slate-800">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-slate-800">Loan Summary</h1>
      </div>

      <div className="px-6 mt-4">
        <div className="bg-white rounded-[2rem] p-6 shadow-sm">
          <div className="bg-[#E2E8F0] p-4 rounded-xl flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-bold text-blue-600 text-[10px]">
              {selectedCard?.brand?.slice(0, 3)?.toUpperCase() || "CRD"}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">{selectedCard?.bank || "Saved card"}</p>
              <p className="text-[10px] text-slate-400">{getMaskedCard(selectedCard)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Card Type</span>
              <span className="font-bold text-slate-800">{selectedCard?.brand || "Debit"}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Total Amount</span>
              <span className="font-bold text-slate-800">{formatINR(data.principalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Loan Term</span>
              <span className="font-bold text-slate-800">{loanTerm} months</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Interest Rate</span>
              <span className="font-bold text-slate-800">{data.interestRate}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Monthly Installment</span>
              <span className="font-bold text-slate-800">{formatINR(installmentAmount)}</span>
            </div>

            <div className="border-t border-slate-100 my-4" />

            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">To be paid</span>
              <span className="font-bold text-red-500">{formatINR(installmentAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/0">
        <Link
          href={`/payment/${id}/pin?amount=${installmentAmount}`}
          className="w-full bg-[#5669FF] text-white font-bold py-4 rounded-[2rem] shadow-lg flex items-center justify-center"
        >
          Pay Now
        </Link>

        <div className="mt-4 bg-[#5669FF] rounded-full p-2 mx-auto w-3/4 h-12 opacity-80 flex items-center justify-center gap-6">
          <div className="w-4 h-4 bg-white/20 rounded-full" />
          <div className="w-20 h-4 bg-white/20 rounded-full" />
          <div className="w-4 h-4 bg-white/20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}
