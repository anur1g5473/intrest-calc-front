"use client";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center p-6">
      <div className="max-w-xl">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">
          The <span className="text-blue-600">Living Ledger</span>
        </h1>
        <p className="text-lg text-slate-600 mb-8">
          Track your personal lending, borrowing, and interest in real-time. 
          Stop guessing where your money is.
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="px-6 py-3 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition">
            Log In
          </Link>
          <Link href="/register" className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
}