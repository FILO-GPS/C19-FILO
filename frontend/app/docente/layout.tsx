'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '../../components/layout/AppShell';

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

export default function DocenteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [aule, setAule] = useState<AulaItem[]>([]);

  useEffect(() => {
    async function loadAuleDynamic() {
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

        const sessionRes = await fetch(`${baseUrl}/auth/sessione`, {
          method: 'GET',
          headers,
          credentials: 'include',
        }).catch(() => null);

        let docenteId: string | null = null;
        if (sessionRes && sessionRes.ok) {
          const sessionData = await sessionRes.json();
          docenteId = sessionData?.utente?.id || null;
        }

        const url = docenteId
          ? `${baseUrl}/gde/aule?docenteId=${docenteId}`
          : `${baseUrl}/gde/aule`;
        const res = await fetch(url, {
          method: 'GET',
          headers,
          credentials: 'include',
        }).catch(() => null);

        if (res && res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setAule(data);
          }
        }
      } catch {
        // ignore
      }
    }
    loadAuleDynamic();
  }, []);

  const classNavItems = aule.map((a) => ({
    label: `${a.classe}°${a.sezione}`,
    href: `/docente/dashboard?aulaId=${a.id}`,
    icon: 'classe' as const,
  }));

  const navItems = [
    { label: 'Home', href: '/docente/dashboard', icon: 'home' as const },
    ...classNavItems,
  ];

  return <AppShell navItems={navItems}>{children}</AppShell>;
}
