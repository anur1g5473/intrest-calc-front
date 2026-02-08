"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, Calculator, Info, MoreHorizontal, Download } from "lucide-react";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

export default function MoneyPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Outstanding");
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const activeTabClass = isInvestor ? "bg-[#B42318] text-white shadow-md" : "bg-[#5669FF] text-white shadow-md";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const [txnRes, paymentRes] = await Promise.all([
          axios.get(`${API_URL}/transactions`, { headers }),
          axios.get(`${API_URL}/payments`, { headers }),
        ]);

        setTransactions(txnRes.data || []);
        setPayments(paymentRes.data || []);
      } catch (error) {
        console.error("Error", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
      alert("Download failed");
    }
  };

  const categorized = {
    Upcoming: [],
    Outstanding: [],
  };

  const roleTxns = transactions.filter((t) => {
    if (role === "Investor") return t.type === "Given";
    if (role === "Borrower") return t.type === "Taken";
    return true;
  });

  roleTxns.forEach((txn) => {
    if (txn.status !== "Active") return;

    const due = getDueInfo(txn);
    const item = {
      ...txn,
      amountDue: getInstallmentAmount(txn),
      dueLabel: due.label,
      isLate: due.isLate,
    };

    if (due.isLate) {
      categorized.Outstanding.push(item);
    } else {
      categorized.Upcoming.push(item);
    }
  });

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="pt-8 px-6 pb-4 bg-white sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <Link href="/dashboard">
            <ArrowLeft className="text-slate-800" />
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Money</h1>
          <div className="flex gap-4 text-slate-600">
            <Calculator size={20} />
            <Info size={20} />
          </div>
        </div>

        <div className="bg-[#F1F5F9] p-1.5 rounded-xl flex">
          {["Upcoming", "Outstanding", "Transactions"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === tab
                  ? activeTabClass
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 mt-4 space-y-3">
        <div className="flex justify-between items-end mb-2">
          <h2 className="text-sm font-bold text-slate-700">Accounts</h2>
          {activeTab === "Transactions" && (
            <button
              onClick={() => downloadReport("/reports/payments.csv", "payments.csv")}
              className="text-[10px] text-slate-500 underline flex items-center gap-1"
            >
              <Download size={10} />
              Download statement
            </button>
          )}
        </div>

        {(activeTab === "Upcoming" || activeTab === "Outstanding") &&
          (loading ? (
            <div className="text-center py-10 text-slate-400 text-xs">Loading...</div>
          ) : categorized[activeTab].length > 0 ? (
            categorized[activeTab].map((item) => (
              <Link
                key={item._id}
                href={`/transactions/${item._id}`}
                className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={`https://ui-avatars.com/api/?name=${item.account.name}&background=random`}
                    className="w-12 h-12 rounded-full"
                    alt={item.account.name}
                  />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{item.account.name}</h3>
                    <p
                      className={`text-[10px] font-medium ${
                        item.isLate ? "text-red-500" : "text-slate-400"
                      }`}
                    >
                      {item.dueLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className={`text-[10px] font-bold ${isInvestor ? "text-[#B42318]" : "text-red-500"}`}>
                      {isInvestor ? "To Collect" : "To Pay"}
                    </p>
                    <p className={`text-sm font-bold ${isInvestor ? "text-[#B42318]" : "text-red-500"}`}>
                      {formatINR(item.amountDue)}
                    </p>
                  </div>
                  <div className="text-slate-300">
                    <MoreHorizontal size={20} />
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              No {activeTab.toLowerCase()} payments found.
            </div>
          ))}

        {activeTab === "Transactions" &&
          (loading ? (
            <div className="text-center py-10 text-slate-400 text-xs">Loading...</div>
          ) : payments.length > 0 ? (
            <div className="space-y-3">
              {payments.map((payment) => (
                <TransactionRow key={payment._id} payment={payment} isInvestor={isInvestor} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              No payment records yet.
            </div>
          ))}
      </div>

      <BottomNav />
    </div>
  );
}

function TransactionRow({ payment, isInvestor }) {
  const name = payment?.transaction?.account?.name || "Unknown";
  const date = payment?.date
    ? new Date(payment.date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
      })
    : "-";
  const txnId = payment?.transaction?._id;
  const accent = isInvestor ? "text-[#B42318]" : "text-[#5669FF]";

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img
          src={`https://ui-avatars.com/api/?name=${name}&background=random`}
          className="w-10 h-10 rounded-full"
          alt={name}
        />
        <div>
          <p className="text-[10px] text-red-500 font-bold">Paid to</p>
          <h3 className="font-bold text-slate-800 text-sm">{name}</h3>
          <p className="text-[10px] text-slate-400">{payment?.note || payment?.method || "Payment"}</p>
        </div>
      </div>

      <div className="text-center">
        <p className="text-[10px] text-slate-400">Payment</p>
        <p className="text-sm font-bold text-slate-600">{formatINR(payment.amount || 0)}</p>
      </div>

      <div className="text-right">
        <p className="text-[10px] text-slate-400">{date}</p>
        <Link href={txnId ? `/transactions/${txnId}` : "/money"} className={`text-[10px] font-bold ${accent} mt-1 inline-block`}>
          Edit
        </Link>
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

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function diffInDays(later, earlier) {
  const ms = startOfDay(later) - startOfDay(earlier);
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function getInstallmentAmount(txn) {
  return Math.round((txn.principalAmount * txn.interestRate) / 100);
}

function getDueInfo(txn) {
  const now = startOfDay(new Date());
  const startDate = startOfDay(new Date(txn.startDate));
  if (now < startDate) {
    return { isLate: false, label: "Starts later" };
  }

  const dueDate = getCycleDueDate(txn, now, startDate);
  const dayDiff = diffInDays(now, dueDate);
  const ddmmyy = dueDate.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" });

  if (dayDiff > 0) {
    return { isLate: true, label: `${dayDiff} day${dayDiff > 1 ? "s" : ""} late` };
  }
  if (dayDiff === 0) {
    return { isLate: false, label: `${ddmmyy} (Today)` };
  }
  if (dayDiff === -1) {
    return { isLate: false, label: `${ddmmyy} (Tomorrow)` };
  }

  return {
    isLate: false,
    label: ddmmyy,
  };
}

function getCycleDueDate(txn, now, startDate) {
  const startDay = startDate.getDate();

  if (txn.interestFrequency === "Yearly") {
    const year = now.getFullYear();
    const month = startDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const candidate = new Date(year, month, Math.min(startDay, lastDay));
    if (candidate < startDate) return startDate;
    return candidate;
  }

  const year = now.getFullYear();
  const month = now.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const candidate = new Date(year, month, Math.min(startDay, lastDay));

  if (candidate < startDate) return startDate;
  return candidate;
}
