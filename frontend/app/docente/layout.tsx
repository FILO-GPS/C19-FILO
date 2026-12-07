'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import AppShell from '../../components/layout/AppShell';

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

function DocenteLayoutInner({ children }: { children: React.ReactNode }) {
  const [aule, setAule] = useState<AulaItem[]>([]);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  useEffect(() => {
    async function loadAuleDynamic() {
      try {
        const token =
          typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const sessionRes = await fetch(`${API_BASE_URL}/api/auth/sessione`, {
          method: 'GET',
          headers,
          credentials: 'include',
        }).catch(() => null);

        let docenteId: string | null = null;
        if (sessionRes && sessionRes.ok) {
          const sessionData = await sessionRes.json();
          docenteId =
            sessionData?.utente?.id ||
            sessionData?.utenteId ||
            sessionData?.docente?.id ||
            null;
        }

        const url = docenteId
          ? `${API_BASE_URL}/api/gde/aule?docenteId=${docenteId}`
          : `${API_BASE_URL}/api/gde/aule`;
        const res = await fetch(url, {
          method: 'GET',
          headers,
          credentials: 'include',
        }).catch(() => null);

        if (res && res.ok) {
          const data = await res.json();
          const lista = Array.isArray(data)
            ? data
            : Array.isArray(data?.aule)
              ? data.aule
              : [];
          setAule(lista);
        }
      } catch {
        // ignore
      }
    }
    loadAuleDynamic();
  }, []);

  const isAttivita = pathname?.startsWith('/docente/attivita');
  const isDashboardHome = pathname === '/docente/dashboard' && !aulaIdUrl;

  const classNavItems =
    aule.length > 0
      ? aule.map((a, idx) => {
          const isSelected =
            (aulaIdUrl && aulaIdUrl === a.id) ||
            (!aulaIdUrl && isAttivita && idx === 0);
          return {
            label: `${a.classe}°${a.sezione}`,
            href: `/docente/dashboard?aulaId=${a.id}`,
            icon: 'classe' as const,
            active: isSelected,
          };
        })
      : [
          {
            label: 'Classe',
            href: '/docente/dashboard',
            icon: 'classe' as const,
            active: isAttivita || Boolean(aulaIdUrl),
          },
        ];

  const homeActive =
    isDashboardHome ||
    (!isAttivita && !aulaIdUrl && pathname === '/docente/dashboard');

  const navItems = [
    {
      label: 'Home',
      href: '/docente/dashboard',
      icon: 'home' as const,
      active: homeActive,
    },
    ...classNavItems,
  ];

  return <AppShell navItems={navItems}>{children}</AppShell>;
}

export default function DocenteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <AppShell
          navItems={[
            {
              label: 'Home',
              href: '/docente/dashboard',
              icon: 'home',
              active: true,
            },
          ]}
        >
          {children}
        </AppShell>
      }
    >
      <DocenteLayoutInner>{children}</DocenteLayoutInner>
    </Suspense>
  );
}
