import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { Poppins } from "next/font/google";

const poppins = Poppins({ 
  subsets: ["latin"], 
  weight: ["300", "400", "500", "600", "700"] 
});

export const metadata = {
  title: "Interest Calculator",
  description: "Mobile Finance Manager",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body 
        className={`${poppins.className} bg-[#E2E8F0] text-slate-800`}
        suppressHydrationWarning
      >
        <AuthProvider>
          {/* Mobile-width container */}
          <div className="mx-auto max-w-md min-h-screen bg-[#F1F5F9] shadow-2xl overflow-hidden relative">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}