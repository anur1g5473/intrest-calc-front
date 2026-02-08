"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { User, Phone, FileText, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";

export default function AddAccount() {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role || "Borrower";

  const defaultType = useMemo(() => {
    if (role === "Investor") return "Customer";
    if (role === "Borrower") return "Investor";
    return "Customer";
  }, [role]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    type: defaultType,
    notes: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/accounts`, {
        ...formData,
        type: showToggle ? formData.type : defaultType,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      router.push("/accounts");
    } catch (error) {
      alert("Error creating account: " + (error.response?.data?.message || "Unknown error"));
      setIsSubmitting(false);
    }
  };

  const showToggle = role === "Both";

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-md mx-auto mb-6 flex items-center gap-4">
        <Link href="/accounts" className="p-2 bg-white rounded-full border border-slate-200 text-slate-600 shadow-sm">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-slate-800">Add New Contact</h1>
      </div>

      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="tel"
                required
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="e.g. 9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Relationship Type</label>
            {showToggle ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "Customer" })}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    formData.type === "Customer"
                      ? "bg-blue-50 border-blue-500 text-blue-700"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  Borrower
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "Investor" })}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    formData.type === "Investor"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  Investor
                </button>
              </div>
            ) : (
              <div className="py-3 px-4 rounded-xl bg-slate-100 text-sm font-semibold text-slate-700">
                {role === "Investor" ? "Borrower" : "Investor"}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes (Optional)</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <textarea
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Address or details..."
                rows="2"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-slate-800 transition flex items-center justify-center"
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : "Save Contact"}
          </button>
        </form>
      </div>
    </div>
  );
}
