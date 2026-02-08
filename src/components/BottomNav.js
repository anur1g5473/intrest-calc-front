"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Banknote, PieChart, Wallet, User, ArrowLeftRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role || "Borrower";
  const isInvestor = role === "Investor";
  const navBg = isInvestor ? "bg-[#B42318]" : "bg-[#5669FF]";
  const activeText = isInvestor ? "text-[#B42318]" : "text-[#5669FF]";

  const navItems =
    role === "Investor"
      ? [
          { name: "Home", href: "/dashboard", icon: Home },
          { name: "Requests", href: "/requests", icon: ArrowLeftRight },
          { name: "Money", href: "/money", icon: Banknote },
          { name: "Portfolio", href: "/portfolio", icon: PieChart },
          { name: "Accounts", href: "/accounts", icon: Wallet },
          { name: "Profile", href: "/profile", icon: User },
        ]
      : [
          { name: "Home", href: "/dashboard", icon: Home },
          { name: "Requests", href: "/requests", icon: ArrowLeftRight },
          { name: "Money", href: "/money", icon: Banknote },
          { name: "Portfolio", href: "/portfolio", icon: PieChart },
          { name: "Accounts", href: "/accounts", icon: Wallet },
          { name: "Profile", href: "/profile", icon: User },
        ];

  return (
    <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none">
      <div className={`${navBg} rounded-full px-3 py-2.5 shadow-xl pointer-events-auto mx-4 max-w-md w-full`}>
        <div className="flex items-center justify-between w-full">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className="flex-1 flex justify-center">
                <div
                  className={`p-2.5 rounded-full transition-all ${
                    isActive ? `bg-white ${activeText}` : "text-white/70 hover:text-white"
                  }`}
                >
                  <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
