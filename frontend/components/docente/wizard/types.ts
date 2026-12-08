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
  codice: 'P01' | 'P04' | 'P05';
  nome: string;
  descrizione: string;
}

export interface AulaOption {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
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
