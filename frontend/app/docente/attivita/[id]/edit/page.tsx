'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
  type QuesitoWizard,
} from '../../../../../components/docente/WizardConfigurazioneAttivita';
import {
  fetchDettaglioAttivita,
  aggiornaAttivita,
  rilasciaAttivita,
} from '../../../../../lib/api/attivita';

export default function EditAttivitaPage() {
  const params = useParams();
  const id = params?.id as string;

  const [attivitaData, setAttivitaData] = useState<
    | (AttivitaFormData & {
        id?: string;
        pubblicata?: boolean;
        stato?: string;
        pinSblocco?: string;
        pinAttivita?: { codice: string };
        aula?: { id?: string; classe: number; sezione: string };
      })
    | null
  >(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadAttivita() {
      try {
        const data = await fetchDettaglioAttivita(id);
        if (!active) return;

        setAttivitaData({
          id: data.id,
          titolo: data.titolo,
          descrizione: data.descrizione || '',
          obiettivi: data.obiettiviDidattici || '',
          tempoLimite: data.tempoLimite,
          aulaVirtualeId: data.aulaId || data.aula?.id || '',
          quesiti: (data.quesiti || []).map((q, i) => ({
            id: q.id,
            tipo: q.tipologia === 'RISPOSTA_MULTIPLA' ? 'MULTIPLA' : 'APERTA',
            traccia: q.traccia,
            opzioni: q.opzioni,
            indiceRispostaCorretta: q.indiceRispostaCorretta,
            ordine: i + 1,
          })) as QuesitoWizard[],
          policyCodici:
            data.policy
              ?.map((p) => p.policy?.codice)
              .filter((c): c is 'P01' | 'P04' | 'P05' => Boolean(c)) || [],
          pubblicata: data.pubblicata || data.stato === 'RILASCIATA',
          stato: data.stato,
          pinSblocco: data.pinAttivita?.codice,
          aula: data.aula,
        });
      } catch (err: unknown) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Errore caricamento attività.',
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    if (id) {
      loadAttivita();
    }
    return () => {
      active = false;
    };
  }, [id]);

  const handleSaveBozza = async (data: AttivitaFormData): Promise<string> => {
    const updated = await aggiornaAttivita(id, {
      titolo: data.titolo,
      descrizione: data.descrizione,
      obiettiviDidattici: data.obiettivi,
      tempoLimite: data.tempoLimite,
      quesiti: data.quesiti.map((q) => ({
        id: q.id,
        tipologia:
          q.tipo === 'APERTA' ? 'RISPOSTA_APERTA' : 'RISPOSTA_MULTIPLA',
        traccia: q.traccia,
        ...(q.tipo === 'MULTIPLA'
          ? {
              opzioni: q.opzioni,
              indiceRispostaCorretta:
                typeof q.indiceRispostaCorretta === 'number' &&
                !isNaN(q.indiceRispostaCorretta) &&
                q.indiceRispostaCorretta >= 0
                  ? q.indiceRispostaCorretta
                  : undefined,
            }
          : {}),
      })),
      policyIds: data.policyCodici,
    });
    return updated.id;
  };

  const handleRilascia = async (
    attivitaId: string,
  ): Promise<{ id: string; pubblicata: boolean; pinSblocco: string }> => {
    const rilasciata = await rilasciaAttivita(attivitaId);
    return {
      id: rilasciata.id || attivitaId,
      pubblicata: rilasciata.pubblicata ?? true,
      pinSblocco: rilasciata.pinAttivita?.codice || 'RILASCIATA',
    };
  };

  if (loading) {
    return <div className="p-10 text-center">Caricamento attività...</div>;
  }

  if (error || !attivitaData) {
    return (
      <div className="p-10 text-center text-red-600">
        {error || 'Attività non trovata.'}
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto mb-6">
        <div className="text-xs font-medium text-amber-800 mb-1">
          Dashboard docente · Attività
        </div>
        <p className="text-sm text-gray-600 mt-1">
          Stato attuale: {attivitaData.stato}
        </p>
      </div>
      <WizardConfigurazioneAttivita
        auleDisponibili={[
          {
            id: attivitaData.aulaVirtualeId || attivitaData.aula?.id || '',
            classe: attivitaData.aula?.classe ?? 5,
            sezione: attivitaData.aula?.sezione ?? 'E',
            istituto: { nome: 'Liceo Galileo Galilei' },
          },
        ]}
        initialData={attivitaData}
        onSaveBozza={handleSaveBozza}
        onRilascia={handleRilascia}
      />
    </>
  );
}
