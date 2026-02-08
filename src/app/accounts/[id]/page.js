"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, MoreHorizontal } from "lucide-react";
import BottomNav from "../../../components/BottomNav";

export default function AccountDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/accounts/${id}/ledger`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) run();
  }, [id]);

  const totals = data?.totals || {};
  const account = data?.account || {};
  const transactions = data?.transactions || [];

  const headlineValue = (totals.outstandingGiven || 0) + (totals.outstandingTaken || 0);
  const headline = { label: "Total Outstanding", value: headlineValue };

  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading...</div>;
  }

  if (!data) {
    return (
      <div className="p-10 text-center">
        <p className="text-slate-600">Account not found</p>
        <button className="mt-4 text-blue-600 font-semibold" onClick={() => router.push("/accounts")}>
          Back to Accounts
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => router.back()} className="text-slate-700">
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-800">{account.name}</h1>
            <p className="text-xs text-slate-500">{account.type}</p>
          </div>
          <MoreHorizontal className="text-slate-300" />
        </div>

        <div className="bg-[#F1F5F9] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500">{headline.label}</p>
            <p className="text-xl font-extrabold text-slate-900">{formatINR(headline.value)}</p>
          </div>
          <div className="text-right text-[10px] text-slate-600">
            <p>Given: {formatINR(totals.outstandingGiven || 0)}</p>
            <p>Taken: {formatINR(totals.outstandingTaken || 0)}</p>
          </div>
        </div>
      </div>

      <div className="px-6 mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <MiniCard label="Total Paid" value={formatINR(totals.totalPaid || 0)} />
          <MiniCard label="Total Interest" value={formatINR(totals.totalInterest || 0)} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Transactions</h2>
          {transactions.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-400">
              No transactions for this account yet.
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((t) => (
                <Link
                  key={t._id}
                  href={`/transactions/${t._id}`}
                  className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs text-slate-500">{new Date(t.startDate).toLocaleDateString()}</p>
                    <p className="text-sm font-bold text-slate-800">{t.type}</p>
                    <p className="text-[10px] text-slate-400">
                      {t.interestRate}% {t.interestType} | {t.interestFrequency}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">{formatINR(t.principalAmount)}</p>
                    <p className="text-[10px] text-slate-500">Remaining: {formatINR(t.calculations?.remainingBalance || 0)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="text-base font-extrabold text-slate-900 mt-1">{value}</p>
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
