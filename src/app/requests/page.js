"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ArrowLeftRight, Check, X, SendHorizontal, UserRound } from "lucide-react";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

export default function RequestsPage() {
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestorTheme = role === "Investor";
  const canRequest = role === "Borrower" || role === "Both";
  const canReview = role === "Investor" || role === "Both";

  const [data, setData] = useState({ incoming: [], outgoing: [], stats: {} });
  const [investors, setInvestors] = useState([]);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [activeTab, setActiveTab] = useState(canReview ? "incoming" : "outgoing");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    amount: "",
    interestRate: "2",
    interestFrequency: "Monthly",
    interestType: "Simple",
    disbursementMode: "UPI",
    durationMonths: "12",
    purpose: "",
  });

  useEffect(() => {
    setActiveTab(canReview ? "incoming" : "outgoing");
  }, [canReview]);

  const headers = useMemo(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return { Authorization: `Bearer ${token}` };
  }, []);

  const fetchRequests = useCallback(async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await axios.get(`${API_URL}/requests`, { headers });
    setData(res.data);
  }, [headers]);

  const fetchInvestors = useCallback(async () => {
    if (!canRequest) return;
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const res = await axios.get(`${API_URL}/requests/investors`, { headers });
    setInvestors(res.data || []);
  }, [canRequest, headers]);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([fetchRequests(), fetchInvestors()]);
    } catch (error) {
      console.error("Error fetching request data", error);
    } finally {
      setLoading(false);
    }
  }, [fetchRequests, fetchInvestors]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!canRequest) return;
    const investorId =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("investorId")
        : null;
    if (!investorId) return;
    const found = investors.find((i) => String(i._id) === String(investorId));
    if (found) setSelectedInvestor(found);
  }, [canRequest, investors]);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!selectedInvestor) {
      setFormError("Choose an investor first.");
      return;
    }

    setSubmitting(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      await axios.post(
        `${API_URL}/requests`,
        {
          investorId: selectedInvestor._id,
          amount: Number(formData.amount),
          interestRate: Number(formData.interestRate),
          interestFrequency: formData.interestFrequency,
          interestType: formData.interestType,
          disbursementMode: formData.disbursementMode,
          durationMonths: Number(formData.durationMonths),
          purpose: formData.purpose,
        },
        { headers }
      );

      setFormData({
        amount: "",
        interestRate: "2",
        interestFrequency: "Monthly",
        interestType: "Simple",
        disbursementMode: "UPI",
        durationMonths: "12",
        purpose: "",
      });
      setSelectedInvestor(null);
      await fetchAll();
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to create request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (id, action) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      await axios.put(`${API_URL}/requests/${id}/respond`, { action }, { headers });
      await fetchAll();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update request");
    }
  };

  const handleCancel = async (id) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      await axios.put(`${API_URL}/requests/${id}/cancel`, {}, { headers });
      await fetchAll();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel request");
    }
  };

  const list = activeTab === "incoming" ? data.incoming : data.outgoing;
  const primaryBg = isInvestorTheme ? "bg-[#B42318]" : "bg-[#5669FF]";
  const iconBg = isInvestorTheme ? "bg-[#FDECEC] text-[#B42318]" : "bg-[#EEF2FF] text-[#5669FF]";

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
            <ArrowLeftRight size={18} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Loan Requests</h1>
            <p className="text-xs text-slate-500">{isInvestorTheme ? "Borrowers asking to borrow from you" : "Choose an investor and send request"}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <StatCard label="Incoming" value={data.stats?.pendingIncoming || 0} />
          <StatCard label="Outgoing" value={data.stats?.pendingOutgoing || 0} />
          <StatCard label="Approved" value={data.stats?.approvedTotal || 0} />
        </div>
      </div>

      <div className="px-6 mt-5 space-y-5">
        {canRequest && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Available Investors</h2>

            {investors.length === 0 ? (
              <p className="text-xs text-slate-400">No investor accounts found yet.</p>
            ) : (
              <div className="space-y-2">
                {investors.map((investor) => (
                  <button
                    key={investor._id}
                    onClick={() => setSelectedInvestor(investor)}
                    className={`w-full text-left border rounded-xl p-3 transition ${
                      selectedInvestor?._id === investor._id
                        ? isInvestorTheme
                          ? "border-[#B42318] bg-[#FDECEC]"
                          : "border-[#5669FF] bg-[#EEF2FF]"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                          <UserRound size={14} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{investor.name}</p>
                          <p className="text-[11px] text-slate-500">{investor.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-500">Pending: {investor.pendingRequests || 0}</p>
                        <p className="text-[10px] text-slate-500">Approved: {investor.approvedRequests || 0}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedInvestor && (
              <form onSubmit={handleCreateRequest} className="space-y-3 mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-600">
                  Requesting from <span className="font-semibold">{selectedInvestor.name}</span>
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    required
                    placeholder="Amount"
                    value={formData.amount}
                    onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    required
                    step="0.1"
                    placeholder="Rate %"
                    value={formData.interestRate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, interestRate: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Months"
                    value={formData.durationMonths}
                    onChange={(e) => setFormData((prev) => ({ ...prev, durationMonths: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Interest</label>
                    <div className="bg-[#F1F5F9] p-1 rounded-xl flex">
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, interestType: "Simple" }))}
                        className={`flex-1 text-[11px] py-2 rounded-lg font-semibold transition ${
                          formData.interestType === "Simple" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                        }`}
                      >
                        Simple
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, interestType: "Compound" }))}
                        className={`flex-1 text-[11px] py-2 rounded-lg font-semibold transition ${
                          formData.interestType === "Compound" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                        }`}
                      >
                        Compound
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">Per</label>
                    <select
                      value={formData.interestFrequency}
                      onChange={(e) => setFormData((prev) => ({ ...prev, interestFrequency: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Mode of Payment</label>
                  <select
                    value={formData.disbursementMode}
                    onChange={(e) => setFormData((prev) => ({ ...prev, disbursementMode: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank">Bank</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="Purpose (optional)"
                  value={formData.purpose}
                  onChange={(e) => setFormData((prev) => ({ ...prev, purpose: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                />

                {formError && <p className="text-xs text-red-500">{formError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full ${primaryBg} text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60`}
                >
                  <SendHorizontal size={16} />
                  {submitting ? "Sending..." : "Send Request"}
                </button>
              </form>
            )}
          </div>
        )}

        {canReview && canRequest && (
          <div className="bg-[#E2E8F0] p-1 rounded-xl flex">
            <button
              onClick={() => setActiveTab("incoming")}
              className={`flex-1 text-xs py-2 rounded-lg font-semibold ${
                activeTab === "incoming" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
              }`}
            >
              Incoming
            </button>
            <button
              onClick={() => setActiveTab("outgoing")}
              className={`flex-1 text-xs py-2 rounded-lg font-semibold ${
                activeTab === "outgoing" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
              }`}
            >
              Outgoing
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center text-sm text-slate-400 py-10">Loading requests...</div>
        ) : list.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-400">
            No {activeTab} requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((item) => {
              const isIncoming = activeTab === "incoming";
              const counterpart = isIncoming ? item.borrower : item.investor;
              return (
                <div key={item._id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{counterpart?.name}</p>
                      <p className="text-[11px] text-slate-500">{counterpart?.email}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <MiniStat label="Amount" value={formatINR(item.amount)} />
                    <MiniStat label="Rate" value={`${item.interestRate}%`} />
                    <MiniStat label="Duration" value={`${item.durationMonths}m`} />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="font-semibold">{item.interestType} / {item.interestFrequency}</span>
                    <span className="font-semibold">Mode: {item.disbursementMode || "Other"}</span>
                  </div>

                  {item.purpose && <p className="text-xs text-slate-500 mt-3">{item.purpose}</p>}

                  {isIncoming && item.status === "Pending" && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handleRespond(item._id, "approve")}
                        className="flex-1 bg-emerald-600 text-white text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleRespond(item._id, "reject")}
                        className="flex-1 bg-rose-600 text-white text-xs py-2 rounded-lg font-semibold flex items-center justify-center gap-1"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  )}

                  {!isIncoming && item.status === "Pending" && (
                    <button
                      onClick={() => handleCancel(item._id)}
                      className="mt-3 w-full bg-slate-200 text-slate-700 text-xs py-2 rounded-lg font-semibold"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Pending: "bg-amber-100 text-amber-700",
    Approved: "bg-emerald-100 text-emerald-700",
    Rejected: "bg-rose-100 text-rose-700",
    Cancelled: "bg-slate-200 text-slate-600",
    Paid: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${map[status] || "bg-slate-100 text-slate-700"}`}>
      {status}
    </span>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-[#F8FAFC] rounded-xl p-2">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="bg-[#F8FAFC] rounded-lg p-2">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="text-xs font-bold text-slate-800">{value}</p>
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
