'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchCatalogoPolicy } from '../../lib/api/attivita';
import {
  type QuesitoWizard,
  type PolicyItem,
  type AulaOption,
  type AttivitaFormData,
} from './wizard/types';
import { validateStep } from './wizard/validation';
import { Step1InfoGenerali } from './wizard/Step1InfoGenerali';
import { Step2Quesiti } from './wizard/Step2Quesiti';
import { Step3Policy } from './wizard/Step3Policy';
import { Step4Preview } from './wizard/Step4Preview';

export type { QuesitoWizard, PolicyItem, AttivitaFormData };

interface WizardConfigurazioneAttivitaProps {
  docenteId?: string;
  auleDisponibili: AulaOption[];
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
  auleDisponibili,
  initialData,
  onSaveBozza,
}: WizardConfigurazioneAttivitaProps) {
  const router = useRouter();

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
    let active = true;
    async function loadPolicy() {
      setLoadingPolicy(true);
      setPolicyError(null);
      try {
        const items = await fetchCatalogoPolicy();
        if (active) {
          setCatalogoPolicy(items);
        }
      } catch (err) {
        if (active) {
          setPolicyError(
            err instanceof Error
              ? err.message
              : 'Impossibile contattare il server per il catalogo policy.',
          );
        }
      } finally {
        if (active) {
          setLoadingPolicy(false);
        }
      }
    }
    loadPolicy();
    return () => {
      active = false;
    };
  }, []);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleNext = () => {
    setError(null);
    const newErrors = validateStep(step, formData, effectiveAulaVirtualeId);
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
    setFormData((prev) => ({
      ...prev,
      quesiti: [
        ...prev.quesiti,
        tipo === 'APERTA'
          ? { id: newId, tipo: 'APERTA', traccia: '', ordine: nextOrdine }
          : {
              id: newId,
              tipo: 'MULTIPLA',
              traccia: '',
              opzioni: ['', ''],
              indiceRispostaCorretta: 0,
              ordine: nextOrdine,
            },
      ],
    }));
  };

  const handleRemoveQuesito = (index: number) => {
    if (isRilasciata) return;
    setFormData((prev) => ({
      ...prev,
      quesiti: prev.quesiti
        .filter((_, i) => i !== index)
        .map((q, i) => ({ ...q, ordine: i + 1 })),
    }));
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

  const handleTogglePolicy = (codice: string, checked: boolean) => {
    if (isRilasciata) return;
    setFormData((prev) => ({
      ...prev,
      policyCodici: checked
        ? [...prev.policyCodici, codice]
        : prev.policyCodici.filter((c) => c !== codice),
    }));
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
                      const errs = validateStep(
                        intermediate,
                        formData,
                        effectiveAulaVirtualeId,
                      );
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
          <Step1InfoGenerali
            formData={formData}
            setFormData={setFormData}
            auleDisponibili={auleDisponibili}
            effectiveAulaVirtualeId={effectiveAulaVirtualeId}
            fieldErrors={fieldErrors}
            clearFieldError={clearFieldError}
            isRilasciata={isRilasciata}
          />
        )}

        {step === 2 && (
          <Step2Quesiti
            quesiti={formData.quesiti}
            isRilasciata={isRilasciata}
            fieldErrors={fieldErrors}
            clearFieldError={clearFieldError}
            onAddQuesito={handleAddQuesito}
            onUpdateQuesito={handleUpdateQuesito}
            onQuesitoDeleteClick={handleQuesitoDeleteClick}
            onOpzioneDeleteClick={handleOpzioneDeleteClick}
          />
        )}

        {step === 3 && (
          <Step3Policy
            catalogoPolicy={catalogoPolicy}
            selectedCodici={formData.policyCodici}
            loadingPolicy={loadingPolicy}
            policyError={policyError}
            isRilasciata={isRilasciata}
            onTogglePolicy={handleTogglePolicy}
          />
        )}

        {step === 4 && (
          <Step4Preview
            formData={formData}
            aulaSelezionata={aulaSelezionata}
            catalogoPolicy={catalogoPolicy}
          />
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
                    disabled={loading || isRilasciata}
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
