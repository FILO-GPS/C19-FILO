'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
} from '../../../../components/docente/WizardConfigurazioneAttivita';
import {
  fetchAuleDocente,
  creaAttivita,
  rilasciaAttivita,
  type AulaVirtualeItem,
} from '../../../../lib/api/attivita';

function NuovaAttivitaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  const [aule, setAule] = useState<AulaVirtualeItem[]>([]);
  const [auleError, setAuleError] = useState<string | null>(null);
  const [loadingAule, setLoadingAule] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function loadAuleDynamic() {
      setLoadingAule(true);
      setAuleError(null);
      try {
        const rawAule = await fetchAuleDocente();
        if (!active) return;
        setAule(rawAule);
        if (rawAule.length === 0) {
          setAuleError('Nessuna aula associata al docente.');
        }
      } catch (err) {
        if (!active) return;
        console.error('Errore caricamento aule:', err);
        setAuleError(
          err instanceof Error
            ? err.message
            : 'Impossibile contattare il server per il caricamento delle aule.',
        );
      } finally {
        if (active) {
          setLoadingAule(false);
        }
      }
    }
    loadAuleDynamic();
    return () => {
      active = false;
    };
  }, []);

  const aulaCorrente =
    (aulaIdUrl && aule.find((a) => a.id === aulaIdUrl)) || aule[0];

  const [successModalState, setSuccessModalState] = useState<{
    open: boolean;
    attivitaId?: string;
    pinSblocco?: string;
    copied?: boolean;
    loadingRelease?: boolean;
    errorRelease?: string | null;
  }>({ open: false });

  const handleSaveBozza = async (data: AttivitaFormData): Promise<string> => {
    const aulaId = data.aulaVirtualeId || aulaCorrente?.id || '';
    const created = await creaAttivita({
      titolo: data.titolo,
      descrizione: data.descrizione,
      obiettiviDidattici: data.obiettivi,
      tempoLimite: data.tempoLimite,
      aulaId,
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

    setSuccessModalState({
      open: true,
      attivitaId: created.id,
    });
    return created.id;
  };

  const handleRilascia = async (
    id: string,
  ): Promise<{ id: string; pubblicata: boolean; pinSblocco: string }> => {
    const rilasciata = await rilasciaAttivita(id);
    const pinGenerato = rilasciata.pinAttivita?.codice || 'RILASCIATA';

    return {
      id: rilasciata.id || id,
      pubblicata: rilasciata.pubblicata ?? true,
      pinSblocco: pinGenerato,
    };
  };

  const handleModalRilasciaClick = async () => {
    if (!successModalState.attivitaId) return;
    setSuccessModalState((prev) => ({
      ...prev,
      loadingRelease: true,
      errorRelease: null,
    }));
    try {
      const res = await handleRilascia(successModalState.attivitaId);
      setSuccessModalState((prev) => ({
        ...prev,
        loadingRelease: false,
        pinSblocco: res.pinSblocco,
      }));
    } catch (err: unknown) {
      setSuccessModalState((prev) => ({
        ...prev,
        loadingRelease: false,
        errorRelease:
          err instanceof Error ? err.message : 'Errore durante il rilascio.',
      }));
    }
  };

  return (
    <>
      <div className="max-w-4xl mx-auto mb-6">
        <div className="text-xs font-medium text-amber-800 mb-1">
          Dashboard docente · Attività
        </div>
        {aulaCorrente && (
          <h1 className="text-2xl font-black text-gray-900">
            Classe virtuale {aulaCorrente.classe}°{aulaCorrente.sezione}
          </h1>
        )}
        <p className="text-sm text-gray-600 mt-1">
          Configura l&apos;esercitazione guidata per i tuoi studenti.
        </p>
      </div>
      {successModalState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            {!successModalState.pinSblocco ? (
              <>
                <h3 className="text-lg font-bold text-gray-900">
                  Attività salvata con successo
                </h3>
                <p className="text-sm text-gray-600">
                  L&apos;attività è stata salvata in stato non pubblicato ed è
                  pronta per essere rilasciata agli studenti.
                </p>
                {successModalState.errorRelease && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-lg text-xs font-medium">
                    {successModalState.errorRelease}
                  </div>
                )}
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    disabled={successModalState.loadingRelease}
                    onClick={handleModalRilasciaClick}
                    className="w-full py-2.5 px-4 bg-[#C24E00] text-white rounded-xl font-bold hover:bg-[#A03F00] transition disabled:opacity-50 text-sm shadow-sm"
                  >
                    {successModalState.loadingRelease
                      ? 'Rilascio in corso...'
                      : 'Rilascia attività'}
                  </button>
                  <button
                    type="button"
                    disabled={successModalState.loadingRelease}
                    onClick={() => router.push('/dashboard/docente?created=1')}
                    className="w-full py-2.5 px-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition text-sm"
                  >
                    Torna alla dashboard
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-green-800">
                  Attività rilasciata!
                </h3>
                <p className="text-sm text-gray-600">
                  Codice PIN di sblocco generato per gli studenti:
                </p>
                <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl p-3">
                  <span className="text-2xl font-mono font-black tracking-widest text-gray-900">
                    {successModalState.pinSblocco}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (successModalState.pinSblocco) {
                        navigator.clipboard.writeText(
                          successModalState.pinSblocco,
                        );
                        setSuccessModalState((prev) => ({
                          ...prev,
                          copied: true,
                        }));
                        setTimeout(() => {
                          setSuccessModalState((prev) => ({
                            ...prev,
                            copied: false,
                          }));
                        }, 2000);
                      }
                    }}
                    className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition"
                  >
                    {successModalState.copied ? 'Copiato!' : 'Copia codice'}
                  </button>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard/docente?created=1')}
                    className="w-full py-2.5 px-4 bg-[#C24E00] text-white rounded-xl font-bold hover:bg-[#A03F00] transition text-sm shadow-sm"
                  >
                    Torna alla dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      <WizardConfigurazioneAttivita
        auleDisponibili={aule}
        initialData={
          aulaCorrente ? { aulaVirtualeId: aulaCorrente.id } : undefined
        }
        onSaveBozza={handleSaveBozza}
        onRilascia={handleRilascia}
      />
      {loadingAule && (
        <p className="text-xs text-gray-500 mt-2">
          Caricamento aule in corso...
        </p>
      )}
      {auleError && (
        <p className="text-xs text-red-600 mt-2 font-medium">{auleError}</p>
      )}
    </>
  );
}

export default function NuovaAttivitaPage() {
  return (
    <Suspense fallback={null}>
      <NuovaAttivitaContent />
    </Suspense>
  );
}
