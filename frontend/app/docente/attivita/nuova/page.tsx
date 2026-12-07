'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
} from '../../../../components/docente/WizardConfigurazioneAttivita';

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

interface PinAttivitaItem {
  codice?: string;
}

interface RilasciaApiResponse {
  id?: string;
  pubblicata?: boolean;
  pinSblocco?: string;
  pinCodice?: string;
  codicePin?: string;
  pinAttivita?: PinAttivitaItem | PinAttivitaItem[] | null;
}

function NuovaAttivitaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  const [docenteId, setDocenteId] = useState<string>('');
  const [aule, setAule] = useState<AulaItem[]>([]);
  const [auleError, setAuleError] = useState<string | null>(null);
  const [loadingAule, setLoadingAule] = useState<boolean>(true);

  useEffect(() => {
    async function loadAuleDynamic() {
      setLoadingAule(true);
      setAuleError(null);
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

        let currentDocenteId = '';
        if (sessionRes && sessionRes.ok) {
          const sessionData = await sessionRes.json();
          const foundId =
            sessionData?.utente?.id ||
            sessionData?.utenteId ||
            sessionData?.docente?.id ||
            '';
          if (foundId) {
            currentDocenteId = foundId;
            setDocenteId(currentDocenteId);
          }
        }

        const res = await fetch(
          `${baseUrl}/gde/aule${currentDocenteId ? `?docenteId=${currentDocenteId}` : ''}`,
          {
            method: 'GET',
            headers,
            credentials: 'include',
          },
        ).catch(() => null);

        if (res && res.ok) {
          const data = await res.json();
          const rawAule = Array.isArray(data)
            ? data
            : Array.isArray(data?.aule)
              ? data.aule
              : [];
          setAule(rawAule);
          if (rawAule.length === 0) {
            setAuleError('Nessuna aula associata al docente.');
          }
        } else {
          const errJson = res ? await res.json().catch(() => ({})) : {};
          setAuleError(
            errJson.message ||
              errJson.error ||
              `Errore nel caricamento delle aule (Status ${res?.status || 500})`,
          );
        }
      } catch (err) {
        console.error('Errore caricamento aule:', err);
        setAuleError(
          'Impossibile contattare il server per il caricamento delle aule.',
        );
      } finally {
        setLoadingAule(false);
      }
    }
    loadAuleDynamic();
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
    if (!docenteId) {
      throw new Error(
        'Sessione docente non disponibile. Effettua nuovamente il login.',
      );
    }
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

    const payload = {
      titolo: data.titolo,
      descrizione: data.descrizione,
      obiettiviDidattici: data.obiettivi,
      tempoLimite: data.tempoLimite,
      aulaId: data.aulaVirtualeId || aulaCorrente?.id,
      aulaVirtualeId: data.aulaVirtualeId || aulaCorrente?.id,
      docenteId,
      quesiti: data.quesiti.map((q, idx) => ({
        id: q.id,
        tipologia:
          q.tipo === 'APERTA' ? 'RISPOSTA_APERTA' : 'RISPOSTA_MULTIPLA',
        traccia: q.traccia,
        ordine: q.ordine ?? idx + 1,
        ...(q.tipo === 'MULTIPLA'
          ? {
              opzioni: q.opzioni,
              indiceRispostaCorretta: q.indiceRispostaCorretta,
            }
          : {}),
      })),
      policyIds: data.policyCodici,
    };

    let res: Response;
    try {
      res = await fetch(`${baseUrl}/gde/attivita`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error(
        'Impossibile contattare il server. Verifica che il backend sia avviato e riprova.',
      );
    }
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante la creazione dell’attività.',
      );
    }
    const created = await res.json();
    setSuccessModalState({
      open: true,
      attivitaId: created.id as string,
    });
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
    let res: Response;
    try {
      res = await fetch(`${baseUrl}/gde/attivita/${id}/rilascia`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ docenteId }),
      });
    } catch {
      throw new Error(
        'Impossibile contattare il server. Verifica che il backend sia avviato e riprova.',
      );
    }
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante il rilascio dell’attività.',
      );
    }

    const rawData = (await res.json()) as RilasciaApiResponse;
    const pinDaRelazione = Array.isArray(rawData.pinAttivita)
      ? rawData.pinAttivita[0]?.codice
      : rawData.pinAttivita?.codice;

    const pinGenerato =
      rawData.pinSblocco ||
      rawData.pinCodice ||
      rawData.codicePin ||
      pinDaRelazione ||
      'RILASCIATA';

    return {
      id: rawData.id || id,
      pubblicata: rawData.pubblicata ?? true,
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
        docenteId={docenteId}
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
