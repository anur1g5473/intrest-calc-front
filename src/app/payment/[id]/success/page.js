"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const amount = Number(searchParams.get("amount") || 0);
  const date = new Date().toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="bg-[#E2E8F0] min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="bg-white p-10 rounded-[2rem] shadow-sm w-full max-w-sm flex flex-col items-center">
        <div className="w-24 h-24 bg-[#E0E5FF] rounded-full flex items-center justify-center mb-6 relative">
          <div className="w-16 h-16 bg-[#5669FF] rounded-full flex items-center justify-center shadow-lg animate-bounce">
            <Check className="text-white w-8 h-8" strokeWidth={4} />
          </div>
        </div>

        <h1 className="text-xl font-bold text-slate-800 mb-2">Payment Successful</h1>
        <p className="text-xs text-slate-400 mb-8">{date}</p>

        <p className="text-sm text-slate-500 mb-1">Total Payment</p>
        <h2 className="text-3xl font-bold text-[#5669FF] mb-10">{formatINR(amount)}</h2>

        <div className="flex gap-3 w-full">
          <button className="flex-1 py-3 rounded-full bg-[#5669FF] text-white text-xs font-bold shadow-md">
            View Receipt
          </button>
          <Link
            href="/dashboard"
            className="flex-1 py-3 rounded-full bg-[#3D52D5] text-white text-xs font-bold shadow-md flex items-center justify-center"
          >
            Back Home
          </Link>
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
