'use client';

interface QuesitoAttivita {
  id: string;
  tipologia: 'RISPOSTA_MULTIPLA' | 'RISPOSTA_APERTA';
  traccia: string;
  opzioni?: string[];
}

interface RispostaStudente {
  quesitoId: string;
  valore: string | number;
}

interface DettaglioElaboratoViewProps {
  dettaglio: {
    id: string;
    stato: string;
    avviatoAt: string;
    consegnatoAt: string | null;
    studente: {
      id: string;
      nome: string;
      cognome: string;
    };
    aula: {
      id: string;
      classe: number;
      sezione: string;
    };
    attivita: {
      id: string;
      titolo: string;
      quesiti: QuesitoAttivita[] | unknown;
    };
    contenuto: RispostaStudente[] | unknown;
  };
}

export function DettaglioElaboratoView({
  dettaglio,
}: DettaglioElaboratoViewProps) {
  const quesiti = (
    Array.isArray(dettaglio.attivita.quesiti) ? dettaglio.attivita.quesiti : []
  ) as QuesitoAttivita[];

  const risposte = (
    Array.isArray(dettaglio.contenuto) ? dettaglio.contenuto : []
  ) as RispostaStudente[];

  const risposteMap = new Map<string, string | number>();
  risposte.forEach((r) => {
    risposteMap.set(r.quesitoId, r.valore);
  });

  const totQuesiti = quesiti.length;
  const quesitiCompilati = quesiti.filter((q) => {
    const val = risposteMap.get(q.id);
    return val !== undefined && val !== null && String(val).trim() !== '';
  }).length;

  const getBadgeStato = (stato: string) => {
    switch (stato) {
      case 'CONSEGNATO':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
            CONSEGNATO
          </span>
        );
      case 'VALUTATO':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-700 rounded-md border border-blue-200">
            VALUTATO
          </span>
        );
      case 'IN_COMPILAZIONE':
        return (
          <span className="px-2.5 py-1 text-xs font-semibold bg-amber-50 text-amber-700 rounded-md border border-amber-200">
            IN COMPILAZIONE
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-xs font-semibold bg-stone-100 text-stone-700 rounded-md border border-stone-200">
            {stato}
          </span>
        );
    }
  };

  const formatDataOra = (isoString: string | null) => {
    if (!isoString) return 'Data non disponibile';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 space-y-6">
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Elaborato</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {dettaglio.studente.nome} {dettaglio.studente.cognome} · Classe{' '}
            {dettaglio.aula.classe}ª{dettaglio.aula.sezione}
          </p>
        </div>
        <div>{getBadgeStato(dettaglio.stato)}</div>
      </div>

      <div className="space-y-6 max-h-[650px] overflow-y-auto pr-2">
        {quesiti.length === 0 ? (
          <p className="text-sm text-stone-500 italic py-4 text-center">
            Nessun quesito presente in questa attività.
          </p>
        ) : (
          quesiti.map((q, index) => {
            const rispostaStudente = risposteMap.get(q.id);
            const haRisposta =
              rispostaStudente !== undefined &&
              rispostaStudente !== null &&
              String(rispostaStudente).trim() !== '';

            return (
              <div
                key={q.id || index}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-600 tracking-wide uppercase">
                    QUESITO {index + 1}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                      q.tipologia === 'RISPOSTA_MULTIPLA'
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : 'bg-orange-50 text-orange-700 border border-orange-200'
                    }`}
                  >
                    {q.tipologia === 'RISPOSTA_MULTIPLA'
                      ? 'SCELTA MULTIPLA'
                      : 'RISPOSTA APERTA'}
                  </span>
                </div>

                <p className="text-sm font-medium text-stone-900">
                  {q.traccia}
                </p>

                {q.tipologia === 'RISPOSTA_MULTIPLA' &&
                Array.isArray(q.opzioni) ? (
                  <div className="space-y-2 pt-1">
                    {q.opzioni.map((opzione, opIdx) => {
                      const isScelta =
                        String(rispostaStudente) === String(opIdx) ||
                        String(rispostaStudente) === opzione;
                      return (
                        <div
                          key={opIdx}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs transition ${
                            isScelta
                              ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 font-semibold'
                              : 'bg-white border-stone-200 text-stone-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-stone-100 text-stone-600 font-bold text-[10px]">
                              {String.fromCharCode(65 + opIdx)}
                            </span>
                            <span>{opzione}</span>
                          </div>
                          {isScelta && (
                            <span className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                              <span>✓</span> Scelta dallo studente
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pt-1">
                    <div className="p-3 bg-white rounded-lg border border-stone-200 text-sm text-stone-800 whitespace-pre-wrap">
                      {haRisposta ? (
                        String(rispostaStudente)
                      ) : (
                        <span className="text-stone-400 italic">
                          Nessuna risposta fornita
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
        <div>
          Consegnato il:{' '}
          <span className="font-semibold text-stone-700">
            {formatDataOra(dettaglio.consegnatoAt)}
          </span>
        </div>
        <div className="font-semibold text-stone-700 bg-stone-100 px-2.5 py-1 rounded-md">
          {quesitiCompilati} quesiti compilati su {totQuesiti}
        </div>
      </div>
    </div>
  );
}
