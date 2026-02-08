"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Search, Plus, Phone, ArrowLeft, Users, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

export default function AccountsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const isBorrower = role === "Borrower";
  const isBoth = role === "Both";

  // Tabs: Directory = people you can interact with; My Accounts = people you already have active transactions with.
  const [tab, setTab] = useState("directory"); // directory | my
  const [accounts, setAccounts] = useState([]); // all contacts for user
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const [accRes, txnRes] = await Promise.all([
          axios.get(`${API_URL}/accounts`, { headers }),
          axios.get(`${API_URL}/transactions`, { headers }),
        ]);

        setAccounts(accRes.data || []);
        setTransactions(txnRes.data || []);
      } catch (error) {
        console.error("Error fetching accounts", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const directoryType = useMemo(() => {
    if (isInvestor) return "Customer"; // borrowers
    if (isBorrower) return "Investor"; // investors
    // Both: default directory shows investors (requesting) style first
    return "Investor";
  }, [isInvestor, isBorrower]);

  const myTxnType = useMemo(() => {
    if (isInvestor) return "Given";
    if (isBorrower) return "Taken";
    return null;
  }, [isInvestor, isBorrower]);

  const directoryAccounts = useMemo(() => {
    const list = Array.isArray(accounts) ? accounts : [];
    if (isBoth) return list; // both users can see everyone they created
    return list.filter((a) => a.type === directoryType || a.type === "Both");
  }, [accounts, directoryType, isBoth]);

  const myAccounts = useMemo(() => {
    const txns = Array.isArray(transactions) ? transactions : [];
    const relevant = myTxnType ? txns.filter((t) => t.status === "Active" && t.type === myTxnType) : txns.filter((t) => t.status === "Active");
    const ids = new Set(relevant.map((t) => String(t.account?._id || t.account)));
    return (Array.isArray(accounts) ? accounts : []).filter((a) => ids.has(String(a._id)));
  }, [accounts, transactions, myTxnType]);

  const list = tab === "my" ? myAccounts : directoryAccounts;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((a) => `${a.name || ""} ${a.phone || ""}`.toLowerCase().includes(q));
  }, [list, query]);

  const leftTabLabel = isInvestor ? "Borrowers" : "Investors";
  const rightTabLabel = "My Accounts";

  const onRowClick = (acc) => {
    if (tab === "directory" && (isBorrower || isBoth) && (acc.type === "Investor" || acc.type === "Both")) {
      router.push(`/requests?investorId=${acc._id}`);
      return;
    }
    router.push(`/accounts/${acc._id}`);
  };

  const onMoreClick = (e, acc) => {
    e.stopPropagation();
    router.push(`/accounts/${acc._id}`);
  };

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      
      {/* 1. Header */}
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-5">
          <Link href="/dashboard" className="text-slate-700">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Accounts</h1>
          <div className="ml-auto flex items-center gap-3 text-slate-500">
            {tab === "my" ? (
              <Link href="/accounts/new" aria-label="Add account">
                <Plus size={18} />
              </Link>
            ) : (
              <Search size={18} />
            )}
            <Info size={18} />
          </div>
        </div>

        {/* Tab Switcher (Grey Style like design) */}
        <div className="bg-[#E2E8F0] p-1 rounded-xl flex relative">
          <button 
            onClick={() => setTab("directory")}
            className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              tab === "directory" ? "bg-slate-500 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {leftTabLabel}
          </button>
          <button 
            onClick={() => setTab("my")}
            className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              tab === "my" ? "bg-slate-500 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {rightTabLabel}
          </button>
        </div>

        <div className="mt-4 bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-2">
          <Search className="text-slate-400" size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search name, keyword..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* 2. List of Accounts */}
      <div className="px-6 mt-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-700">
          Accounts ({filtered.length})
        </h2>

        {loading ? (
            <div className="text-center py-10 text-slate-400">Loading...</div>
        ) : filtered.length > 0 ? (
            filtered.map((acc) => (
              <div
                key={acc._id}
                role="button"
                tabIndex={0}
                onClick={() => onRowClick(acc)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onRowClick(acc);
                }}
                className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                    <img 
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(acc.name || "User")}&background=random&rounded=true`} 
                      className="w-12 h-12"
                      alt={acc.name}
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 text-sm truncate">{acc.name}</h3>
                    <p className="text-[11px] text-slate-400 font-medium truncate">
                      {acc.notes ? acc.notes : acc.type === "Investor" ? "Investor" : acc.type === "Customer" ? "Customer" : "Both"}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-[11px] font-semibold text-slate-600 flex items-center justify-end gap-1 mb-1">
                    <Phone size={10} /> +91 {acc.phone}
                  </p>
                  <button
                    onClick={(e) => onMoreClick(e, acc)}
                    className="text-slate-300 text-xs font-semibold"
                  >
                    More
                  </button>
                </div>
              </div>
            ))
        ) : (
            <div className="flex flex-col items-center justify-center py-10 opacity-50">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                    <Users size={24} className="text-slate-400" />
                </div>
                <p className="text-sm text-slate-500">No accounts found.</p>
            </div>
        )}
      </div>

      {/* 3. Floating Action Button (Add New) like design */}
      {tab === "directory" && (
        <div className="fixed bottom-24 left-0 right-0 flex justify-center z-40 pointer-events-none">
          <Link
            href="/accounts/new"
            className="bg-slate-400 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 pointer-events-auto hover:bg-slate-500 transition"
          >
            <Plus size={20} />
            <span className="font-semibold text-sm">
              New {leftTabLabel.slice(0, -1)}
            </span>
          </Link>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
