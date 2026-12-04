import { DettaglioElaboratoAttivitaPolicy } from '../model';

export interface EsitoStrategia {
  conformeLocalmente: boolean;
  richiedeAnalisiLLM: boolean;
  descrittoreVincoli?: string;
  messaggioFeedback?: string;
}

export interface StrategiaPolicy {
  valutaConformita(
    testoPrompt: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): EsitoStrategia;
}

export class ValidazionePedagogicaStrategy implements StrategiaPolicy {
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
  private verificaAssegnazioneRuolo(testo: string): boolean {
    const ruoliMaieutici = [
      'ai-tutor',
      'ai-coach',
      'ai-mentor',
      'ai-simulator',
      'ai-teammate',
      'tutor',
      'coach',
      'mentor',
      'maieutico',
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
  private verificaApproccioMetodologico(
    testo: string,
    attivita: DettaglioElaboratoAttivitaPolicy,
  ): boolean {
    const paroleEsecutive = [
      'risolvi',
      'dammi il codice',
      'fai tu',
      'scrivi tu',
      'soluzione pronta',
    ];
    const testoLower = testo.toLowerCase();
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
