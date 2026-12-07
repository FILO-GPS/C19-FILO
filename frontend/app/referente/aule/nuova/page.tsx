'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:3001';
const API_BASE_URL = RAW_API_URL.replace(/\/api\/?$/, '');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NuovaAulaPage(): React.JSX.Element {
  const router = useRouter();

  const [loadingSession, setLoadingSession] = useState<boolean>(true);
  const [istitutoNome, setIstitutoNome] = useState<string>(
    'Istituto Scolastico',
  );

  // Step corrente (1: Classe e sezione, 2: Studenti, 3: Docenti)
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Classe e sezione
  const [classe, setClasse] = useState<string>('');
  const [sezione, setSezione] = useState<string>('');
  const [step1Errors, setStep1Errors] = useState<string[]>([]);
  const [classeInvalid, setClasseInvalid] = useState<boolean>(false);
  const [sezioneInvalid, setSezioneInvalid] = useState<boolean>(false);

  // Step 2: E-mail studenti (3 righe iniziali)
  const [studentiEmails, setStudentiEmails] = useState<string[]>(['', '', '']);
  const [step2Errors, setStep2Errors] = useState<string[]>([]);

  // Step 3: E-mail docenti (3 righe iniziali)
  const [docentiEmails, setDocentiEmails] = useState<string[]>(['', '', '']);
  const [step3Errors, setStep3Errors] = useState<string[]>([]);

  // Modal & Invio
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    async function checkSession() {
      try {
        const token = localStorage.getItem('token');
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`${API_BASE_URL}/api/auth/sessione`, {
          headers,
          credentials: 'include',
        }).catch(() => null);

        if (!res || !res.ok) {
          router.replace('/login');
          return;
        }

        const data = await res.json();
        const utente = data?.utente;

        if (!utente?.ruolo) {
          router.replace('/login');
          return;
        }

        if (utente.ruolo !== 'REFERENTE_ISTITUTO') {
          if (utente.ruolo === 'DOCENTE') router.replace('/docente/dashboard');
          else if (utente.ruolo === 'STUDENTE')
            router.replace('/studente/dashboard');
          else if (utente.ruolo === 'GESTORE_FILO')
            router.replace('/gestore/dashboard');
          else router.replace('/login');
          return;
        }

        if (utente.istituto?.nome) setIstitutoNome(utente.istituto.nome);
        setLoadingSession(false);
      } catch {
        router.replace('/login');
      }
    }

    checkSession();
  }, [router]);

  // --- Validazione Step 1 ---
  const handleNextFromStep1 = () => {
    const errs: string[] = [];
    const trimmedClasse = classe.trim();
    const trimmedSezione = sezione.trim().toUpperCase();

    let cInvalid = false;
    let sInvalid = false;

    const classeNum = Number(trimmedClasse);
    if (
      !trimmedClasse ||
      !Number.isInteger(classeNum) ||
      classeNum < 1 ||
      classeNum > 5
    ) {
      cInvalid = true;
      errs.push(
        trimmedClasse
          ? `Formato non conforme: ${trimmedClasse}`
          : 'Inserisci un anno di corso valido compreso tra 1 e 5.',
      );
    }

    if (!trimmedSezione || !/^[A-Z]$/.test(trimmedSezione)) {
      sInvalid = true;
      errs.push(
        trimmedSezione
          ? `Sezione non conforme: ${trimmedSezione}`
          : 'Inserisci una singola lettera (A-Z) per la sezione.',
      );
    }

    setClasseInvalid(cInvalid);
    setSezioneInvalid(sInvalid);
    setStep1Errors(errs);

    if (errs.length === 0) {
      setSezione(trimmedSezione);
      setStep(2);
    }
  };

  // --- Gestione & Validazione Step 2 (Studenti) ---
  const handleUpdateStudente = (index: number, value: string) => {
    setStudentiEmails((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (step2Errors.length > 0) setStep2Errors([]);
  };

  const handleAddStudenteRow = () => {
    setStudentiEmails((prev) => [...prev, '']);
  };

  const handleRemoveStudenteRow = (index: number) => {
    setStudentiEmails((prev) => {
      if (prev.length <= 1) return [''];
      return prev.filter((_, i) => i !== index);
    });
    if (step2Errors.length > 0) setStep2Errors([]);
  };

  const handleNextFromStep2 = () => {
    const errs: string[] = [];
    const nonEmpty = studentiEmails
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (nonEmpty.length === 0) {
      errs.push('Non hai inserito nessuna e-mail');
    } else {
      const seen = new Set<string>();
      for (const email of nonEmpty) {
        if (!EMAIL_REGEX.test(email)) {
          errs.push(`Il formato dell'email non è conforme: ${email}`);
        } else if (seen.has(email)) {
          errs.push(`E-mail duplicata nella lista: ${email}`);
        }
        seen.add(email);
      }
    }

    setStep2Errors(errs);
    if (errs.length === 0) {
      setStep(3);
    }
  };

  // --- Gestione & Validazione Step 3 (Docenti) ---
  const handleUpdateDocente = (index: number, value: string) => {
    setDocentiEmails((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (step3Errors.length > 0) setStep3Errors([]);
  };

  const handleAddDocenteRow = () => {
    setDocentiEmails((prev) => [...prev, '']);
  };

  const handleRemoveDocenteRow = (index: number) => {
    setDocentiEmails((prev) => {
      if (prev.length <= 1) return [''];
      return prev.filter((_, i) => i !== index);
    });
    if (step3Errors.length > 0) setStep3Errors([]);
  };

  const handleOpenCreateConfirm = () => {
    const errs: string[] = [];
    const nonEmptyDocenti = docentiEmails
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const nonEmptyStudenti = new Set(
      studentiEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
    );

    if (nonEmptyDocenti.length === 0) {
      errs.push('Non hai inserito nessuna e-mail');
    } else {
      const seen = new Set<string>();
      for (const email of nonEmptyDocenti) {
        if (!EMAIL_REGEX.test(email)) {
          errs.push(`Il formato dell'email non è conforme: ${email}`);
        } else if (seen.has(email)) {
          errs.push(`E-mail duplicata nella lista: ${email}`);
        } else if (nonEmptyStudenti.has(email)) {
          errs.push(`L'e-mail ${email} è già stata inserita tra gli studenti.`);
        }
        seen.add(email);
      }
    }

    setStep3Errors(errs);
    if (errs.length === 0) {
      setShowCreateModal(true);
    }
  };

  // --- Conferma Creazione Aula (POST /api/gui/aule) ---
  const handleConfirmCreateAula = async () => {
    setShowCreateModal(false);
    setSubmitting(true);
    setStep3Errors([]);

    const validStudenti = studentiEmails
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
      .map((email) => ({ email }));

    const validDocenti = docentiEmails
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
      .map((email) => ({ email }));

    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/gui/aule`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          classe: Number(classe.trim()),
          sezione: sezione.trim().toUpperCase(),
          studenti: validStudenti,
          docenti: validDocenti,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message ||
            data.error ||
            "Errore durante la creazione dell'aula virtuale.",
        );
      }

      setSuccessMessage(
        data.message ||
          `Aula ${classe.trim()}°${sezione.trim().toUpperCase()} creata con successo!`,
      );

      setTimeout(() => {
        router.push('/referente/dashboard');
      }, 1200);
    } catch (err: unknown) {
      setStep3Errors([
        err instanceof Error
          ? err.message
          : 'Errore di connessione con il server.',
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingSession) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
        Verifica sessione referente in corso...
      </div>
    );
  }

  const validStudentiCount = studentiEmails
    .map((e) => e.trim())
    .filter(Boolean).length;
  const validDocentiCount = docentiEmails
    .map((e) => e.trim())
    .filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#FDF8F2] text-stone-900 px-6 sm:px-10 py-6 space-y-6">
      {/* Intestazione senza sfondo */}
      <div className="max-w-3xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#C24E00]">
          FILO · GESTIONE UTENTI E ISTITUTO
        </span>
        <h1 className="text-2xl font-bold text-stone-900 mt-1">
          Crea Nuova Aula Virtuale
        </h1>
        <p className="text-sm text-stone-600 mt-0.5">
          Definisci classe e sezione e associa i docenti e gli studenti
          dell&apos;istituto tramite e-mail istituzionale.
        </p>
      </div>

      {/* Card centrale Wizard */}
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-stone-200/90 shadow-xs p-7 sm:p-10">
        {/* Titolo e sottotitolo card */}
        <div>
          <h2 className="text-xl font-bold text-[#C24E00]">Creazione aula</h2>
          <p className="text-xs text-stone-500 mt-1">
            {step === 1 ? 'Nuova aula' : 'Nuova classe'} · {istitutoNome}
          </p>
        </div>

        {/* Stepper 1 - 2 - 3 */}
        <div className="mt-6 pb-6 border-b border-stone-100 flex items-center justify-between gap-2 sm:gap-4">
          {/* Step 1 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                step >= 1
                  ? 'bg-[#C24E00] text-white'
                  : 'border border-stone-300 text-stone-500 bg-white'
              }`}
            >
              1
            </span>
            <span
              className={`text-xs font-semibold ${
                step === 1 ? 'text-stone-900' : 'text-stone-500'
              }`}
            >
              Classe e sezione
            </span>
          </div>

          <div className="flex-1 h-px bg-stone-200" />

          {/* Step 2 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                step >= 2
                  ? 'bg-[#C24E00] text-white'
                  : 'border border-stone-300 text-stone-500 bg-white'
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold ${
                step === 2 ? 'text-stone-900' : 'text-stone-500'
              }`}
            >
              Studenti
            </span>
          </div>

          <div className="flex-1 h-px bg-stone-200" />

          {/* Step 3 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                step >= 3
                  ? 'bg-[#C24E00] text-white'
                  : 'border border-stone-300 text-stone-500 bg-white'
              }`}
            >
              3
            </span>
            <span
              className={`text-xs font-semibold ${
                step === 3 ? 'text-stone-900' : 'text-stone-500'
              }`}
            >
              Docenti
            </span>
          </div>
        </div>

        {/* Banner successo */}
        {successMessage && (
          <div className="mt-6 rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-xs font-semibold text-green-800">
            {successMessage} Reindirizzamento alla lista aule...
          </div>
        )}

        {/* ================= STEP 1: CLASSE E SEZIONE ================= */}
        {step === 1 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Classe e sezione
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Definisci la classe e la sezione della nuova aula.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="classe-input"
                  className="block text-xs font-bold text-stone-800 mb-1.5"
                >
                  Classe*
                </label>
                <input
                  id="classe-input"
                  type="text"
                  placeholder="Es. 5"
                  value={classe}
                  onChange={(e) => {
                    setClasse(e.target.value);
                    if (classeInvalid) setClasseInvalid(false);
                    if (step1Errors.length > 0) setStep1Errors([]);
                  }}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm bg-white text-stone-900 border focus:outline-none transition ${
                    classeInvalid
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-stone-300 focus:border-[#C24E00]'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="sezione-input"
                  className="block text-xs font-bold text-stone-800 mb-1.5"
                >
                  Sezione
                </label>
                <input
                  id="sezione-input"
                  type="text"
                  maxLength={1}
                  placeholder="Es. E"
                  value={sezione}
                  onChange={(e) => {
                    setSezione(e.target.value.toUpperCase());
                    if (sezioneInvalid) setSezioneInvalid(false);
                    if (step1Errors.length > 0) setStep1Errors([]);
                  }}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm bg-white text-stone-900 uppercase border focus:outline-none transition ${
                    sezioneInvalid
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-stone-300 focus:border-[#C24E00]'
                  }`}
                />
              </div>
            </div>

            {/* Errori Step 1 */}
            {step1Errors.length > 0 && (
              <div className="space-y-2">
                {step1Errors.map((errMsg, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-200/80 px-4 py-2.5 text-xs font-medium text-red-700"
                  >
                    <span className="w-4 h-4 rounded-full border border-red-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                      !
                    </span>
                    <span>{errMsg}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-stone-500">
              Inserisci solo l&apos;anno nel campo Classe e una lettera nel
              campo Sezione.
            </p>

            {/* Footer Step 1 */}
            <div className="pt-8 mt-6 border-t border-stone-100 grid grid-cols-3 items-center">
              <div className="justify-self-start">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="min-w-32 px-5 py-2.5 rounded-xl border border-red-300 bg-white hover:bg-red-50 active:scale-[0.99] text-red-700 text-xs font-bold transition cursor-pointer"
                >
                  Annulla
                </button>
              </div>

              <div className="justify-self-center" />

              <div className="justify-self-end">
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="min-w-32 px-6 py-2.5 rounded-xl bg-[#C24E00] hover:bg-orange-800 active:scale-[0.99] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Avanti
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: STUDENTI ================= */}
        {step === 2 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                E-mail studenti
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Associa gli studenti all&apos;aula {classe.trim()}°
                {sezione.trim().toUpperCase()} tramite l&apos;e-mail
                istituzionale.
              </p>
            </div>

            {/* Lista campi email numerati */}
            <div className="space-y-3">
              {studentiEmails.map((emailVal, idx) => (
                <div key={idx} className="flex items-center gap-3.5">
                  <span className="w-5 text-xs font-medium text-stone-500 text-right shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="email"
                    placeholder="nome.cognome@edu.istituto.it"
                    value={emailVal}
                    onChange={(e) => handleUpdateStudente(idx, e.target.value)}
                    className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm bg-white text-stone-900 focus:outline-none focus:border-[#C24E00] transition"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveStudenteRow(idx)}
                    aria-label={`Rimuovi riga studente ${idx + 1}`}
                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* + Aggiungi e-mail */}
            <div className="pl-8">
              <button
                type="button"
                onClick={handleAddStudenteRow}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E00] hover:text-orange-800 transition cursor-pointer"
              >
                <span className="text-base leading-none">+</span>
                <span>Aggiungi e-mail</span>
              </button>
            </div>

            {/* Errori Step 2 */}
            {step2Errors.length > 0 && (
              <div className="space-y-2 pt-1">
                {step2Errors.map((errMsg, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-200/80 px-4 py-2.5 text-xs font-medium text-red-700"
                  >
                    <span className="w-4 h-4 rounded-full border border-red-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                      !
                    </span>
                    <span>{errMsg}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Step 2 */}
            <div className="pt-6 mt-6 border-t border-stone-100 grid grid-cols-3 items-center">
              <div className="justify-self-start">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-w-32 px-5 py-2.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 active:scale-[0.99] text-blue-700 text-xs font-bold transition cursor-pointer"
                >
                  Indietro
                </button>
              </div>

              <div className="justify-self-center">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="min-w-32 px-5 py-2.5 rounded-xl border border-red-300 bg-white hover:bg-red-50 active:scale-[0.99] text-red-700 text-xs font-bold transition cursor-pointer"
                >
                  Annulla
                </button>
              </div>

              <div className="justify-self-end">
                <button
                  type="button"
                  onClick={handleNextFromStep2}
                  className="min-w-32 px-6 py-2.5 rounded-xl bg-[#C24E00] hover:bg-orange-800 active:scale-[0.99] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Avanti
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 3: DOCENTI ================= */}
        {step === 3 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                E-mail docenti
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Associa i docenti all&apos;aula {classe.trim()}°
                {sezione.trim().toUpperCase()} tramite l&apos;e-mail
                istituzionale.
              </p>
            </div>

            {/* Lista campi email numerati */}
            <div className="space-y-3">
              {docentiEmails.map((emailVal, idx) => (
                <div key={idx} className="flex items-center gap-3.5">
                  <span className="w-5 text-xs font-medium text-stone-500 text-right shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="email"
                    placeholder="nome.cognome@edu.istituto.it"
                    value={emailVal}
                    onChange={(e) => handleUpdateDocente(idx, e.target.value)}
                    className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm bg-white text-stone-900 focus:outline-none focus:border-[#C24E00] transition"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveDocenteRow(idx)}
                    aria-label={`Rimuovi riga docente ${idx + 1}`}
                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* + Aggiungi e-mail */}
            <div className="pl-8">
              <button
                type="button"
                onClick={handleAddDocenteRow}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E00] hover:text-orange-800 transition cursor-pointer"
              >
                <span className="text-base leading-none">+</span>
                <span>Aggiungi e-mail</span>
              </button>
            </div>

            {/* Errori Step 3 */}
            {step3Errors.length > 0 && (
              <div className="space-y-2 pt-1">
                {step3Errors.map((errMsg, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-200/80 px-4 py-2.5 text-xs font-medium text-red-700"
                  >
                    <span className="w-4 h-4 rounded-full border border-red-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                      !
                    </span>
                    <span>{errMsg}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Step 3 */}
            <div className="pt-6 mt-6 border-t border-stone-100 grid grid-cols-3 items-center">
              <div className="justify-self-start">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={submitting}
                  className="min-w-32 px-5 py-2.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 active:scale-[0.99] text-blue-700 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  Indietro
                </button>
              </div>

              <div className="justify-self-center">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  disabled={submitting}
                  className="min-w-32 px-5 py-2.5 rounded-xl border border-red-300 bg-white hover:bg-red-50 active:scale-[0.99] text-red-700 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  Annulla
                </button>
              </div>

              <div className="justify-self-end">
                <button
                  type="button"
                  onClick={handleOpenCreateConfirm}
                  disabled={submitting}
                  className="min-w-32 px-6 py-2.5 rounded-xl bg-[#C24E00] hover:bg-orange-800 active:scale-[0.99] text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Creazione...' : 'Crea Aula'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL CONFERMA ANNULLA ================= */}
      {showCancelModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-annulla-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 p-6 shadow-xl space-y-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                Annulla creazione
              </span>
              <h3
                id="modal-annulla-title"
                className="text-lg font-bold text-stone-900"
              >
                Vuoi annullare la creazione dell&apos;aula?
              </h3>
              <p className="text-sm text-stone-600">
                I dati inseriti finora non verranno salvati e tornerai alla
                lista delle aule.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 text-xs font-semibold transition cursor-pointer"
              >
                Continua
              </button>
              <button
                type="button"
                onClick={() => router.push('/referente/dashboard')}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Sì, annulla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL CONFERMA CREA AULA ================= */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-crea-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 p-6 shadow-xl space-y-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C24E00]">
                Conferma creazione aula
              </span>
              <h3
                id="modal-crea-title"
                className="text-lg font-bold text-stone-900"
              >
                Creare l&apos;aula {classe.trim()}°
                {sezione.trim().toUpperCase()}?
              </h3>
              <p className="text-sm text-stone-600">
                Verifica il riepilogo prima di confermare la creazione della
                nuova aula virtuale:
              </p>
            </div>

            <div className="rounded-xl bg-[#FDF8F2] border border-stone-200 p-3.5 space-y-1.5 text-xs text-stone-700">
              <div className="flex justify-between">
                <span className="font-semibold">Aula:</span>
                <span className="font-bold text-stone-900">
                  {classe.trim()}° {sezione.trim().toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Studenti associati:</span>
                <span className="font-bold text-stone-900">
                  {validStudentiCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Docenti associati:</span>
                <span className="font-bold text-stone-900">
                  {validDocentiCount}
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 text-xs font-semibold transition cursor-pointer"
              >
                Indietro
              </button>
              <button
                type="button"
                onClick={handleConfirmCreateAula}
                className="px-5 py-2 rounded-xl bg-[#C24E00] hover:bg-orange-800 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Conferma
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
