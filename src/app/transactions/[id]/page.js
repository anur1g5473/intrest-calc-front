"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, Loader2, MoreHorizontal } from "lucide-react";
import BottomNav from "../../../components/BottomNav";

export default function MyLoanPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [extMonths, setExtMonths] = useState("1");
  const [extNote, setExtNote] = useState("");
  const [extSaving, setExtSaving] = useState(false);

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
        console.error("Error", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
  }, [id]);

  const refresh = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const token = localStorage.getItem("token");
    const res = await axios.get(`${API_URL}/transactions/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setData(res.data);
  };

  const addExtension = async () => {
    const n = Number(extMonths);
    if (!Number.isFinite(n) || n <= 0) return;
    setExtSaving(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_URL}/transactions/${id}/extensions`,
        { monthsAdded: n, note: extNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setExtNote("");
      await refresh();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add extension");
    } finally {
      setExtSaving(false);
    }
  };

  const nextDueDate = useMemo(() => {
    if (!data?.startDate) return new Date();
    return getNextDueDate(data.startDate, data.interestFrequency);
  }, [data]);

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center bg-[#E2E8F0]">
        <Loader2 className="animate-spin text-slate-700" />
      </div>
    );

  if (!data) return <div className="p-10 text-center">Transaction not found</div>;

  const { account, calculations } = data;
  const refNumber = `FS${id.substring(0, 4).toUpperCase()}KV`;
  const formattedDate = nextDueDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const totalAmount = calculations?.totalAmountWithInterest || 0;
  const totalPaid = calculations?.totalPaid || 0;
  const percentage = totalAmount > 0 ? Math.round((totalPaid / totalAmount) * 100) : 0;
  const installmentAmount = Math.round((data.principalAmount * data.interestRate) / 100);
  const installmentLabel = data.interestFrequency === "Yearly" ? "Yearly Installment" : "Monthly Installment";
  const accent = data.type === "Given" ? "text-[#B42318]" : "text-[#5669FF]";
  const accentBg = data.type === "Given" ? "bg-[#B42318] hover:bg-[#9F1A10] shadow-red-200" : "bg-[#5669FF] hover:bg-blue-700 shadow-blue-200";
  const accentStroke = data.type === "Given" ? "#B42318" : "#5669FF";

  return (
    <div className="pb-32 bg-[#E2E8F0] min-h-screen">
      <div className="px-6 pt-8 pb-4 flex items-center justify-between">
        <Link href="/dashboard" className="text-slate-800">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-lg font-bold text-slate-800">My Loan</h1>
        <div className="w-6" />
      </div>

      <div className="px-6 mt-2">
        <div className="bg-white rounded-[2rem] p-6 shadow-sm min-h-[60vh] relative">
          <div className="flex items-center justify-between mb-8 border-b border-slate-50 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 font-bold overflow-hidden">
                <img
                  src={`https://ui-avatars.com/api/?name=${account.name}&background=random&rounded=true`}
                  className="rounded-xl"
                  alt={account.name}
                />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">{account.name}</h2>
                <span className="text-xs text-emerald-500 font-medium bg-emerald-50 px-2 py-0.5 rounded-md">
                  Active
                </span>
              </div>
            </div>

            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="24" cy="24" r="20" stroke="#F1F5F9" strokeWidth="4" fill="transparent" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke={accentStroke}
                  strokeWidth="4"
                  fill="transparent"
                  strokeDasharray="125"
                  strokeDashoffset={125 - (125 * percentage) / 100}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Reference Number</span>
              <span className="text-sm font-bold text-slate-800">{refNumber}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Next Due Date</span>
              <span className="text-sm font-bold text-slate-800">{formattedDate}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Total Due</span>
              <span className="text-sm font-bold text-slate-800">{formatINR(calculations.remainingBalance)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Interest Rate</span>
              <span className="text-sm font-bold text-slate-800">{data.interestRate}%</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">{installmentLabel}</span>
              <span className={`text-sm font-bold ${accent}`}>{formatINR(installmentAmount)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Duration</span>
              <span className="text-sm font-bold text-slate-800">
                {calculations?.effectiveDurationMonths ? `${calculations.effectiveDurationMonths} months` : "Not set"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Extensions</span>
              <span className="text-sm font-bold text-slate-800">{calculations?.extensionsMonths || 0} months</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Contact</span>
              <span className="text-sm font-bold text-slate-800">{account?.phone ? `+91 ${account.phone}` : "-"}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400 font-medium">Mode of Payment</span>
              <span className="text-sm font-bold text-slate-800">{data.disbursementMode || "Other"}</span>
            </div>
          </div>

          <div className="mt-8 bg-[#F1F5F9] rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-700 mb-3">Add Extension</p>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={extMonths}
                onChange={(e) => setExtMonths(e.target.value)}
                className="col-span-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              />
              <input
                value={extNote}
                onChange={(e) => setExtNote(e.target.value)}
                placeholder="Note (optional)"
                className="col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
            <button
              onClick={addExtension}
              disabled={extSaving}
              className="mt-3 w-full bg-slate-900 text-white text-sm font-semibold py-2.5 rounded-xl disabled:opacity-60"
            >
              {extSaving ? "Saving..." : "Add Extension"}
            </button>
          </div>

          <div className="mt-4 bg-[#F1F5F9] rounded-2xl p-4">
            <p className="text-xs text-slate-600">
              Attachment:{" "}
              {data.attachmentUrl ? (
                <a className="text-blue-600 underline" href={data.attachmentUrl} target="_blank" rel="noreferrer">
                  View
                </a>
              ) : (
                "None"
              )}
            </p>
          </div>

          <div className="mt-12">
            <Link
              href={`/payment/${id}/select`}
              className={`w-full ${accentBg} text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center transition`}
            >
              Pay Now
            </Link>
          </div>
        </div>

        <div className="mt-4 bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
              <MoreHorizontal />
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Payment Date</p>
              <p className="text-xs font-bold text-slate-700">{formattedDate}</p>
            </div>
          </div>
          <span className={`text-sm font-bold ${accent}`}>{formatINR(installmentAmount)}</span>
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

function getNextDueDate(startDate, frequency = "Monthly") {
  const today = new Date();
  const start = new Date(startDate);
  const startDay = start.getDate();

  if (frequency === "Yearly") {
    const mk = (year) => {
      const m = start.getMonth();
      const lastDay = new Date(year, m + 1, 0).getDate();
      return new Date(year, m, Math.min(startDay, lastDay));
    };
    const dueThisYear = mk(today.getFullYear());
    if (dueThisYear < today) return mk(today.getFullYear() + 1);
    return dueThisYear;
  }

  const mk = (year, month) => {
    const lastDay = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(startDay, lastDay));
  };
  const dueThisMonth = mk(today.getFullYear(), today.getMonth());
  if (dueThisMonth < today) {
    const next = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    return mk(next.getFullYear(), next.getMonth());
  }
  return dueThisMonth;
}
