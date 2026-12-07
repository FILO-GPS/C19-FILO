'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export interface QuesitoWizard {
  id: string;
  tipo: 'APERTA' | 'MULTIPLA';
  traccia: string;
  opzioni?: string[];
  indiceRispostaCorretta?: number;
  ordine: number;
}

export interface PolicyItem {
  id: string;
  codice: string;
  nome: string;
  descrizione: string;
}

export interface AttivitaFormData {
  titolo: string;
  descrizione: string;
  obiettivi: string;
  tempoLimite: number;
  aulaVirtualeId: string;
  quesiti: QuesitoWizard[];
  policyCodici: string[];
}

interface WizardConfigurazioneAttivitaProps {
  docenteId: string;
  auleDisponibili: {
    id: string;
    classe: number;
    sezione: string;
    istituto?: { nome: string };
  }[];
  initialData?: Partial<AttivitaFormData> & {
    id?: string;
    pubblicata?: boolean;
    stato?: string;
    pinSblocco?: string;
    pinAttivita?: { codice: string };
  };
  onSaveBozza: (data: AttivitaFormData) => Promise<string>;
  onRilascia: (
    id: string,
  ) => Promise<{ id: string; pubblicata: boolean; pinSblocco: string }>;
  onAulaChange?: (aulaId: string) => void;
}

export default function WizardConfigurazioneAttivita({
  docenteId,
  auleDisponibili,
  initialData,
  onSaveBozza,
  onAulaChange,
}: WizardConfigurazioneAttivitaProps) {
  const router = useRouter();
  void docenteId;
  void onAulaChange;

  const [step, setStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(
    initialData?.id ? 4 : 1,
  );
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [deleteQuesitoIndex, setDeleteQuesitoIndex] = useState<number | null>(
    null,
  );
  const [deleteQuesitoAlert, setDeleteQuesitoAlert] = useState<boolean>(false);
  const [deleteOpzioneInfo, setDeleteOpzioneInfo] = useState<{
    qIndex: number;
    opIndex: number;
  } | null>(null);
  const [deleteOpzioneAlert, setDeleteOpzioneAlert] = useState<boolean>(false);
  const [formData, setFormData] = useState<AttivitaFormData>({
    titolo: initialData?.titolo ?? '',
    descrizione: initialData?.descrizione ?? '',
    obiettivi: initialData?.obiettivi ?? '',
    tempoLimite: initialData?.tempoLimite ?? 45,
    aulaVirtualeId: initialData?.aulaVirtualeId ?? '',
    quesiti: initialData?.quesiti?.map((q, i) => ({
      ...q,
      ordine: q.ordine ?? i + 1,
    })) ?? [{ id: 'q-1', tipo: 'APERTA', traccia: '', ordine: 1 }],
    policyCodici: initialData?.policyCodici ?? [],
  });

  const effectiveAulaVirtualeId =
    formData.aulaVirtualeId || auleDisponibili[0]?.id || '';
  const aulaSelezionata =
    auleDisponibili.find((a) => a.id === effectiveAulaVirtualeId) ||
    auleDisponibili[0];

  const [catalogoPolicy, setCatalogoPolicy] = useState<PolicyItem[]>([]);
  const [loadingPolicy, setLoadingPolicy] = useState<boolean>(true);
  const [policyError, setPolicyError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | undefined>(initialData?.id);
  const [pinSbloccoGenerato] = useState<string | undefined>(
    initialData?.pinSblocco ?? initialData?.pinAttivita?.codice,
  );
  const [pubblicata] = useState<boolean>(
    initialData?.pubblicata ?? initialData?.stato === 'RILASCIATA',
  );

  const isRilasciata = pubblicata;

  useEffect(() => {
    async function fetchPolicy() {
      setLoadingPolicy(true);
      setPolicyError(null);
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
        const res = await fetch(`${baseUrl}/policy`, {
          method: 'GET',
          headers,
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          const rawArray = Array.isArray(data)
            ? data
            : Array.isArray(data?.policies)
              ? data.policies
              : Array.isArray(data?.data)
                ? data.data
                : [];
          const normalized = rawArray.map((item: PolicyItem) => ({
            ...item,
            codice:
              item.codice ||
              (item.nome?.toLowerCase().includes('validazione')
                ? 'P01'
                : item.nome?.toLowerCase().includes('riosservazione')
                  ? 'P05'
                  : 'P04'),
          }));
          setCatalogoPolicy(normalized);
        } else {
          setPolicyError('Errore nel caricamento del catalogo policy.');
        }
      } catch (err) {
        console.error('Errore caricamento policy:', err);
        setPolicyError(
          'Impossibile contattare il server per il catalogo policy.',
        );
      } finally {
        setLoadingPolicy(false);
      }
    }
    fetchPolicy();
  }, []);

  const validateStep = (targetStep: number): Record<string, string> => {
    const newErrors: Record<string, string> = {};
    if (targetStep === 1) {
      if (!formData.titolo.trim()) {
        newErrors.titolo = 'Il titolo è obbligatorio.';
      }
      if (!formData.obiettivi.trim()) {
        newErrors.obiettivi = 'Gli obiettivi didattici sono obbligatori.';
      }
      if (!effectiveAulaVirtualeId) {
        newErrors.aulaVirtualeId = 'Selezionare un’aula virtuale.';
      }
      if (formData.tempoLimite <= 0) {
        newErrors.tempoLimite = 'Il tempo limite deve essere maggiore di zero.';
      }
    }
    if (targetStep === 2) {
      if (formData.quesiti.length === 0) {
        newErrors.quesiti = 'Inserire almeno un quesito.';
      } else {
        formData.quesiti.forEach((q, qIndex) => {
          if (!q.traccia.trim()) {
            newErrors[`quesito-${q.id}-traccia`] =
              'La traccia del quesito è obbligatoria.';
          }
          if (q.tipo === 'MULTIPLA') {
            if (
              !q.opzioni ||
              q.opzioni.length < 2 ||
              q.opzioni.some((o) => !o.trim())
            ) {
              newErrors[`quesito-${q.id}-opzioni`] =
                'I quesiti a risposta multipla richiedono almeno 2 opzioni non vuote.';
            } else if (
              q.indiceRispostaCorretta === undefined ||
              q.indiceRispostaCorretta < 0 ||
              q.indiceRispostaCorretta >= q.opzioni.length
            ) {
              newErrors[`quesito-${q.id}-opzioni`] =
                'Selezionare una risposta corretta valida per ciascun quesito a risposta multipla.';
            }
          }
          void qIndex;
        });
      }
    }
    return newErrors;
  };

  const handleNext = () => {
    setError(null);
    const newErrors = validateStep(step);

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    setFieldErrors({});
    const nextStep = Math.min(step + 1, 4);
    setMaxStepReached((prev) => Math.max(prev, nextStep));
    setStep(nextStep);
  };

  const handlePrev = () => {
    setError(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleAddQuesito = (tipo: 'APERTA' | 'MULTIPLA') => {
    if (isRilasciata) return;
    const newId = `q-${Date.now()}`;
    const nextOrdine = formData.quesiti.length + 1;
    if (tipo === 'APERTA') {
      setFormData({
        ...formData,
        quesiti: [
          ...formData.quesiti,
          { id: newId, tipo: 'APERTA', traccia: '', ordine: nextOrdine },
        ],
      });
    } else {
      setFormData({
        ...formData,
        quesiti: [
          ...formData.quesiti,
          {
            id: newId,
            tipo: 'MULTIPLA',
            traccia: '',
            opzioni: ['', ''],
            indiceRispostaCorretta: 0,
            ordine: nextOrdine,
          },
        ],
      });
    }
  };

  const handleRemoveQuesito = (index: number) => {
    if (isRilasciata) return;
    const updated = formData.quesiti
      .filter((_, i) => i !== index)
      .map((q, i) => ({ ...q, ordine: i + 1 }));
    setFormData({ ...formData, quesiti: updated });
  };

  const handleQuesitoDeleteClick = (qIndex: number) => {
    if (isRilasciata) return;
    if (formData.quesiti.length <= 1) {
      setDeleteQuesitoAlert(true);
    } else {
      setDeleteQuesitoIndex(qIndex);
    }
  };

  const handleOpzioneDeleteClick = (qIndex: number, opIndex: number) => {
    if (isRilasciata) return;
    const q = formData.quesiti[qIndex];
    if ((q.opzioni ?? []).length <= 2) {
      setDeleteOpzioneAlert(true);
    } else {
      setDeleteOpzioneInfo({ qIndex, opIndex });
    }
  };

  const handleUpdateQuesito = (
    index: number,
    field: string,
    value: unknown,
  ) => {
    if (isRilasciata) return;
    setFormData((prev) => {
      const updated = [...prev.quesiti];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, quesiti: updated };
    });
  };

  const handleSave = async () => {
    setError(null);
    setLoading(true);
    try {
      const payload = { ...formData, aulaVirtualeId: effectiveAulaVirtualeId };
      let targetId = savedId;
      if (!targetId) {
        targetId = await onSaveBozza(payload);
        setSavedId(targetId);
      }
      setStep(4);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Errore salvataggio attività.',
      );
    } finally {
      setLoading(false);
    }
  };

  // handlePublish unused now
  void 0;

  // stepNames unused now
  void 0;

  return (
    <div className="relative max-w-4xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-gray-950">
            {initialData?.id ? 'Modifica attività' : 'Nuova attività'}
          </h2>
        </div>
      </div>

      {/* Tab a cartellina */}
      <div className="grid grid-cols-4 gap-1 w-full">
        {[
          { num: 1, label: 'Info generali' },
          { num: 2, label: 'Quesiti' },
          { num: 3, label: 'Policy' },
          { num: 4, label: 'Preview' },
        ].map((tab) => {
          const s = tab.num;
          const isActive = s === step;
          const isUnlocked = s <= maxStepReached && s !== step;
          const isFuture = s > maxStepReached;

          let tabClasses =
            'rounded-t-xl border-t border-x px-4 flex items-center justify-center gap-2 text-sm transition-all focus:outline-none ';
          let badgeClasses =
            'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ';

          if (isActive) {
            tabClasses +=
              'py-3 pb-3 -mb-[1px] relative z-20 bg-white border-[#E5DDD3] text-[#141E2B] font-semibold shadow-[0_-2px_6px_rgba(0,0,0,0.02)] cursor-pointer';
            badgeClasses += 'bg-[#C24E00] text-white';
          } else {
            tabClasses += 'pb-6 -mb-4 relative z-0 ';
            if (isUnlocked) {
              tabClasses +=
                'bg-[#F7F1EA] hover:bg-[#FCF8F3] border-[#E5DDD3] text-[#4A5568] font-medium cursor-pointer';
              badgeClasses += 'bg-[#C24E00]/85 text-white';
            } else {
              tabClasses +=
                'bg-[#EAE0D5]/75 border-[#DDD2C5] text-gray-400 opacity-70 cursor-not-allowed';
              badgeClasses += 'bg-gray-300/80 text-gray-500';
            }
          }

          return (
            <button
              key={s}
              type="button"
              disabled={isFuture}
              onClick={() => {
                if (!isFuture) {
                  if (s < step) {
                    setStep(s);
                    setFieldErrors({});
                  } else if (s > step) {
                    setError(null);
                    let targetValid = true;
                    let firstErrorStep = step;
                    let accumulatedErrors: Record<string, string> = {};

                    for (
                      let intermediate = step;
                      intermediate < s;
                      intermediate++
                    ) {
                      const errs = validateStep(intermediate);
                      if (Object.keys(errs).length > 0) {
                        targetValid = false;
                        firstErrorStep = intermediate;
                        accumulatedErrors = errs;
                        break;
                      }
                    }

                    if (!targetValid) {
                      setStep(firstErrorStep);
                      setFieldErrors(accumulatedErrors);
                    } else {
                      setFieldErrors({});
                      setMaxStepReached((prev) => Math.max(prev, s));
                      setStep(s);
                    }
                  }
                }
              }}
              className={tabClasses}
            >
              <span className={badgeClasses}>{s}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Riquadro interno */}
      <div
        className={`border border-[#E5DDD3] bg-white p-6 shadow-sm relative z-10 rounded-2xl ${
          step === 1 ? 'rounded-tl-none' : ''
        } ${step === 4 ? 'rounded-tr-none' : ''}`}
      >
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        {pinSbloccoGenerato && (
          <div className="mb-6 p-4 bg-green-50 border border-green-300 rounded text-center">
            <h3 className="text-lg font-bold text-green-800">
              Attività Rilasciata con Successo!
            </h3>
            <p className="text-sm text-green-700 mt-1">
              PIN di Sblocco Studenti:
            </p>
            <div className="text-3xl font-mono font-extrabold tracking-widest text-green-900 my-2">
              {pinSbloccoGenerato}
            </div>
            <p className="text-xs text-green-600">
              Comunicare questo PIN agli studenti per l&apos;avvio
              dell&apos;attività (UC_GDE_3).
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Step 1: Informazioni Generali e Timer
            </h2>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Titolo Attività *
              </label>
              <input
                type="text"
                className={`mt-1 block w-full rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none ${
                  fieldErrors.titolo
                    ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                    : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
                }`}
                value={formData.titolo}
                onChange={(e) => {
                  setFormData({ ...formData, titolo: e.target.value });
                  if (fieldErrors.titolo) {
                    setFieldErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.titolo;
                      return copy;
                    });
                  }
                }}
                placeholder="Es. Laboratorio di Analisi Critica"
              />
              {fieldErrors.titolo && (
                <p className="text-xs text-red-600 mt-1">
                  {fieldErrors.titolo}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Descrizione
              </label>
              <textarea
                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors"
                rows={3}
                value={formData.descrizione}
                onChange={(e) =>
                  setFormData({ ...formData, descrizione: e.target.value })
                }
                placeholder="Breve descrizione dell'attività..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Obiettivi Didattici *
              </label>
              <textarea
                className={`mt-1 block w-full rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none ${
                  fieldErrors.obiettivi
                    ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                    : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
                }`}
                rows={2}
                value={formData.obiettivi}
                onChange={(e) => {
                  setFormData({ ...formData, obiettivi: e.target.value });
                  if (fieldErrors.obiettivi) {
                    setFieldErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.obiettivi;
                      return copy;
                    });
                  }
                }}
                placeholder="Competenze e obiettivi attesi..."
              />
              {fieldErrors.obiettivi && (
                <p className="text-xs text-red-600 mt-1">
                  {fieldErrors.obiettivi}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Aula Virtuale *
                </label>
                <div className="relative mt-1">
                  <select
                    className={`block w-full h-[42px] rounded-lg p-2 pr-10 appearance-none bg-white shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none ${
                      fieldErrors.aulaVirtualeId
                        ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                        : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
                    }`}
                    value={effectiveAulaVirtualeId}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        aulaVirtualeId: e.target.value,
                      });
                      if (fieldErrors.aulaVirtualeId) {
                        setFieldErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.aulaVirtualeId;
                          return copy;
                        });
                      }
                    }}
                  >
                    {auleDisponibili.map((a) => (
                      <option key={a.id} value={a.id}>
                        Classe {a.classe} {a.sezione}{' '}
                        {a.istituto?.nome ? `(${a.istituto.nome})` : ''}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </div>
                {fieldErrors.aulaVirtualeId && (
                  <p className="text-xs text-red-600 mt-1">
                    {fieldErrors.aulaVirtualeId}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tempo timer
                </label>
                <div className="flex items-center space-x-3 mt-1">
                  <div className="inline-flex items-center h-[42px] border border-gray-300 rounded-lg bg-white overflow-hidden shrink-0 shadow-[0_1px_2px_rgba(229,221,211,0.75)]">
                    <button
                      type="button"
                      disabled={isRilasciata || formData.tempoLimite <= 1}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          tempoLimite: Math.max(1, formData.tempoLimite - 5),
                        })
                      }
                      className="w-10 h-full flex items-center justify-center text-red-600 border-r border-gray-300 hover:bg-red-50 transition disabled:opacity-50 text-sm font-bold"
                    >
                      −
                    </button>
                    <span className="whitespace-nowrap px-4 text-sm font-medium text-gray-800">
                      {formData.tempoLimite} minuti
                    </span>
                    <button
                      type="button"
                      disabled={isRilasciata}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          tempoLimite: formData.tempoLimite + 5,
                        })
                      }
                      className="w-10 h-full flex items-center justify-center text-emerald-600 border-l border-gray-300 hover:bg-emerald-50 transition disabled:opacity-50 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-gray-500">
                    Il timer parte quando lo studente avvia l&apos;attività.
                  </span>
                </div>
                {fieldErrors.tempoLimite && (
                  <p className="text-xs text-red-600 mt-1">
                    {fieldErrors.tempoLimite}
                  </p>
                )}
                {isRilasciata && (
                  <span className="text-xs text-red-500 block mt-1">
                    Immutabile per attività rilasciata.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                Step 2: Configurazione Quesiti
              </h2>
              {!isRilasciata && (
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => handleAddQuesito('MULTIPLA')}
                    className="px-3 py-1.5 border border-[#C24E00] text-[#C24E00] rounded-xl text-sm font-bold hover:bg-orange-50 transition shadow-xs"
                  >
                    + Multipla
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddQuesito('APERTA')}
                    className="px-3 py-1.5 border border-[#C24E00] text-[#C24E00] rounded-xl text-sm font-bold hover:bg-orange-50 transition shadow-xs"
                  >
                    + Aperta
                  </button>
                </div>
              )}
            </div>
            {isRilasciata && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
                Attività rilasciata: i quesiti sono immutabili.
              </p>
            )}

            <div className="space-y-6">
              {formData.quesiti.map((q, qIndex) => (
                <div
                  key={q.id}
                  className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm text-gray-700">
                      Quesito {qIndex + 1} (
                      {q.tipo === 'APERTA' ? 'Aperta' : 'Multipla'})
                    </span>
                    {!isRilasciata && (
                      <button
                        type="button"
                        onClick={() => handleQuesitoDeleteClick(qIndex)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline px-2 py-1 rounded"
                      >
                        Elimina
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600">
                      Traccia *
                    </label>
                    <textarea
                      disabled={isRilasciata}
                      className={`mt-1 block w-full rounded p-2 text-sm bg-white disabled:bg-gray-100 focus:outline-none ${
                        fieldErrors[`quesito-${q.id}-traccia`]
                          ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                          : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
                      }`}
                      rows={2}
                      value={q.traccia}
                      onChange={(e) => {
                        handleUpdateQuesito(qIndex, 'traccia', e.target.value);
                        if (fieldErrors[`quesito-${q.id}-traccia`]) {
                          setFieldErrors((prev) => {
                            const copy = { ...prev };
                            delete copy[`quesito-${q.id}-traccia`];
                            return copy;
                          });
                        }
                      }}
                      placeholder="Testo del quesito..."
                    />
                    {fieldErrors[`quesito-${q.id}-traccia`] && (
                      <p className="text-xs text-red-600 mt-1">
                        {fieldErrors[`quesito-${q.id}-traccia`]}
                      </p>
                    )}
                  </div>

                  {q.tipo === 'MULTIPLA' && (
                    <div className="space-y-2 mt-2">
                      <label className="block text-xs font-medium text-gray-600">
                        Opzioni di Risposta (almeno 2) *
                      </label>
                      <div className="space-y-2">
                        {q.opzioni?.map((opt, opIndex) => {
                          const letter = String.fromCharCode(65 + opIndex);
                          return (
                            <div
                              key={opIndex}
                              className="flex items-center space-x-2"
                            >
                              <span className="text-xs font-bold text-gray-700 w-6">
                                {letter}.
                              </span>
                              <input
                                type="radio"
                                name={`corretta-${q.id}`}
                                disabled={isRilasciata}
                                checked={q.indiceRispostaCorretta === opIndex}
                                onChange={() =>
                                  handleUpdateQuesito(
                                    qIndex,
                                    'indiceRispostaCorretta',
                                    opIndex,
                                  )
                                }
                                title="Imposta come corretta"
                              />
                              <input
                                type="text"
                                disabled={isRilasciata}
                                className="flex-1 border border-gray-300 rounded p-1 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors"
                                value={opt}
                                onChange={(e) => {
                                  const newOpzioni = [...(q.opzioni ?? [])];
                                  newOpzioni[opIndex] = e.target.value;
                                  handleUpdateQuesito(
                                    qIndex,
                                    'opzioni',
                                    newOpzioni,
                                  );
                                  if (fieldErrors[`quesito-${q.id}-opzioni`]) {
                                    setFieldErrors((prev) => {
                                      const copy = { ...prev };
                                      delete copy[`quesito-${q.id}-opzioni`];
                                      return copy;
                                    });
                                  }
                                }}
                                placeholder={`Opzione ${letter}`}
                              />
                              {!isRilasciata && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpzioneDeleteClick(qIndex, opIndex)
                                  }
                                  aria-label="Rimuovi opzione"
                                  title="Rimuovi opzione"
                                  className="text-red-600 hover:text-red-800 p-1 flex items-center justify-center transition"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {fieldErrors[`quesito-${q.id}-opzioni`] && (
                        <p className="text-xs text-red-600 mt-1">
                          {fieldErrors[`quesito-${q.id}-opzioni`]}
                        </p>
                      )}
                      {!isRilasciata && (
                        <button
                          type="button"
                          onClick={() => {
                            const newOpzioni = [...(q.opzioni ?? []), ''];
                            handleUpdateQuesito(qIndex, 'opzioni', newOpzioni);
                          }}
                          className="text-xs text-[#C24E00] hover:text-[#A03F00] font-bold mt-1 inline-block"
                        >
                          + Aggiungi un&apos;opzione di risposta
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Step 3: Selezione Policy Educative dal Catalogo
            </h2>
            <p className="text-sm text-gray-600">
              Seleziona una o più policy educative da applicare
              all&apos;esercitazione per guidare l&apos;interazione maieutica
              con l&apos;AI.
            </p>
            {loadingPolicy ? (
              <div className="p-6 text-center text-sm text-gray-500">
                Caricamento policy educative in corso...
              </div>
            ) : policyError ? (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium">
                {policyError}
              </div>
            ) : catalogoPolicy.length === 0 ? (
              <div className="p-6 text-center text-sm text-gray-500 italic bg-gray-50 rounded-xl border border-gray-200">
                Nessuna policy disponibile nel catalogo.
              </div>
            ) : (
              <div className="space-y-3">
                {catalogoPolicy.map((p) => {
                  const checked = formData.policyCodici.includes(p.codice);
                  return (
                    <label
                      key={p.id}
                      className={`flex items-start p-4 border rounded-lg cursor-pointer transition ${
                        checked
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={(e) => {
                          const newPolicyCodici = e.target.checked
                            ? [...formData.policyCodici, p.codice]
                            : formData.policyCodici.filter(
                                (c) => c !== p.codice,
                              );
                          setFormData({
                            ...formData,
                            policyCodici: newPolicyCodici,
                          });
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 h-5 w-5 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-gray-300'
                        }`}
                      >
                        {checked && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3.5 w-3.5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </span>
                      <div className="ml-3">
                        <span className="block text-sm font-medium text-gray-900">
                          {p.codice} - {p.nome}
                        </span>
                        <span className="block text-xs text-gray-500 mt-1">
                          {p.descrizione}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Step 4: Anteprima
            </h2>
            <div className="bg-[#E8F0FA] border border-blue-200 p-6 rounded-2xl space-y-3 text-sm text-gray-800">
              <h3 className="text-lg font-bold text-gray-900">
                {formData.titolo}
              </h3>
              <p className="text-xs text-gray-600">
                Classe{' '}
                {aulaSelezionata
                  ? `${aulaSelezionata.classe}°${aulaSelezionata.sezione}`
                  : ''}{' '}
                · {formData.tempoLimite} minuti ·{' '}
                {formData.quesiti.length === 1
                  ? '1 quesito'
                  : `${formData.quesiti.length} quesiti`}
              </p>
              <div className="text-xs text-gray-700 mt-2">
                <span className="font-semibold">Obiettivi:</span>{' '}
                {formData.obiettivi}
              </div>
              {formData.descrizione && (
                <div className="text-xs text-gray-700">
                  <span className="font-semibold">Descrizione:</span>{' '}
                  {formData.descrizione}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-sm text-gray-900">
                Quesiti configurati:
              </h4>
              {formData.quesiti.map((q, idx) => (
                <div
                  key={q.id}
                  className="bg-white border border-gray-200 p-4 rounded-xl space-y-2"
                >
                  <div className="text-xs font-semibold text-gray-500">
                    Quesito {idx + 1} (
                    {q.tipo === 'APERTA'
                      ? 'Risposta Aperta'
                      : 'Risposta Multipla'}
                    )
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {q.traccia || '(Traccia non specificata)'}
                  </div>
                  {q.tipo === 'MULTIPLA' && q.opzioni && (
                    <div className="space-y-1 pl-2 pt-1">
                      {q.opzioni.map((opt, optIdx) => {
                        const isCorrect = q.indiceRispostaCorretta === optIdx;
                        const letter = String.fromCharCode(65 + optIdx);
                        return (
                          <div
                            key={optIdx}
                            className={`text-xs flex items-center space-x-2 ${isCorrect ? 'font-bold text-green-700' : 'text-gray-600'}`}
                          >
                            <span>{letter}.</span>
                            <span>{opt || `Opzione ${optIdx + 1}`}</span>
                            {isCorrect && (
                              <span className="bg-green-100 text-green-800 text-[10px] px-1.5 py-0.5 rounded">
                                Corretta
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl space-y-2">
              <h4 className="font-bold text-sm text-gray-900">
                Policy educative applicate:
              </h4>
              {formData.policyCodici.length === 0 ? (
                <p className="text-xs text-gray-500 italic">
                  Nessuna policy educativa selezionata.
                </p>
              ) : (
                <ul className="space-y-1">
                  {formData.policyCodici.map((codice) => {
                    const matchPolicy = catalogoPolicy.find(
                      (p) => p.codice === codice,
                    );
                    return (
                      <li key={codice} className="text-xs text-gray-700">
                        <span className="font-semibold">{codice}</span>
                        {matchPolicy ? ` - ${matchPolicy.nome}` : ''}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mt-8 pt-4 border-t border-[#E5DDD3]">
          {step > 1 ? (
            <>
              <div className="w-40">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-4 py-2 border border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition text-sm flex items-center space-x-1"
                >
                  <span>←</span>
                  <span>{step === 4 ? 'Modifica Attività' : 'Indietro'}</span>
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="px-4 py-2 border border-red-500 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition text-sm"
                >
                  Annulla
                </button>
              </div>

              <div className="w-40 flex justify-end">
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-[#C24E00] text-white rounded-xl font-bold hover:bg-[#A03F00] transition text-sm shadow-sm"
                  >
                    Avanti
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSave}
                    className="px-6 py-2.5 bg-[#C24E00] text-white rounded-xl font-bold hover:bg-[#A03F00] transition text-sm shadow-sm disabled:opacity-50"
                  >
                    {loading ? 'Salvataggio...' : 'Salva attività'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="px-4 py-2 border border-red-500 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition text-sm"
                >
                  Annulla
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 bg-[#C24E00] text-white rounded-xl font-bold hover:bg-[#A03F00] transition text-sm shadow-sm"
                >
                  Avanti
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modale di conferma Annulla */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4">
          <div className="bg-white rounded-2xl border border-[#E5DDD3] shadow-xl max-w-md w-full p-7">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[#E0A82E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-[#141E2B] text-center">
              Annullare la creazione dell&apos;attività?
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              I dati inseriti finora non verranno salvati e andranno persi.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="border border-[#2B6CB0] text-[#2B6CB0] rounded-xl py-2.5 font-semibold hover:bg-blue-50 text-center transition text-sm"
              >
                Continua modifica
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelModal(false);
                  router.push('/docente/dashboard');
                }}
                className="bg-[#B01E3A] text-white rounded-xl py-2.5 font-semibold hover:bg-[#931830] text-center transition text-sm"
              >
                Conferma annullamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale di conferma Eliminazione Quesito */}
      {deleteQuesitoIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4">
          <div className="bg-white rounded-2xl border border-[#E5DDD3] shadow-xl max-w-md w-full p-7">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[#E0A82E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-[#141E2B] text-center">
              Sicuro che vuoi eliminare il quesito?
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              Il quesito e le relative opzioni andranno perse.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteQuesitoIndex(null)}
                className="border border-[#2B6CB0] text-[#2B6CB0] rounded-xl py-2.5 font-semibold hover:bg-blue-50 text-center transition text-sm"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteQuesitoIndex !== null) {
                    handleRemoveQuesito(deleteQuesitoIndex);
                    setDeleteQuesitoIndex(null);
                  }
                }}
                className="bg-[#B01E3A] text-white rounded-xl py-2.5 font-semibold hover:bg-[#931830] text-center transition text-sm"
              >
                Elimina quesito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modale Minimo 1 Quesito */}
      {deleteQuesitoAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4">
          <div className="bg-white rounded-2xl border border-[#E5DDD3] shadow-xl max-w-md w-full p-7">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[#E0A82E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-[#141E2B] text-center">
              Attenzione
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              L&apos;attività deve contenere almeno un quesito.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setDeleteQuesitoAlert(false)}
                className="w-full border border-[#2B6CB0] text-[#2B6CB0] rounded-xl py-2.5 font-semibold hover:bg-blue-50 text-center transition text-sm"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale di conferma Rimozione Opzione */}
      {deleteOpzioneInfo !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4">
          <div className="bg-white rounded-2xl border border-[#E5DDD3] shadow-xl max-w-md w-full p-7">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[#E0A82E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-[#141E2B] text-center">
              Sicuro che vuoi rimuovere l&apos;opzione?
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              L&apos;opzione di risposta selezionata verrà eliminata.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteOpzioneInfo(null)}
                className="border border-[#2B6CB0] text-[#2B6CB0] rounded-xl py-2.5 font-semibold hover:bg-blue-50 text-center transition text-sm"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteOpzioneInfo !== null) {
                    const { qIndex, opIndex } = deleteOpzioneInfo;
                    setFormData((prev) => {
                      const updated = [...prev.quesiti];
                      const q = updated[qIndex];
                      const newOpzioni = (q.opzioni ?? []).filter(
                        (_, i) => i !== opIndex,
                      );
                      let newCorretta = q.indiceRispostaCorretta ?? 0;
                      if (newCorretta === opIndex) newCorretta = 0;
                      else if (newCorretta > opIndex) newCorretta--;

                      updated[qIndex] = {
                        ...q,
                        opzioni: newOpzioni,
                        indiceRispostaCorretta: newCorretta,
                      };
                      return { ...prev, quesiti: updated };
                    });
                    setDeleteOpzioneInfo(null);
                  }
                }}
                className="bg-[#B01E3A] text-white rounded-xl py-2.5 font-semibold hover:bg-[#931830] text-center transition text-sm"
              >
                Rimuovi opzione
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modale Almeno 2 Opzioni */}
      {deleteOpzioneAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4">
          <div className="bg-white rounded-2xl border border-[#E5DDD3] shadow-xl max-w-md w-full p-7">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[#E0A82E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-[#141E2B] text-center">
              Attenzione
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              Un quesito a risposta multipla richiede almeno 2 opzioni.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setDeleteOpzioneAlert(false)}
                className="w-full border border-[#2B6CB0] text-[#2B6CB0] rounded-xl py-2.5 font-semibold hover:bg-blue-50 text-center transition text-sm"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
