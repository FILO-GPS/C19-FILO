'use client';

import React, { useState, useEffect } from 'react';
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

  const handleSaveBozza = async (data: AttivitaFormData): Promise<string> => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
    const res = await fetch(`${baseUrl}/attivita`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(
        errJson.error || 'Errore durante la creazione dell’attività.',
      );
    }
    const created = await res.json();
    return created.id as string;
  };

  const handleRilascia = async (
    id: string,
  ): Promise<{ pinAttivita?: { codice: string } }> => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
    const res = await fetch(`${baseUrl}/attivita/${id}/rilascia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(
        errJson.error || 'Errore durante il rilascio dell’attività.',
      );
    }
    return await res.json();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Creazione Nuova Attività Didattica (UC_GDE_1)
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
    </div>
  );
}
