import { DettaglioElaboratoAttivitaPolicy } from '../model';

export interface EsitoStrategia {
  conformeLocalmente: boolean;
  richiedeAnalisiLLM: boolean;
  descrittoreVincoli?: string;
  messaggioFeedback?: string;
}

export interface StrategiaPolicy {
  readonly codicePolicy: string;
  valutaConformita(
    testoPrompt: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): EsitoStrategia;
}

export function selezionaStrategiePerAttivita(
  attivita: DettaglioElaboratoAttivitaPolicy,
): StrategiaPolicy[] {
  const tutteLeStrategie: StrategiaPolicy[] = [
    new ValidazionePedagogicaStrategy(),
    new RuoliVincolatiStrategy(),
    new RiosservazioneProblemaStrategy(),
  ];

  if (!attivita.policyList || attivita.policyList.length === 0) {
    return [];
  }

  const policySelezionate = tutteLeStrategie.filter((strategia) => {
    return attivita.policyList.some((p) => {
      const codice = strategia.codicePolicy.toLowerCase();
      const pId = (p.id || '').toLowerCase();
      const pNome = (p.nome || '').toLowerCase();
      const pCriteri = (p.criteri || '').toLowerCase();
      return (
        codice.includes(pId) ||
        pId.includes(codice) ||
        codice.includes(pNome) ||
        pNome.includes(codice) ||
        codice.includes(pCriteri) ||
        pCriteri.includes(codice)
      );
    });
  });

  return policySelezionate;
}

export class ValidazionePedagogicaStrategy implements StrategiaPolicy {
  readonly codicePolicy = 'P01_UNESCO_VALIDAZIONE_BOZZA';

  private verificaPresenzaBozza(testo: string): boolean {
    const indicatoriBozza = [
      'ho provato',
      'il mio tentativo',
      'tentativo',
      'bozza',
      'ho fatto',
      'penso che',
      'mio esercizio',
      'mia soluzione',
    ];
    const testoLower = testo.toLowerCase();
    return indicatoriBozza.some((ind) => testoLower.includes(ind));
  }

  valutaConformita(
    testoPrompt: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): EsitoStrategia {
    const conforme = this.verificaPresenzaBozza(testoPrompt);
    void attivita;
    if (conforme) {
      return {
        conformeLocalmente: true,
        richiedeAnalisiLLM: false,
        messaggioFeedback: 'Tentativo iniziale rilevato.',
      };
    }
    return {
      conformeLocalmente: false,
      richiedeAnalisiLLM: true,
      descrittoreVincoli: 'P01_UNESCO_VALIDAZIONE_BOZZA',
      messaggioFeedback:
        'Policy P01 (Validazione Pedagogica): inserisci un tuo tentativo iniziale o bozza prima di chiedere supporto diretto.',
    };
  }
}

export class RuoliVincolatiStrategy implements StrategiaPolicy {
  readonly codicePolicy = 'P04_MOLLICK_RUOLI_VINCOLATI';

  private verificaAssegnazioneRuolo(testo: string): boolean {
    const ruoliMaieutici = [
      'tutor',
      'coach',
      'mentor',
      'simulator',
      'teammate',
      'studente',
      'tool',
    ];
    const testoLower = testo.toLowerCase();
    return ruoliMaieutici.some((ruolo) => testoLower.includes(ruolo));
  }

  valutaConformita(
    testoPrompt: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): EsitoStrategia {
    const conforme = this.verificaAssegnazioneRuolo(testoPrompt);
    void attivita;
    if (conforme) {
      return {
        conformeLocalmente: true,
        richiedeAnalisiLLM: false,
        messaggioFeedback: 'Ruolo maieutico assegnato correttamente.',
      };
    }
    return {
      conformeLocalmente: false,
      richiedeAnalisiLLM: true,
      descrittoreVincoli: 'P04_MOLLICK_RUOLI_VINCOLATI',
      messaggioFeedback:
        'Policy P04 (Ruoli Vincolati): assegna un ruolo maieutico guidato (es. AI-Tutor, AI-Coach) per mantenere un approccio attivo.',
    };
  }
}

export class RiosservazioneProblemaStrategy implements StrategiaPolicy {
  readonly codicePolicy = 'P05_STANFORD_RIOSSERVAZIONE';

  private normalizzaTestoNegazioni(testo: string): string {
    let t = testo;
    // Rimuove costrutti negati espliciti per evitare falsi positivi di delega
    const regexNegati1 =
      /\bnon\s+(?:mi\s+|ci\s+)?(?:scriv\w*|fornir\w*|dar\w*|far\w*|svolg\w*|risolv\w*|gener\w*|elenc\w*)\b/gi;
    const regexNegati2 =
      /\bsenza\s+(?:scriv\w*|fornir\w*|dar\w*|svolg\w*|risolv\w*|elenc\w*)\b/gi;
    t = t.replace(regexNegati1, '[NEGAZIONE_DELEGA]');
    t = t.replace(regexNegati2, '[NEGAZIONE_DELEGA]');
    return t;
  }

  private verificaApproccioMetodologico(
    testo: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): boolean {
    const testoNormalizzato = this.normalizzaTestoNegazioni(testo);
    const paroleEsecutive = [
      'risolvi',
      'dammi la risposta',
      'dammi il risultato',
      'fai tu',
      'scrivi tu',
      'dammi la soluzione',
    ];
    const testoLower = testoNormalizzato.toLowerCase();
    const richiedeSoluzionePura = paroleEsecutive.some((p) =>
      testoLower.includes(p),
    );

    if (richiedeSoluzionePura && attivita.titoloAttivita) {
      return false;
    }
    return true;
  }

  valutaConformita(
    testoPrompt: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): EsitoStrategia {
    const conforme = this.verificaApproccioMetodologico(testoPrompt, attivita);
    if (conforme) {
      return {
        conformeLocalmente: true,
        richiedeAnalisiLLM: false,
        messaggioFeedback: 'Approccio metodologico conforme.',
      };
    }
    return {
      conformeLocalmente: false,
      richiedeAnalisiLLM: true,
      descrittoreVincoli: 'P05_STANFORD_RIOSSERVAZIONE',
      messaggioFeedback:
        'Policy P05 (Riosservazione del Problema): scomponi il problema metodologicamente anziché richiedere la soluzione diretta.',
    };
  }
}
