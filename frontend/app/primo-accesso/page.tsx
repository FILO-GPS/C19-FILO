import React from 'react';
import Link from 'next/link';
import { PrimoAccessoForm } from '../../components/PrimoAccessoForm';

export default function PrimoAccessoPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <div className="text-center">
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            &larr; Torna alla schermata di accesso principale
          </Link>
        </div>
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <PrimoAccessoForm />
      </div>
    </main>
  );
}
