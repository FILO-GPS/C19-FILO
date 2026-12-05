import React from 'react';
import AppShell from '../../components/layout/AppShell';

export default function DocenteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      navItems={[
        { label: 'Home', href: '/docente/dashboard', icon: 'home' },
        { label: '5°E', href: '#', icon: 'classe', active: true },
      ]}
    >
      {children}
    </AppShell>
  );
}
