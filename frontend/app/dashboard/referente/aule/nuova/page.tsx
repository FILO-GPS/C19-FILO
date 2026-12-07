import React from 'react';
import { useRouter } from 'next/navigation';

export default function NuovaAulaPage(): React.JSX.Element {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-stone-100 p-6 text-stone-900">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">
          Creazione Aula Virtuale (UC_GUI_4)
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Modulo di inserimento classe, sezione, studenti e docenti.
        </p>
        <button
          onClick={() => router.push('/dashboard/referente')}
          className="mt-4 rounded bg-stone-200 px-4 py-2 text-sm font-medium text-stone-800"
        >
          Indietro alla Dashboard
        </button>
      </div>
    </div>
  );
}
