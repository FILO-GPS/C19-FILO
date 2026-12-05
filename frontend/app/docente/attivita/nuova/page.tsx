'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
} from '../../../../components/docente/WizardConfigurazioneAttivita';

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

export default function NuovaAttivitaPage() {
  const router = useRouter();
  const [docenteId] = useState<string>('00000000-0000-4000-8000-000000000003');
  const [aule, setAule] = useState<AulaItem[]>([]);

  useEffect(() => {
    async function loadAule() {
      try {
        setAule([
          {
            id: '00000000-0000-4000-8000-000000000004',
            classe: 5,
            sezione: 'E',
            istituto: { nome: 'Liceo Galileo Galilei' },
          },
        ]);
      } catch (err) {
        console.error('Errore caricamento aule:', err);
      }
    }
    loadAule();
  }, []);
  const aulaCorrente = aule[0];
  void aulaCorrente;

  const handleSaveBozza = async (data: AttivitaFormData): Promise<string> => {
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
    const res = await fetch(`${baseUrl}/gde/attivita`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...data, docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante la creazione dell’attività.',
      );
    }
    const created = await res.json();
    router.push('/dashboard/docente?created=1');
    return created.id as string;
  };

  const handleRilascia = async (
    id: string,
  ): Promise<{ id: string; pubblicata: boolean; pinSblocco: string }> => {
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
    const res = await fetch(`${baseUrl}/gde/attivita/${id}/rilascia`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante il rilascio dell’attività.',
      );
    }
    return await res.json();
  };

  return (
    <>
      <div className="max-w-4xl mx-auto mb-6">
        <div className="text-xs font-medium text-amber-800 mb-1">
          Dashboard docente · Attività
        </div>
        <h1 className="text-2xl font-black text-gray-900">
          Classe virtuale 5°E
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Configura l&apos;esercitazione guidata per i tuoi studenti.
        </p>
      </div>
      <WizardConfigurazioneAttivita
        docenteId={docenteId}
        auleDisponibili={aule}
        onSaveBozza={handleSaveBozza}
        onRilascia={handleRilascia}
      />
    </>
  );
}
