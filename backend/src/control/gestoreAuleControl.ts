import {
  aulaVirtualeStorage,
  CreaAulaInputDTO,
} from '../storage/aulaVirtualeStorage';
import { emailService } from '../storage/emailService';
import { VINCOLI_DOMINIO } from '../model';

export interface RisultatoCreazioneAulaDTO {
  aulaId: string;
  classe: number;
  sezione: string;
  utentiCreati: number;
  notificheInviate: number;
}

export class GestoreAuleControl {
  constructor(
    private storage = aulaVirtualeStorage,
    private mailer = emailService,
  ) {}

  async creaAula(data: {
    istitutoId: string;
    classe: number | string;
    sezione: string;
    studenti: Array<{ email: string; nome?: string; cognome?: string }>;
    docenti: Array<{ email: string; nome?: string; cognome?: string }>;
  }): Promise<RisultatoCreazioneAulaDTO> {
    // 1. Validazione Classe
    if (
      data.classe === undefined ||
      data.classe === null ||
      String(data.classe).trim() === ''
    ) {
      throw new Error('Il campo classe è obbligatorio.');
    }
    const classeNum = Number(data.classe);
    if (!Number.isInteger(classeNum)) {
      throw new Error('Il campo classe deve essere un numero intero.');
    }
    if (classeNum < 1 || classeNum > 5) {
      throw new Error('Il valore della classe deve essere compreso tra 1 e 5.');
    }

    // 2. Validazione Sezione
    if (!data.sezione || !data.sezione.trim()) {
      throw new Error('Il campo sezione è obbligatorio.');
    }
    const cleanSezione = data.sezione.trim().toUpperCase();
    if (!/^[A-Z]$/.test(cleanSezione)) {
      throw new Error(
        'La sezione deve essere un singolo carattere alfabetico (A-Z).',
      );
    }

    // 3. Validazione Studenti
    if (
      !data.studenti ||
      !Array.isArray(data.studenti) ||
      data.studenti.length === 0
    ) {
      throw new Error('È necessario inserire almeno uno studente.');
    }

    // 4. Validazione Docenti
    if (
      !data.docenti ||
      !Array.isArray(data.docenti) ||
      data.docenti.length === 0
    ) {
      throw new Error('È necessario inserire almeno un docente.');
    }

    // Controllo formati email e duplicati nella richiesta
    const emailsInRequest = new Set<string>();

    const studentiProcessati = data.studenti.map((s) => {
      const email = (s.email || '').trim().toLowerCase();
      if (
        !email ||
        !VINCOLI_DOMINIO.EMAIL_ISTITUZIONALE_REGEX.test(email) ||
        email.includes(' ')
      ) {
        throw new Error(`Formato e-mail studente non valido: ${s.email}`);
      }
      if (emailsInRequest.has(email)) {
        throw new Error(`E-mail duplicata nella richiesta: ${email}`);
      }
      emailsInRequest.add(email);
      return {
        email,
        nome: (s.nome || '').trim(),
        cognome: (s.cognome || '').trim(),
      };
    });

    const docentiProcessati = data.docenti.map((d) => {
      const email = (d.email || '').trim().toLowerCase();
      if (
        !email ||
        !VINCOLI_DOMINIO.EMAIL_ISTITUZIONALE_REGEX.test(email) ||
        email.includes(' ')
      ) {
        throw new Error(`Formato e-mail docente non valido: ${d.email}`);
      }
      if (emailsInRequest.has(email)) {
        throw new Error(
          `L'e-mail ${email} è presente sia tra i docenti sia tra gli studenti.`,
        );
      }
      emailsInRequest.add(email);
      return {
        email,
        nome: (d.nome || '').trim(),
        cognome: (d.cognome || '').trim(),
      };
    });

    const payload: CreaAulaInputDTO = {
      istitutoId: data.istitutoId,
      classe: classeNum,
      sezione: cleanSezione,
      studenti: studentiProcessati,
      docenti: docentiProcessati,
    };

    // Esecuzione transazione atomica DB
    const resTransaction =
      await this.storage.creaAulaVirtualeTransazionale(payload);

    // Invio e-mail post-commit (fuori dalla transazione DB)
    let notificheInviate = 0;
    for (const item of resTransaction.notificheDaInviare) {
      try {
        await this.mailer.inviaEmailPin(item.email, item.pin);
        notificheInviate++;
      } catch (err) {
        console.error(
          `[GESTORE AULE] Errore invio e-mail PIN a ${item.email}:`,
          err,
        );
      }
    }

    const totaleUtenti = studentiProcessati.length + docentiProcessati.length;

    return {
      aulaId: resTransaction.aulaId,
      classe: resTransaction.classe,
      sezione: resTransaction.sezione,
      utentiCreati: totaleUtenti,
      notificheInviate,
    };
  }
}

export const gestoreAuleControl = new GestoreAuleControl();
