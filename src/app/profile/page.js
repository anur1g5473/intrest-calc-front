"use client";

import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, Search, Info, ChevronRight, LogOut } from "lucide-react";
import BottomNav from "../../components/BottomNav";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const accent = isInvestor ? "text-[#B42318]" : "text-[#5669FF]";
  const accentBg = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";

  const primary = [
    { label: "Change Language", href: "#", action: "coming_soon" },
    { label: "Theme", href: "#", action: "coming_soon" },
  ];
  const secondary = [
    { label: "Settings", href: "#", action: "coming_soon" },
    { label: "Fields", href: "#", action: "coming_soon" },
  ];
  const storage = [
    { label: "Storage", href: "#", action: "coming_soon" },
    { label: "Export", href: "/report", action: "link" },
  ];
  const support = [
    { label: "Support Portal", href: "#", action: "coming_soon" },
    { label: "User Manual", href: "#", action: "coming_soon" },
    { label: "Contact", href: "#", action: "coming_soon" },
  ];

  return (
    <div className="pb-32 bg-[#F1F5F9] min-h-screen">
      <div className="bg-white px-6 pt-8 pb-4 rounded-b-[2rem] shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-slate-700">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-lg font-bold text-slate-800">Profile</h1>
          <div className="ml-auto flex items-center gap-3 text-slate-500">
            <Search size={18} />
            <Info size={18} />
          </div>
        </div>
      </div>

      <div className="px-6 mt-6 space-y-5">
        <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center flex-shrink-0">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=random&rounded=true`}
              className="w-12 h-12"
              alt={user?.name || "User"}
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-slate-900 truncate">{user?.name || "User"}</p>
            <p className="text-[11px] text-slate-500 truncate">{role} Account</p>
          </div>
          <div className="ml-auto">
            <span className={`text-[10px] font-bold text-white px-3 py-1 rounded-full ${accentBg}`}>
              {role}
            </span>
          </div>
        </div>

        <MenuCard items={primary} accent={accent} />
        <MenuCard items={secondary} accent={accent} />
        <MenuCard items={storage} accent={accent} />

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <button onClick={logout} className="w-full px-4 py-3 flex items-center justify-between text-left">
            <span className="text-sm font-semibold text-slate-800">Log Out</span>
            <LogOut size={18} className="text-rose-500" />
          </button>
        </div>

        <MenuCard items={support} accent={accent} />

        <p className="text-center text-[10px] text-slate-400">The Living Ledger</p>
      </div>

      <BottomNav />
    </div>
  );
}

function MenuCard({ items, accent }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {items.map((it, idx) => {
        const isLink = it.action === "link" && it.href && it.href !== "#";
        const Wrapper = ({ children }) =>
          isLink ? (
            <Link href={it.href} className="block">
              {children}
            </Link>
          ) : (
            <button type="button" className="w-full text-left" onClick={() => alert("Coming soon")}>
              {children}
            </button>
          );

        return (
          <Wrapper key={it.label}>
            <div className={`px-4 py-3 flex items-center justify-between ${idx === 0 ? "" : "border-t border-slate-50"}`}>
              <span className="text-sm font-semibold text-slate-800">{it.label}</span>
              <ChevronRight size={16} className={`text-slate-300 ${isLink ? accent : ""}`} />
            </div>
          </Wrapper>
        );
      })}
    </div>
  );
}

