"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Search, Filter, PieChart, ArrowLeft } from "lucide-react";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

export default function PortfolioPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState({ items: [], total: 0 });
  const role = user?.role || "Borrower";
  const isBoth = role === "Both";
  const initialMode = role === "Borrower" ? "Taken" : "Given";
  const [mode, setMode] = useState(initialMode); // Given (lending) or Taken (borrowing)

  useEffect(() => {
    setMode(role === "Borrower" ? "Taken" : "Given");
  }, [role]);

  const isLendingMode = mode === "Given";
  const accent = isLendingMode ? "text-[#B42318]" : "text-[#5669FF]";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");

        const res = await axios.get(`${API_URL}/transactions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTransactions(res.data || []);
      } catch (error) {
        console.error("Error fetching portfolio", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const list = Array.isArray(transactions) ? transactions : [];
    return list.filter((t) => t?.type === mode);
  }, [transactions, mode]);

  useEffect(() => {
    setChartData(processData(filtered, isLendingMode));
  }, [filtered, isLendingMode]);

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <Link href="/dashboard" className="text-slate-700">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-xl font-bold text-slate-800">Portfolio</h1>
          <div className="ml-auto flex gap-3">
            <Filter size={24} className="text-slate-400" />
          </div>
        </div>

        <div className="bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center">
          <Search className="text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search transactions..."
            className="flex-1 ml-3 bg-transparent outline-none text-sm text-slate-700"
          />
        </div>
      </div>

      <div className="px-6 space-y-6 mt-6">
        {isBoth && (
          <div className="bg-[#F1F5F9] p-1 rounded-xl flex">
            <button
              onClick={() => setMode("Given")}
              className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                mode === "Given" ? "bg-[#B42318] text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Lending
            </button>
            <button
              onClick={() => setMode("Taken")}
              className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                mode === "Taken" ? "bg-[#5669FF] text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Borrowing
            </button>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            {isLendingMode ? "Investment Distribution" : "Borrowing Distribution"}
          </h2>
          <div className="bg-white p-6 rounded-[2rem] shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs text-slate-500 mb-1">{isLendingMode ? "Total Lent" : "Total Borrowed"}</p>
                <h3 className={`text-2xl font-bold ${accent}`}>{formatINR(chartData.total)}</h3>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div
                className="relative w-32 h-32 rounded-full flex-shrink-0"
                style={{
                  background:
                    chartData.items.length > 0
                      ? `conic-gradient(${chartData.items
                          .map((item, i, arr) => {
                            const prevPercent = arr.slice(0, i).reduce((sum, x) => sum + x.percent, 0);
                            return `${item.color} 0 ${prevPercent + item.percent}%`;
                          })
                          .join(", ")})`
                      : "#e2e8f0",
                }}
              >
                <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                  <PieChart className="text-slate-300" size={24} />
                </div>
              </div>

              <div className="flex-1 space-y-3">
                {chartData.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                      <span className="text-slate-600 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-800">{item.percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            {isLendingMode ? "Lending Performance" : "Borrowing Performance"}
          </h2>
          <div className="bg-white rounded-[2rem] p-4 shadow-sm space-y-4">
            {loading ? (
              <div className="text-center py-6 text-slate-400">Loading...</div>
            ) : filtered.length > 0 ? (
              filtered
                .map((t, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between border-b border-slate-50 last:border-0 pb-3 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://ui-avatars.com/api/?name=${t.account.name}&background=random`}
                        className="w-10 h-10 rounded-full"
                        alt={t.account.name}
                      />
                      <div>
                        <p className="font-bold text-sm text-slate-800">{t.account.name}</p>
                        <p className="text-[10px] text-slate-400">{new Date(t.startDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-slate-800">{formatINR(t.principalAmount)}</p>
                      <p className={`text-[10px] font-semibold flex items-center justify-end gap-1 ${accent}`}>
                        {t.interestRate}% {isLendingMode ? "Return" : "Cost"}
                      </p>
                    </div>
                  </div>
                ))
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">
                {isLendingMode
                  ? "No lending found. Add a \"Given\" transaction."
                  : "No borrowings found. Add a \"Taken\" transaction."}
              </div>
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function processData(txns, isInvestor) {
  const map = {};
  let totalValue = 0;

  txns.forEach((t) => {
    if (!map[t.account.name]) map[t.account.name] = 0;
    map[t.account.name] += Number(t.principalAmount || 0);
    totalValue += Number(t.principalAmount || 0);
  });

  const processed = Object.keys(map)
    .map((name, index) => ({
      name,
      value: map[name],
      percent: totalValue > 0 ? Math.round((map[name] / totalValue) * 100) : 0,
      color: getColor(index, isInvestor),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);

  return { items: processed, total: totalValue };
}

function getColor(i, isInvestor) {
  const investor = ["#B42318", "#F04438", "#FDB022", "#027A48", "#A0A0A0"];
  const borrower = ["#5669FF", "#00C48C", "#FFB800", "#FF3B30", "#A0A0A0"];
  const colors = isInvestor ? investor : borrower;
  return colors[i % colors.length];
}

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}
