'use client';

import React from 'react';

interface PrimoAccessoAlertProps {
  message: string | null;
  type?: 'error' | 'success' | 'info';
}

export function PrimoAccessoAlert({
  message,
  type = 'error',
}: PrimoAccessoAlertProps) {
  if (!message) return null;

  const bgColors = {
    error: 'bg-red-50 text-red-700 border-red-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div
      className={`p-3 mb-4 text-sm border rounded-md ${bgColors[type]}`}
      role="alert"
    >
      {message}
    </div>
  );
}
