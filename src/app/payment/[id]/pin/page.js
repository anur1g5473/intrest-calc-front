"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { ArrowLeft, Loader2, Delete } from "lucide-react";

export default function PinPage() {
  const router = useRouter();
  const { id } = useParams();
  const searchParams = useSearchParams();
  const amount = Number(searchParams.get("amount") || 0);

  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [method, setMethod] = useState("Card");
  const [reference, setReference] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");

  const handleNum = (num) => {
    if (pin.length < 4) setPin((prev) => prev + num);
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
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
      setAttachmentUrl(res.data?.url || "");
    } catch (error) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleVerify = async () => {
    if (pin.length !== 4 || amount <= 0) return;
    setLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");

      await axios.post(
        `${API_URL}/payments`,
        {
          transactionId: id,
          amount,
          note: "Payment via App",
          method,
          reference: reference.trim() || undefined,
          attachmentUrl: attachmentUrl || undefined,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      router.push(`/payment/${id}/success?amount=${amount}`);
    } catch (error) {
      alert("Payment Failed");
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#E2E8F0] min-h-screen flex flex-col">
      <div className="pt-8 px-6 pb-4">
        <button onClick={() => router.back()}>
          <ArrowLeft className="text-slate-800" />
        </button>
      </div>

      <div className="px-6 flex-1 flex flex-col items-center pt-10">
        <h1 className="text-xl font-bold text-slate-800 mb-2 self-start">Enter your PIN</h1>
        <p className="text-xs text-slate-500 mb-8 self-start">Amount: {formatINR(amount)}</p>

        <div className="w-full bg-white rounded-2xl p-4 shadow-sm mb-8">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              >
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Bank">Bank</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1">Reference (optional)</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="UTR / Ref"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-[10px] text-slate-500 mb-1">Screenshot (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleUpload(e.target.files?.[0])}
              className="w-full text-sm"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              {uploading ? "Uploading..." : attachmentUrl ? "Uploaded" : "Not uploaded"}
            </p>
          </div>
        </div>

        <div className="flex gap-4 mb-12">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                pin[i] ? "bg-[#5669FF] border-[#5669FF] text-white" : "bg-transparent border-slate-300"
              }`}
            >
              {pin[i] ? "*" : ""}
            </div>
          ))}
        </div>

        <button
          onClick={handleVerify}
          disabled={uploading || loading || pin.length !== 4 || amount <= 0}
          className="w-full bg-[#5669FF] text-white font-bold py-4 rounded-xl shadow-lg mb-8 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin mx-auto" /> : "Verify"}
        </button>

        <p className="text-xs text-slate-500 underline mb-10">Forgot PIN</p>

        <div className="w-full grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNum(num)}
              className="bg-white py-4 rounded-xl font-bold text-xl text-slate-700 shadow-sm active:bg-slate-100"
            >
              {num}
            </button>
          ))}
          <div className="bg-transparent" />
          <button
            onClick={() => handleNum(0)}
            className="bg-white py-4 rounded-xl font-bold text-xl text-slate-700 shadow-sm"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="bg-white py-4 rounded-xl flex items-center justify-center text-slate-700 shadow-sm"
          >
            <Delete size={24} />
          </button>
        </div>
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
