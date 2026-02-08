"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, ChevronDown } from "lucide-react";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

export default function InterestCalculatorPage() {
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const accent = isInvestor ? "text-[#B42318]" : "text-[#5669FF]";
  const chipBg = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";

  const [principal, setPrincipal] = useState("10000");
  const [rate, setRate] = useState("3");
  const [frequency, setFrequency] = useState("Monthly"); // Monthly | Yearly
  const [interestType, setInterestType] = useState("Simple"); // Simple | Compound
  const [periodMonths, setPeriodMonths] = useState("10");

  const computed = useMemo(() => {
    const p = Math.max(0, Number(principal) || 0);
    const r = Math.max(0, Number(rate) || 0) / 100;
    const months = Math.max(0, Math.floor(Number(periodMonths) || 0));

    const periods = frequency === "Yearly" ? months / 12 : months;

    let interest = 0;
    if (p > 0 && r > 0 && periods > 0) {
      if (interestType === "Compound") {
        const amount = p * Math.pow(1 + r, periods);
        interest = amount - p;
      } else {
        interest = p * r * periods;
      }
    }

    const totalPayable = p + interest;
    const perMonth = months > 0 ? totalPayable / months : 0;

    return {
      principal: round2(p),
      interest: round2(interest),
      totalPayable: round2(totalPayable),
      months,
      perMonth: round2(perMonth),
    };
  }, [principal, rate, frequency, interestType, periodMonths]);

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-slate-700" aria-label="Back">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Interest Calculator</h1>
        </div>
      </div>

      <div className="px-6 mt-6 space-y-5">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] text-slate-500 font-semibold">Net interest</p>
              <p className={`text-2xl font-extrabold mt-1 ${accent}`}>{formatINR(computed.interest)}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-500">
                Loan amount{" "}
                <span className="font-bold text-slate-800">{formatINR(computed.principal)}</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Total payable{" "}
                <span className="font-bold text-slate-800">{formatINR(computed.totalPayable)}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 text-[11px] text-slate-500">
            Total period:{" "}
            <span className="font-semibold text-slate-800">
              {computed.months || 0} month{computed.months === 1 ? "" : "s"}
            </span>{" "}
            {computed.months > 0 && (
              <span className="text-slate-500">
                ({formatINR(computed.perMonth)} / month)
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
          <Row label="Primary amount">
            <input
              inputMode="numeric"
              type="number"
              className="w-full text-right bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-sm font-semibold text-slate-800"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="0"
            />
          </Row>

          <Row label="Interest">
            <div className="grid grid-cols-[1fr_52px] gap-2 items-center">
              <input
                inputMode="decimal"
                type="number"
                step="0.01"
                className="w-full text-right bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-sm font-semibold text-slate-800"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="0"
              />
              <div className="h-full bg-[#F1F5F9] rounded-xl flex items-center justify-center text-slate-600 font-bold text-sm">
                %
              </div>
            </div>
          </Row>

          <Row label="Interest frequency">
            <div className="relative">
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full appearance-none bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-sm font-semibold text-slate-800"
              >
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 text-slate-400" size={16} />
            </div>
          </Row>

          <Row label="Interest type">
            <div className="relative">
              <select
                value={interestType}
                onChange={(e) => setInterestType(e.target.value)}
                className="w-full appearance-none bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-sm font-semibold text-slate-800"
              >
                <option value="Simple">Simple Interest</option>
                <option value="Compound">Compound Interest</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 text-slate-400" size={16} />
            </div>
          </Row>

          <Row label="Interest period">
            <div className="grid grid-cols-[1fr_52px] gap-2 items-center">
              <input
                inputMode="numeric"
                type="number"
                className="w-full text-right bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-sm font-semibold text-slate-800"
                value={periodMonths}
                onChange={(e) => setPeriodMonths(e.target.value)}
                placeholder="0"
              />
              <div className="h-full bg-[#F1F5F9] rounded-xl flex items-center justify-center text-slate-500">
                <CalendarDays size={18} />
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Enter months. If frequency is yearly, months are converted to years.
            </p>
          </Row>
        </div>

        <div className="flex items-center justify-center">
          <span className={`text-[10px] text-white px-3 py-1 rounded-full ${chipBg}`}>
            Updates in real time (does not save)
          </span>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 items-center">
      <p className="text-[11px] text-slate-500 font-semibold">{label}</p>
      <div>{children}</div>
    </div>
  );
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}
