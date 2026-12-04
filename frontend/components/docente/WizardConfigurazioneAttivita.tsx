'use client';

import React, { useState, useEffect } from 'react';

export interface QuesitoWizard {
  id: string;
  tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
  traccia: string;
  opzioni?: string[];
  indiceRispostaCorretta?: number;
}

export interface PolicyItem {
  id: string;
  nome: string;
  descrizione: string;
}

export interface AttivitaFormData {
  titolo: string;
  descrizione: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  aulaId: string;
  quesiti: QuesitoWizard[];
  policyIds: string[];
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
    stato?: string;
    pinAttivita?: { codice: string };
  };
  onSaveBozza: (data: AttivitaFormData) => Promise<string>;
  onRilascia: (id: string) => Promise<{ pinAttivita?: { codice: string } }>;
}

export default function WizardConfigurazioneAttivita({
  docenteId,
  auleDisponibili,
  initialData,
  onSaveBozza,
  onRilascia,
}: WizardConfigurazioneAttivitaProps) {
  void docenteId;

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<AttivitaFormData>({
    titolo: initialData?.titolo ?? '',
    descrizione: initialData?.descrizione ?? '',
    obiettiviDidattici: initialData?.obiettiviDidattici ?? '',
    tempoLimite: initialData?.tempoLimite ?? 45,
    aulaId: initialData?.aulaId ?? auleDisponibili[0]?.id ?? '',
    quesiti: initialData?.quesiti ?? [
      { id: 'q-1', tipologia: 'RISPOSTA_APERTA', traccia: '' },
    ],
    policyIds: initialData?.policyIds ?? [],
  });

  const [catalogoPolicy, setCatalogoPolicy] = useState<PolicyItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | undefined>(initialData?.id);
  const [pinGenerato, setPinGenerato] = useState<string | undefined>(
    initialData?.pinAttivita?.codice,
  );
  const [statoAttivita, setStatoAttivita] = useState<string>(
    initialData?.stato ?? 'NON_PUBBLICATA',
  );

  const isRilasciata = statoAttivita === 'RILASCIATA';

  useEffect(() => {
    async function fetchPolicy() {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
        const res = await fetch(`${baseUrl}/policy`);
        if (res.ok) {
          const data = await res.json();
          setCatalogoPolicy(data);
        }
      } catch (err) {
        console.error('Errore caricamento policy:', err);
      }
    }
    fetchPolicy();
  }, []);

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!formData.titolo.trim()) {
        setError('Il titolo è obbligatorio.');
        return;
      }
      if (!formData.obiettiviDidattici.trim()) {
        setError('Gli obiettivi didattici sono obbligatori.');
        return;
      }
      if (!formData.aulaId) {
        setError('Selezionare un’aula virtuale.');
        return;
      }
      if (formData.tempoLimite <= 0) {
        setError('Il tempo limite deve essere maggiore di zero.');
        return;
      }
    }
    if (step === 2) {
      if (formData.quesiti.length === 0) {
        setError('Inserire almeno un quesito.');
        return;
      }
      for (const q of formData.quesiti) {
        if (!q.traccia.trim()) {
          setError('Tutti i quesiti devono avere una traccia.');
          return;
        }
        if (q.tipologia === 'RISPOSTA_MULTIPLA') {
          if (!q.opzioni || q.opzioni.length < 2) {
            setError(
              'I quesiti a risposta multipla richiedono almeno 2 opzioni.',
            );
            return;
          }
          if (
            q.indiceRispostaCorretta === undefined ||
            q.indiceRispostaCorretta < 0 ||
            q.indiceRispostaCorretta >= q.opzioni.length
          ) {
            setError(
              'Selezionare una risposta corretta valida per ciascun quesito a risposta multipla.',
            );
            return;
          }
        }
      }
    }
    setStep((prev) => Math.min(prev + 1, 4));
  };

  const handlePrev = () => {
    setError(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleAddQuesito = (
    tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA',
  ) => {
    if (isRilasciata) return;
    const newId = `q-${Date.now()}`;
    if (tipologia === 'RISPOSTA_APERTA') {
      setFormData({
        ...formData,
        quesiti: [
          ...formData.quesiti,
          { id: newId, tipologia: 'RISPOSTA_APERTA', traccia: '' },
        ],
      });
    } else {
      setFormData({
        ...formData,
        quesiti: [
          ...formData.quesiti,
          {
            id: newId,
            tipologia: 'RISPOSTA_MULTIPLA',
            traccia: '',
            opzioni: ['', ''],
            indiceRispostaCorretta: 0,
          },
        ],
      });
    }
  };

  const handleRemoveQuesito = (index: number) => {
    if (isRilasciata) return;
    const updated = formData.quesiti.filter((_, i) => i !== index);
    setFormData({ ...formData, quesiti: updated });
  };

  const handleUpdateQuesito = (
    index: number,
    field: string,
    value: unknown,
  ) => {
    if (isRilasciata) return;
    const updated = [...formData.quesiti];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, quesiti: updated });
  };

  const handleSaveDraft = async () => {
    setError(null);
    setLoading(true);
    try {
      const id = await onSaveBozza(formData);
      setSavedId(id);
      alert('Bozza salvata con successo.');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Errore salvataggio bozza.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setError(null);
    setLoading(true);
    try {
      let targetId = savedId;
      if (!targetId) {
        targetId = await onSaveBozza(formData);
        setSavedId(targetId);
      }
      const res = await onRilascia(targetId);
      setStatoAttivita('RILASCIATA');
      if (res?.pinAttivita?.codice) {
        setPinGenerato(res.pinAttivita.codice);
      }
      setStep(4);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Errore rilascio attività.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg p-6">
      <div className="flex border-b pb-4 mb-6 justify-between items-center text-sm font-medium text-gray-500">
        <span className={step === 1 ? 'text-indigo-600 font-bold' : ''}>
          1. Info &amp; Timer
        </span>
        <span className={step === 2 ? 'text-indigo-600 font-bold' : ''}>
          2. Quesiti
        </span>
        <span className={step === 3 ? 'text-indigo-600 font-bold' : ''}>
          3. Policy
        </span>
        <span className={step === 4 ? 'text-indigo-600 font-bold' : ''}>
          4. Anteprima &amp; Rilascio
        </span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      {pinGenerato && (
        <div className="mb-6 p-4 bg-green-50 border border-green-300 rounded text-center">
          <h3 className="text-lg font-bold text-green-800">
            Attività Rilasciata con Successo!
          </h3>
          <p className="text-sm text-green-700 mt-1">
            PIN di Accesso Studenti:
          </p>
          <div className="text-3xl font-mono font-extrabold tracking-widest text-green-900 my-2">
            {pinGenerato}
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
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm"
              value={formData.titolo}
              onChange={(e) =>
                setFormData({ ...formData, titolo: e.target.value })
              }
              placeholder="Es. Laboratorio di Analisi Critica"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Descrizione
            </label>
            <textarea
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm"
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
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm"
              rows={2}
              value={formData.obiettiviDidattici}
              onChange={(e) =>
                setFormData({ ...formData, obiettiviDidattici: e.target.value })
              }
              placeholder="Competenze e obiettivi attesi..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Aula Virtuale *
              </label>
              <select
                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm"
                value={formData.aulaId}
                onChange={(e) =>
                  setFormData({ ...formData, aulaId: e.target.value })
                }
              >
                {auleDisponibili.map((a) => (
                  <option key={a.id} value={a.id}>
                    Classe {a.classe} {a.sezione}{' '}
                    {a.istituto?.nome ? `(${a.istituto.nome})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Tempo Limite (minuti) *
              </label>
              <input
                type="number"
                min="1"
                disabled={isRilasciata}
                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm bg-gray-50 disabled:bg-gray-200"
                value={formData.tempoLimite}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tempoLimite: parseInt(e.target.value) || 0,
                  })
                }
              />
              {isRilasciata && (
                <span className="text-xs text-red-500">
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
                  onClick={() => handleAddQuesito('RISPOSTA_APERTA')}
                  className="px-3 py-1 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700"
                >
                  + Risposta Aperta
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQuesito('RISPOSTA_MULTIPLA')}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700"
                >
                  + Risposta Multipla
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
                    {q.tipologia === 'RISPOSTA_APERTA' ? 'Aperta' : 'Multipla'})
                  </span>
                  {!isRilasciata && formData.quesiti.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuesito(qIndex)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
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
                    className="mt-1 block w-full border border-gray-300 rounded p-2 text-sm bg-white disabled:bg-gray-100"
                    rows={2}
                    value={q.traccia}
                    onChange={(e) =>
                      handleUpdateQuesito(qIndex, 'traccia', e.target.value)
                    }
                    placeholder="Testo del quesito..."
                  />
                </div>

                {q.tipologia === 'RISPOSTA_MULTIPLA' && (
                  <div className="space-y-2 mt-2">
                    <label className="block text-xs font-medium text-gray-600">
                      Opzioni di Risposta (almeno 2) *
                    </label>
                    {q.opzioni?.map((opt, opIndex) => (
                      <div
                        key={opIndex}
                        className="flex items-center space-x-2"
                      >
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
                          className="flex-1 border border-gray-300 rounded p-1 text-sm bg-white disabled:bg-gray-100"
                          value={opt}
                          onChange={(e) => {
                            const newOpzioni = [...(q.opzioni ?? [])];
                            newOpzioni[opIndex] = e.target.value;
                            handleUpdateQuesito(qIndex, 'opzioni', newOpzioni);
                          }}
                          placeholder={`Opzione ${opIndex + 1}`}
                        />
                        {!isRilasciata && (q.opzioni ?? []).length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newOpzioni = (q.opzioni ?? []).filter(
                                (_, i) => i !== opIndex,
                              );
                              let newCorretta = q.indiceRispostaCorretta ?? 0;
                              if (newCorretta === opIndex) newCorretta = 0;
                              else if (newCorretta > opIndex) newCorretta--;
                              handleUpdateQuesito(
                                qIndex,
                                'opzioni',
                                newOpzioni,
                              );
                              handleUpdateQuesito(
                                qIndex,
                                'indiceRispostaCorretta',
                                newCorretta,
                              );
                            }}
                            className="text-xs text-red-500 hover:text-red-700"
                          >
                            Rimuovi
                          </button>
                        )}
                      </div>
                    ))}
                    {!isRilasciata && (
                      <button
                        type="button"
                        onClick={() => {
                          const newOpzioni = [...(q.opzioni ?? []), ''];
                          handleUpdateQuesito(qIndex, 'opzioni', newOpzioni);
                        }}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium mt-1"
                      >
                        + Aggiungi opzione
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
            all&apos;esercitazione per guidare l&apos;interazione maieutica con
            l&apos;AI.
          </p>
          <div className="space-y-3">
            {catalogoPolicy.map((p) => {
              const checked = formData.policyIds.includes(p.id);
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
                    className="mt-1 h-4 w-4 text-indigo-650 border-gray-300 rounded"
                    checked={checked}
                    onChange={(e) => {
                      const newPolicyIds = e.target.checked
                        ? [...formData.policyIds, p.id]
                        : formData.policyIds.filter((id) => id !== p.id);
                      setFormData({ ...formData, policyIds: newPolicyIds });
                    }}
                  />
                  <div className="ml-3">
                    <span className="block text-sm font-medium text-gray-900">
                      {p.nome}
                    </span>
                    <span className="block text-xs text-gray-500 mt-1">
                      {p.descrizione}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Step 4: Anteprima &amp; Rilascio
          </h2>
          <div className="bg-gray-50 p-4 rounded-lg space-y-3 text-sm text-gray-700">
            <div>
              <span className="font-bold text-gray-900">Titolo:</span>{' '}
              {formData.titolo}
            </div>
            <div>
              <span className="font-bold text-gray-900">Descrizione:</span>{' '}
              {formData.descrizione || 'Nessuna descrizione'}
            </div>
            <div>
              <span className="font-bold text-gray-900">
                Obiettivi Didattici:
              </span>{' '}
              {formData.obiettiviDidattici}
            </div>
            <div>
              <span className="font-bold text-gray-900">Tempo Limite:</span>{' '}
              {formData.tempoLimite} minuti
            </div>
            <div>
              <span className="font-bold text-gray-900">
                Quesiti configurati:
              </span>{' '}
              {formData.quesiti.length}
            </div>
            <div>
              <span className="font-bold text-gray-900">Policy associate:</span>{' '}
              {formData.policyIds.length}
            </div>
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleSaveDraft}
              className="px-4 py-2 bg-gray-600 text-white rounded font-medium hover:bg-gray-700 disabled:opacity-50"
            >
              Salva Bozza
            </button>
            <button
              type="button"
              disabled={loading || isRilasciata}
              onClick={handlePublish}
              className="px-6 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {isRilasciata
                ? 'Attività Già Rilasciata'
                : 'Rilascia Attività e Genera PIN'}
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mt-8 pt-4 border-t">
        {step > 1 ? (
          <button
            type="button"
            onClick={handlePrev}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded font-medium hover:bg-gray-50"
          >
            Indietro
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="px-4 py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
          >
            Avanti
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
          >
            Salva Modifiche
          </button>
        )}
      </div>
    </div>
  );
}
