"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

export default function ReportPage() {
  const [dashboard, setDashboard] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };
        const [dRes, tRes] = await Promise.all([
          axios.get(`${API_URL}/dashboard`, { headers }),
          axios.get(`${API_URL}/transactions`, { headers }),
        ]);
        setDashboard(dRes.data);
        setTransactions(tRes.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const summary = dashboard?.summary || {};
  const role = dashboard?.role || "Borrower";

  const totals = useMemo(() => {
    const active = transactions.filter((t) => t.status === "Active");
    const totalPrincipal = active.reduce((sum, t) => sum + Number(t.principalAmount || 0), 0);
    const totalRemaining = active.reduce((sum, t) => sum + Number(t.calculations?.remainingBalance || 0), 0);
    return { totalPrincipal, totalRemaining, count: active.length };
  }, [transactions]);

  if (loading) {
    return <div className="p-10 text-center text-slate-400">Loading report...</div>;
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-700 font-semibold">
          <ArrowLeft size={18} /> Back
        </Link>
        <button onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
          <Printer size={16} /> Print
        </button>
      </div>

      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-extrabold text-slate-900">Living Ledger Report</h1>
        <p className="text-sm text-slate-500 mt-1">Role: {role} | Generated: {new Date().toLocaleString()}</p>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <Card label="Total Transactions" value={String(totals.count)} />
          <Card label="Total Principal" value={formatINR(totals.totalPrincipal)} />
          <Card label="Total Remaining" value={formatINR(totals.totalRemaining)} />
          <Card
            label="Net Position"
            value={formatINR(Number(summary.totalGivenPending || 0) - Number(summary.totalTakenPending || 0))}
          />
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3">Summary</h2>
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <Row k="Total Given Pending" v={formatINR(summary.totalGivenPending || 0)} />
            <Row k="Total Taken Pending" v={formatINR(summary.totalTakenPending || 0)} />
            <Row k="Monthly Interest Earning" v={formatINR(summary.monthlyInterestEarning || 0)} />
            <Row k="Monthly Interest Expense" v={formatINR(summary.monthlyInterestExpense || 0)} />
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3">Active Transactions</h2>
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-5 gap-2 px-4 py-3 bg-slate-50 text-[10px] font-bold text-slate-600">
              <div>Date</div>
              <div>Name</div>
              <div>Type</div>
              <div>Principal</div>
              <div>Remaining</div>
            </div>
            {transactions.filter((t) => t.status === "Active").map((t) => (
              <div key={t._id} className="grid grid-cols-5 gap-2 px-4 py-3 text-xs border-t border-slate-100">
                <div className="text-slate-600">{new Date(t.startDate).toLocaleDateString()}</div>
                <div className="font-semibold text-slate-900">{t.account?.name || "-"}</div>
                <div className="text-slate-700">{t.type}</div>
                <div className="text-slate-900">{formatINR(t.principalAmount)}</div>
                <div className="text-slate-900">{formatINR(t.calculations?.remainingBalance || 0)}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[10px] text-slate-400 mt-8">
          Tip: Use the dashboard CSV exports for Excel. Use Print to save as PDF.
        </p>
      </div>
    </div>
  );
}

function Card({ label, value }) {
  return (
    <div className="border border-slate-200 rounded-2xl p-4">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="text-lg font-extrabold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 text-sm border-t border-slate-100 first:border-t-0">
      <span className="text-slate-600">{k}</span>
      <span className="font-bold text-slate-900">{v}</span>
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
