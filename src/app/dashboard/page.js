"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import Link from "next/link";
import { Search, Bell, Calculator, Filter, Plus, ArrowLeftRight, Download, Printer, X } from "lucide-react";
import BottomNav from "../../components/BottomNav";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);

        // Smart reminder pop-up (unread Reminder/Alert)
        const notifRes = await axios.get(`${API_URL}/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const unread = (notifRes.data || []).find((n) => !n.isRead && (n.type === "Reminder" || n.type === "Alert"));
        if (unread) setPopup(unread);
      } catch (error) {
        console.error("Error fetching dashboard:", error);
      }
    };

    fetchData();
  }, []);

  const role = user?.role || data?.role || "Borrower";
  const isInvestor = role === "Investor";

  const summaryCard = useMemo(() => {
    if (!data?.summary) {
      return { title: "Available Amount", amount: 0, secondaryLabel: "Monthly", secondaryAmount: 0, accent: "text-emerald-600" };
    }

    if (role === "Investor") {
      return {
        title: "Available to Collect",
        amount: data.summary.totalGivenPending,
        secondaryLabel: "Monthly Earning",
        secondaryAmount: data.summary.monthlyInterestEarning,
        accent: "text-[#B42318]",
      };
    }

    if (role === "Borrower") {
      return {
        title: "Outstanding to Pay",
        amount: data.summary.totalTakenPending,
        secondaryLabel: "Monthly Expense",
        secondaryAmount: data.summary.monthlyInterestExpense,
        accent: "text-rose-600",
      };
    }

    return {
      title: "Net Exposure",
      amount: data.summary.totalGivenPending - data.summary.totalTakenPending,
      secondaryLabel: "Net Monthly",
      secondaryAmount: data.summary.monthlyInterestEarning - data.summary.monthlyInterestExpense,
      accent: "text-blue-600",
    };
  }, [data, role]);

  const dueList = useMemo(() => {
    if (!data?.upcomingDues) return [];
    if (role === "Investor") return data.upcomingDues.filter((d) => d.type === "Given");
    if (role === "Borrower") return data.upcomingDues.filter((d) => d.type === "Taken");
    return data.upcomingDues;
  }, [data, role]);

  const progress = data?.monthlyProgress || { dueThisMonth: 0, paidOrCollectedThisMonth: 0, progressPercent: 0, monthLabel: "" };
  const trend = useMemo(() => (Array.isArray(data?.monthlyTrend) ? data.monthlyTrend : []), [data?.monthlyTrend]);
  const primaryBtnClass = isInvestor ? "bg-[#B42318] hover:bg-[#9F1A10]" : "bg-[#5669FF] hover:bg-blue-700";
  const progressBarClass = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";
  const requestLabel = isInvestor ? "Borrower Requests" : "Requests";
  const trendBarClass = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";
  const trendPaidClass = isInvestor ? "bg-[#FDA29B]" : "bg-[#93C5FD]";

  const trendMaxDue = useMemo(() => {
    const max = Math.max(0, ...trend.map((t) => Number(t?.due || 0)));
    return max > 0 ? max : 1;
  }, [trend]);

  const downloadReport = async (path, filename) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert("Export failed");
    }
  };

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      {popup && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-6"
          onClick={() => setPopup(null)}
          role="button"
          tabIndex={0}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-xs font-bold ${popup.type === "Alert" ? "text-rose-600" : "text-amber-600"}`}>
                  {popup.type}
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-1">{popup.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(popup.createdAt).toLocaleString()}</p>
              </div>
              <button
                onClick={async () => {
                  try {
                    const API_URL = process.env.NEXT_PUBLIC_API_URL;
                    const token = localStorage.getItem("token");
                    await axios.put(
                      `${API_URL}/notifications/${popup._id}`,
                      {},
                      { headers: { Authorization: `Bearer ${token}` } }
                    );
                  } catch (e) {
                    // ignore
                  } finally {
                    setPopup(null);
                  }
                }}
                className="p-2 rounded-xl bg-slate-100 text-slate-700"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-3 flex gap-2">
              <Link
                href={isInvestor ? "/requests" : "/money"}
                className={`flex-1 ${primaryBtnClass} text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center`}
                onClick={() => setPopup(null)}
              >
                View
              </Link>
              <Link
                href="/notifications"
                className="flex-1 bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center"
                onClick={() => setPopup(null)}
              >
                Notifications
              </Link>
            </div>
          </div>
        </div>
      )}
      <div className="pt-12 px-6 pb-4 flex justify-between items-center bg-white rounded-b-[3rem] shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <img
            src={`https://ui-avatars.com/api/?name=${user?.name}&background=${isInvestor ? "B42318" : "0D8ABC"}&color=fff`}
            className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
            alt={user?.name || "User"}
          />
          <div>
            <h1 className="text-lg font-bold text-slate-800">Hello {user?.name?.split(" ")[0]}!</h1>
            <p className="text-xs text-slate-500">{role} Panel</p>
          </div>
        </div>
        <div className="flex gap-3 text-slate-600">
          <Link href="/calculator" aria-label="Open interest calculator">
            <Calculator size={24} />
          </Link>
          <Link href="/notifications">
            <Bell size={24} />
          </Link>
        </div>
      </div>

      <div className="px-6 space-y-5">
        <div className="bg-white rounded-full px-4 py-3 flex items-center shadow-sm">
          <Search className="text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search name, keyword..."
            className="flex-1 ml-3 outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
          <Filter className="text-slate-400" size={20} />
        </div>

        <div className="bg-white p-5 rounded-[2rem] shadow-sm">
          <div className="flex justify-between items-start mb-4 gap-3">
            <div>
              <p className="text-xs text-slate-500 mb-1">{summaryCard.title}</p>
              <h3 className={`text-3xl font-bold ${summaryCard.accent}`}>{formatINR(summaryCard.amount)}</h3>
            </div>
            <Link href="/requests" className={`${primaryBtnClass} text-white px-4 py-2 rounded-full text-xs font-medium shadow-md flex items-center gap-1`}>
              <ArrowLeftRight size={14} /> {requestLabel}
            </Link>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">
              {summaryCard.secondaryLabel}: <span className="font-bold text-slate-800">{formatINR(summaryCard.secondaryAmount)}</span>
            </span>
            <span className="text-slate-500">Approved Requests: {data?.requests?.approvedTotal || 0}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-sm font-semibold text-slate-700">Monthly Progress</h2>
            <span className="text-[10px] text-slate-400">{progress.monthLabel}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full mb-2">
            <div className={`h-full ${progressBarClass} rounded-full`} style={{ width: `${progress.progressPercent || 0}%` }} />
          </div>
          <div className="text-xs flex justify-between text-slate-600">
            <span>Due: {formatINR(progress.dueThisMonth)}</span>
            <span>{role === "Investor" ? "Collected" : "Paid"}: {formatINR(progress.paidOrCollectedThisMonth)}</span>
          </div>
        </div>

        {trend.length > 0 && (
          <div className="bg-white p-4 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-semibold text-slate-700">6 Month Trend</h2>
              <span className="text-[10px] text-slate-400">Due vs {role === "Investor" ? "Collected" : "Paid"}</span>
            </div>
            <div className="flex items-end justify-between gap-2 h-24">
              {trend.map((m) => {
                const due = Number(m?.due || 0);
                const paid = Number(m?.paid || 0);
                const dueH = Math.max(2, Math.round((due / trendMaxDue) * 100));
                const paidH = Math.max(2, Math.round((Math.min(paid, due) / trendMaxDue) * 100));
                return (
                  <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full max-w-[22px] h-20 bg-slate-100 rounded-full relative overflow-hidden">
                      <div className={`absolute bottom-0 left-0 right-0 ${trendBarClass}`} style={{ height: `${dueH}%` }} />
                      <div className={`absolute bottom-0 left-0 right-0 ${trendPaidClass}`} style={{ height: `${paidH}%` }} />
                    </div>
                    <span className="text-[9px] text-slate-500">{String(m.label || "").split(" ")[0]}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-3 text-[10px] text-slate-500">
              <div className="flex items-center gap-1">
                <span className={`inline-block w-2 h-2 rounded-full ${trendBarClass}`} />
                Due
              </div>
              <div className="flex items-center gap-1">
                <span className={`inline-block w-2 h-2 rounded-full ${trendPaidClass}`} />
                {role === "Investor" ? "Collected" : "Paid"}
              </div>
            </div>
          </div>
        )}

        {isInvestor && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-semibold text-slate-700">Borrowers Requests</h2>
              <Link href="/requests" className="text-xs text-[#B42318] font-semibold">View all</Link>
            </div>
            <div className="bg-white rounded-2xl p-3 shadow-sm space-y-2">
              {data?.incomingBorrowerRequests?.length > 0 ? (
                data.incomingBorrowerRequests.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.borrowerName}</p>
                      <p className="text-[11px] text-slate-500">{item.borrowerEmail}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#B42318]">{formatINR(item.amount)}</p>
                      <p className="text-[10px] text-slate-400">{item.interestRate}% | {item.durationMonths}m</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-2">No pending borrower requests.</p>
              )}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Payments Due</h2>
          {dueList.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {dueList.map((pay) => (
                <div key={pay.id} className="min-w-[100px] flex flex-col items-center">
                  <div className="bg-white p-2 rounded-2xl shadow-sm w-full text-center relative mb-[-15px] z-10">
                    <p className={`${pay.type === "Given" ? (isInvestor ? "text-[#B42318]" : "text-emerald-500") : "text-red-500"} font-bold text-sm`}>
                      {formatINR(pay.amount)}
                    </p>
                    <p className="text-[10px] text-slate-400">{pay.label}</p>
                  </div>
                  <img
                    src={`https://ui-avatars.com/api/?name=${pay.name}&background=random`}
                    className="w-12 h-12 rounded-full border-2 border-white shadow-md z-20"
                    alt={pay.name}
                  />
                  <p className="text-[10px] font-semibold text-slate-600 mt-1">{pay.name.split(" ")[0]}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-white/50 rounded-2xl text-center text-xs text-slate-400">No due payments.</div>
          )}
        </div>

        <Link
          href="/transactions/new"
          className={`w-full ${primaryBtnClass} text-white py-4 rounded-2xl font-semibold shadow-lg ${isInvestor ? "shadow-red-200" : "shadow-blue-200"} flex items-center justify-center gap-2`}
        >
          <Plus size={20} />
          {role === "Borrower" ? "Add Borrowing" : "Add Transaction"}
        </Link>

        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Recent Activity</h2>
          <div className="bg-white rounded-[2rem] p-4 shadow-sm space-y-4">
            {data?.recentActivity?.length > 0 ? (
              data.recentActivity.map((item, idx) => (
                <Link
                  href={`/transactions/${item.id}`}
                  key={idx}
                  className="flex items-center justify-between border-b border-slate-50 last:border-0 pb-3 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold overflow-hidden">
                      <img src={`https://ui-avatars.com/api/?name=${item.name}&background=random`} alt={item.name} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800">{item.name}</p>
                      <p className="text-[10px] text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${item.isPositive ? (isInvestor ? "text-[#B42318]" : "text-emerald-600") : "text-orange-600"}`}>
                      {item.isPositive ? "+" : "-"} {formatINR(item.amount)}
                    </p>
                    <p className="text-[10px] text-slate-400">Principal</p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center text-xs text-slate-400 py-4">No recent activity</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Reports</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => downloadReport("/reports/transactions.csv", "transactions.csv")}
              className={`px-4 py-3 rounded-2xl text-xs font-bold text-white flex items-center justify-center gap-2 ${primaryBtnClass}`}
            >
              <Download size={16} /> Transactions CSV
            </button>
            <button
              onClick={() => downloadReport("/reports/payments.csv", "payments.csv")}
              className="px-4 py-3 rounded-2xl text-xs font-bold bg-slate-900 text-white flex items-center justify-center gap-2"
            >
              <Download size={16} /> Payments CSV
            </button>
          </div>
          <Link
            href="/report"
            className="mt-3 w-full px-4 py-3 rounded-2xl text-xs font-bold bg-slate-100 text-slate-800 flex items-center justify-center gap-2"
          >
            <Printer size={16} /> Print / Save as PDF
          </Link>
        </div>
      </div>

      <BottomNav />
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
