"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, Filter, Bell, AlertTriangle, Info } from "lucide-react";
import BottomNav from "../../components/BottomNav";
import { useAuth } from "../../context/AuthContext";

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const daysBetween = (a, b) => {
  const ms = startOfDay(a) - startOfDay(b);
  return Math.round(ms / (1000 * 60 * 60 * 24));
};

const timeAgo = (date) => {
  const t = new Date(date).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Date.now() - t;
  const mins = Math.floor(diff / (1000 * 60));
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
};

export default function Notifications() {
  const router = useRouter();
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const accent = isInvestor ? "text-[#B42318]" : "text-[#5669FF]";
  const accentBg = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";

  const [list, setList] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_URL}/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setList(res.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifs();
  }, []);

  const markRead = async (id) => {
    setList((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/notifications/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (e) {
      // ignore
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return (list || []).filter((n) => {
      const hay = `${n.type || ""} ${n.message || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [list, query]);

  const groups = useMemo(() => {
    const today = new Date();
    const g = { Today: [], Yesterday: [], Earlier: [] };
    for (const n of filtered || []) {
      const d = n.createdAt ? new Date(n.createdAt) : new Date();
      const diff = daysBetween(today, d);
      if (diff === 0) g.Today.push(n);
      else if (diff === 1) g.Yesterday.push(n);
      else g.Earlier.push(n);
    }
    return g;
  }, [filtered]);

  const onOpen = async (n) => {
    await markRead(n._id);
    if (n?.transaction) {
      router.push(`/transactions/${n.transaction}`);
    }
  };

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-5">
          <Link href="/dashboard" className="text-slate-700">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Notifications</h1>
          <div className="ml-auto text-slate-500">
            <Info size={18} />
          </div>
        </div>

        <div className="bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-2">
          <Search size={16} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, keyword..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
          <Filter size={16} className="text-slate-400" />
        </div>
      </div>

      <div className="px-6 mt-6 space-y-6">
        {loading ? (
          <div className="text-center py-10 text-slate-400 text-xs">Loading...</div>
        ) : list.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">No notifications yet.</div>
        ) : (
          <>
            {["Today", "Yesterday", "Earlier"].map((k) => (
              <Section key={k} title={k} items={groups[k]} onOpen={onOpen} accent={accent} accentBg={accentBg} />
            ))}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function Section({ title, items, onOpen, accent, accentBg }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h2 className="text-xs font-bold text-slate-600 mb-2">{title}</h2>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {items.map((n, idx) => (
          <button
            key={n._id}
            onClick={() => onOpen(n)}
            className={`w-full text-left px-4 py-3 flex items-center gap-3 ${
              idx === 0 ? "" : "border-t border-slate-50"
            } ${n.isRead ? "opacity-70" : ""}`}
          >
            <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center flex-shrink-0">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(n.type || "Info")}&background=random&rounded=true`}
                className="w-10 h-10"
                alt={n.type || "Notification"}
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                {n.type || "Info"}
                {!n.isRead && <span className={`inline-block w-1.5 h-1.5 rounded-full ${accentBg}`} />}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{n.message}</p>
            </div>

            <div className="text-right flex-shrink-0">
              <p className="text-[10px] text-slate-400">{timeAgo(n.createdAt)}</p>
              <button
                className={`text-[10px] font-semibold ${accent} mt-1`}
                onClick={(e) => {
                  e.stopPropagation();
                  alert(n.message);
                }}
              >
                More
              </button>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
