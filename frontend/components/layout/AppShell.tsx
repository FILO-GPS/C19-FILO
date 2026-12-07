'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export interface NavItem {
  label: string;
  href: string;
  icon: 'home' | 'classe' | 'attivita';
  active?: boolean;
}

export interface AppShellProps {
  navItems?: NavItem[];
  children: React.ReactNode;
}

export default function AppShell({
  navItems: propNavItems,
  children,
}: AppShellProps) {
  const [ruolo, setRuolo] = useState<string | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    async function verifySession() {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
        const token =
          typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`${baseUrl}/auth/sessione`, {
          method: 'GET',
          headers,
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.utente && data.utente.ruolo) {
            setRuolo(data.utente.ruolo);
          }
        }
      } catch {
        // Fallback
      } finally {
        setLoadingSession(false);
      }
    }
    verifySession();
  }, []);

  let ruoloLabel = 'CARICAMENTO...';
  let homeHref = '/docente/dashboard';
  let classeLabel = 'Classe';

  if (!loadingSession) {
    switch (ruolo) {
      case 'STUDENTE':
        ruoloLabel = 'STUDENTE';
        homeHref = '/studente/dashboard';
        classeLabel = 'Studio';
        break;
      case 'REFERENTE_ISTITUTO':
        ruoloLabel = 'REFERENTE';
        homeHref = '/referente/dashboard';
        classeLabel = 'Istituto';
        break;
      case 'GESTORE_FILO':
        ruoloLabel = 'GESTORE';
        homeHref = '/gestore/dashboard';
        classeLabel = 'Sistema';
        break;
      case 'DOCENTE':
      default:
        ruoloLabel = 'DOCENTE';
        homeHref = '/docente/dashboard';
        classeLabel = 'Classe';
        break;
    }
  }

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const token =
        typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers,
        credentials: 'include',
      });
    } catch {
      // Ignora eventuali errori di rete in logout
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
      router.replace('/login');
    }
  };

  const profiloHref =
    ruolo === 'STUDENTE'
      ? '/studente/profilo'
      : ruolo === 'REFERENTE_ISTITUTO'
        ? '/referente/profilo'
        : ruolo === 'GESTORE_FILO'
          ? '/gestore/profilo'
          : '/docente/profilo';

  const navItems: NavItem[] = propNavItems || [
    { label: 'Home', href: homeHref, icon: 'home' },
    { label: classeLabel, href: '#', icon: 'classe', active: true },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#FDF8F2] font-sans">
      <header className="shrink-0 bg-white border-b border-orange-100 px-6 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/filo-logo.png"
            alt="Filo"
            className="h-9 w-auto object-contain"
          />
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-24 shrink-0 h-full bg-white border-r border-[#E5DDD3] flex flex-col justify-between items-center py-4 hidden md:flex">
          <div className="pt-4">
            <span className="px-2.5 py-1 rounded-full bg-[#FCECE3] text-[#C24E00] text-[10px] font-bold tracking-wider uppercase">
              {ruoloLabel}
            </span>
          </div>
          <nav className="flex flex-col items-center space-y-4 w-full px-2">
            {navItems.map((item, idx) => (
              <Link
                key={idx}
                href={item.href}
                className={`w-16 py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
                  item.active
                    ? 'bg-[#FCECE3] text-[#C24E00] font-semibold shadow-xs'
                    : 'text-gray-500 hover:text-[#C24E00] hover:bg-[#FCECE3]/70 font-medium'
                }`}
              >
                {item.icon === 'home' && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                )}
                {item.icon === 'classe' && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 14l9-5-9-5-9 5 9 5z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                    />
                  </svg>
                )}
                {item.icon === 'attivita' && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012-2m-6 9l2 2 4-4"
                    />
                  </svg>
                )}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="w-full px-2 flex flex-col items-center space-y-2">
            <Link
              href={profiloHref}
              className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-[#C24E00] hover:bg-[#FCECE3]/70 transition-colors text-xs font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>Profilo</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Esci dalla piattaforma"
              aria-label="Esci dalla piattaforma"
              className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors text-xs font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Esci</span>
            </button>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto p-8 bg-[#FAF6F0]">
          {children}
        </main>
      </div>
    </div>
  );
}
