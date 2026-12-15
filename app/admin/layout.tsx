"use client";
import '../globals.css'
import { Inter } from 'next/font/google';
import { AdminNav } from "./AdminNav";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

const inter = Inter({ subsets: ['latin'] });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  return (
    <html lang="es">
      <body className={`${inter.className} min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200 text-slate-800`}>
        {!isLogin && (
          <>
            {/* Header profesional */}
            <header className="w-full bg-black shadow-2xl">
              <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 sm:py-4">
                <div className="flex items-center justify-between gap-3 sm:mb-2">
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div>
                      <img
                        src="/Logofavicon.png"
                        alt="Let's Go Travel Logo"
                        className="h-8 w-auto shrink-0 sm:h-9"
                      />
                    </div>
                    <div className="min-w-0">
                      <h1 className="truncate text-base font-bold text-white sm:text-2xl">
                        Panel Administrativo
                      </h1>
                      <p className="truncate text-xs text-amber-400 font-medium sm:text-sm">Let's Go Travel & SS</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    aria-label="Cerrar sesión"
                    className="flex shrink-0 items-center gap-2 px-3 py-2 sm:px-6 sm:py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 text-black rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl font-bold"
                  >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Cerrar Sesión</span>
                  </button>
                </div>
              </div>
              
              {/* Navegación integrada */}
              <AdminNav />
            </header>
          </>
        )}

        <main className={`flex-1 w-full mx-auto ${isLogin ? "max-w-md py-20" : "max-w-7xl px-3 py-5 sm:px-6 sm:py-8"}`}>
          {children}
        </main>
      </body>
    </html>
  );
}
