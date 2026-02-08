"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { 
  ArrowLeft, 
  IndianRupee, 
  Percent, 
  Calendar, 
  Loader2,
  ArrowUpRight,
  ArrowDownLeft 
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";

export default function NewTransaction() {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [accounts, setAccounts] = useState([]);
  
  // Form State
  const [formData, setFormData] = useState({
    accountId: "",
    type: role === "Borrower" ? "Taken" : "Given", // Given = I lent, Taken = I borrowed
    principalAmount: "",
    interestRate: "2", // Default 2%
    interestFrequency: "Monthly",
    interestType: "Simple",
    startDate: new Date().toISOString().split('T')[0], // Today's date YYYY-MM-DD
    durationMonths: "12",
    disbursementMode: "UPI",
    attachmentUrl: "",
    notes: ""
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      type: role === "Borrower" ? "Taken" : prev.type === "Taken" && role === "Investor" ? "Given" : prev.type,
    }));
  }, [role]);

  // 1. Fetch People (Accounts) on Load
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/accounts`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAccounts(res.data);
        if (res.data.length > 0) {
          // Select the first person automatically
          setFormData(prev => ({ ...prev, accountId: res.data[0]._id }));
        }
      } catch (error) {
        console.error("Error fetching accounts", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAccounts();
  }, []);

  // 2. Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/transactions`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      router.push("/dashboard"); // Success
    } catch (error) {
      alert("Error: " + (error.response?.data?.message || "Something went wrong"));
      setSubmitting(false);
    }
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios.post(`${API_URL}/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFormData((prev) => ({ ...prev, attachmentUrl: res.data?.url || "" }));
    } catch (error) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading people...</div>;

  const canGive = role === "Investor" || role === "Both";
  const canTake = role === "Borrower" || role === "Both";

  return (
    <div className="min-h-screen bg-slate-50 p-4 pb-20">
      
      {/* Header */}
      <div className="max-w-md mx-auto mb-6 flex items-center gap-4">
        <Link href="/dashboard" className="p-2 bg-white rounded-full border border-slate-200 text-slate-600 shadow-sm">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-slate-800">New Transaction</h1>
      </div>

      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        
        {/* Check if user has added people yet */}
        {accounts.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-slate-500 mb-4">You need to add a person first.</p>
            <Link href="/accounts/new" className="text-blue-600 font-bold hover:underline">
              + Add Person
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* 1. Select Person */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Who is this with?</label>
              <select 
                className="w-full p-3 bg-white border border-slate-300 rounded-xl outline-none focus:border-blue-500"
                value={formData.accountId}
                onChange={(e) => setFormData({...formData, accountId: e.target.value})}
              >
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.name} ({acc.type})</option>
                ))}
              </select>
            </div>

            {/* 2. Transaction Type (Toggle) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => canGive && setFormData({...formData, type: "Given"})}
                disabled={!canGive}
                className={`py-3 px-4 rounded-xl border text-sm font-bold flex flex-col items-center gap-1 transition-all ${
                  formData.type === "Given" 
                    ? "bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500" 
                    : "bg-white border-slate-200 text-slate-400"
                } ${!canGive ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <ArrowUpRight size={20} />
                I GAVE
              </button>
              <button
                type="button"
                onClick={() => canTake && setFormData({...formData, type: "Taken"})}
                disabled={!canTake}
                className={`py-3 px-4 rounded-xl border text-sm font-bold flex flex-col items-center gap-1 transition-all ${
                  formData.type === "Taken" 
                    ? "bg-orange-50 border-orange-500 text-orange-700 ring-1 ring-orange-500" 
                    : "bg-white border-slate-200 text-slate-400"
                } ${!canTake ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <ArrowDownLeft size={20} />
                I TOOK
              </button>
            </div>

            {/* 3. Principal Amount */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="number"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-lg font-semibold"
                  placeholder="0.00"
                  value={formData.principalAmount}
                  onChange={(e) => setFormData({...formData, principalAmount: e.target.value})}
                />
              </div>
            </div>

            {/* 4. Interest Details (Grid) */}
            <div className="grid grid-cols-2 gap-4">
              {/* Rate */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rate (%)</label>
                <div className="relative">
                  <Percent className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full pl-9 pr-2 py-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({...formData, interestRate: e.target.value})}
                  />
                </div>
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Per</label>
                <select 
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl outline-none"
                  value={formData.interestFrequency}
                  onChange={(e) => setFormData({...formData, interestFrequency: e.target.value})}
                >
                  <option value="Monthly">Month</option>
                  <option value="Yearly">Year</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Interest Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, interestType: "Simple" })}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    formData.interestType === "Simple"
                      ? "bg-slate-50 border-slate-900 text-slate-900"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, interestType: "Compound" })}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    formData.interestType === "Compound"
                      ? "bg-slate-50 border-slate-900 text-slate-900"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  Compound
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Compound adds interest on interest; Simple is linear.
              </p>
            </div>

            {/* 5. Start Date + Duration */}
            <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="date"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (months)</label>
              <input
                type="number"
                min="1"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500"
                value={formData.durationMonths}
                onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
              />
            </div>
            </div>

            {/* 6. Mode + Attachment */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mode of Payment</label>
                <select
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl outline-none"
                  value={formData.disbursementMode}
                  onChange={(e) => setFormData({ ...formData, disbursementMode: e.target.value })}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank">Bank</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Screenshot (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e.target.files?.[0])}
                  className="w-full text-sm"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  {uploading ? "Uploading..." : formData.attachmentUrl ? "Uploaded" : "Not uploaded"}
                </p>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || uploading}
              className={`w-full py-4 rounded-xl text-white font-bold shadow-lg transition flex items-center justify-center ${
                formData.type === "Given" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-orange-600 hover:bg-orange-700"
              }`}
            >
              {submitting ? <Loader2 className="animate-spin" /> : "Create Transaction"}
            </button>

          </form>
        )}
      </div>
    </div>
  );
}
