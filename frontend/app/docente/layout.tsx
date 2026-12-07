import React from 'react';

export default function DocenteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#FAF6F0] p-8">{children}</div>;
}
