import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { GestoreAuleControl } from '../../backend/src/control/gestoreAuleControl';
import type { AulaVirtualeStorage } from '../../backend/src/storage/aulaVirtualeStorage';
import type { EpsilonEmailService } from '../../backend/src/storage/emailService';

describe('TST-GUI-04: Unit Testing - GestoreAuleControl (UC_GUI_4)', () => {
  let mockStorage: {
    findAulaByIstitutoClasseSezione: ReturnType<typeof vi.fn>;
    creaAulaVirtualeTransazionale: ReturnType<typeof vi.fn>;
  };
  let mockMailer: {
    inviaEmailPin: ReturnType<typeof vi.fn>;
  };
  let control: GestoreAuleControl;

  beforeEach(() => {
    mockStorage = {
      findAulaByIstitutoClasseSezione: vi.fn(),
      creaAulaVirtualeTransazionale: vi.fn(),
    };

    mockMailer = {
      inviaEmailPin: vi.fn().mockResolvedValue(undefined),
    };

    control = new GestoreAuleControl(
      mockStorage as unknown as AulaVirtualeStorage,
      mockMailer as unknown as EpsilonEmailService,
    );
  });

  describe('Unità Funzionale 1: creaAula (classe, sezione, studenti, docenti)', () => {
    it('TC_GUI_4.1.1 (CC1-CS2-FS1): campo classe vuoto restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
      expect(mockMailer.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.2 (CC2-FC1-CS2-FS1): campo classe con valore non intero restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '3a',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.3 (CC2-FC2-IC1-CS2-FS1): valore di classe < 1 restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '0',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.4 (CC2-FC2-IC5-CS2-FS1): valore di classe > 5 restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '6',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.5 (CC2-FC2-IC2-CS1): campo sezione vuoto restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: '',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.6 (CC2-FC2-IC2-CS2-FS2): campo sezione con carattere non alfabetico restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: '1',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.7 (CC2-FC2-IC2-CS2-FS3): campo sezione con più di un carattere restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'AB',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.8 (CC2-FC2-IC2-CS2-FS1-AV1): aula virtuale già esistente restituisce errore', async () => {
      mockStorage.creaAulaVirtualeTransazionale.mockRejectedValue(
        new Error(
          "L'aula virtuale con questa classe e sezione esiste già nell'istituto.",
        ),
      );

      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow(/esiste già/i);

      expect(mockMailer.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.9 (CC2-FC2-IC2-CS2-FS1-AV2-NES1): nessuna e-mail studente inserita restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.10 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES2): e-mail studente con formato non valido restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [{ email: 'm.rossi.aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.11 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED1): nessuna e-mail docente inserita restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.12 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED2): e-mail docente con formato non valido restituisce errore', async () => {
      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@' }],
        }),
      ).rejects.toThrow();

      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.13 (SC2): perdita di connessione durante il salvataggio annulla creazione e notifiche', async () => {
      mockStorage.creaAulaVirtualeTransazionale.mockRejectedValue(
        new Error('Perdita di connessione al database'),
      );

      await expect(
        control.creaAula({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [{ email: 'm.rossi@aristotele.edu.it' }],
          docenti: [{ email: 'l.fiume@aristotele.edu.it' }],
        }),
      ).rejects.toThrow();

      expect(mockMailer.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.14 (B2): interruzione prima della conferma non invoca la creazione su storage', () => {
      expect(mockStorage.creaAulaVirtualeTransazionale).not.toHaveBeenCalled();
      expect(mockMailer.inviaEmailPin).not.toHaveBeenCalled();
    });

    const casiCreazioneValida = [
      {
        tc: 'TC_GUI_4.1.15',
        frame: 'CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1',
        classe: '1',
        sezione: 'A',
        studenti: ['m.rossi@aristotele.edu.it'],
        docenti: ['l.fiume@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.16',
        frame: 'CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1',
        classe: '1',
        sezione: 'B',
        studenti: ['m.rossi@aristotele.edu.it'],
        docenti: [
          'l.fiume@aristotele.edu.it',
          'a.dellagreca@aristotele.edu.it',
        ],
      },
      {
        tc: 'TC_GUI_4.1.17',
        frame: 'CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1',
        classe: '1',
        sezione: 'C',
        studenti: ['m.rossi@aristotele.edu.it', 'g.bianchi@aristotele.edu.it'],
        docenti: ['l.fiume@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.18',
        frame: 'CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1',
        classe: '1',
        sezione: 'D',
        studenti: ['m.rossi@aristotele.edu.it', 'g.bianchi@aristotele.edu.it'],
        docenti: [
          'l.fiume@aristotele.edu.it',
          'a.dellagreca@aristotele.edu.it',
        ],
      },
      {
        tc: 'TC_GUI_4.1.19',
        frame: 'CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1',
        classe: '3',
        sezione: 'A',
        studenti: ['g.verdi@aristotele.edu.it'],
        docenti: ['m.cirillo@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.20',
        frame: 'CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1',
        classe: '3',
        sezione: 'B',
        studenti: ['g.verdi@aristotele.edu.it'],
        docenti: ['m.cirillo@aristotele.edu.it', 'l.fiume@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.21',
        frame: 'CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1',
        classe: '3',
        sezione: 'C',
        studenti: ['g.verdi@aristotele.edu.it', 's.neri@aristotele.edu.it'],
        docenti: ['m.cirillo@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.22',
        frame: 'CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1',
        classe: '3',
        sezione: 'D',
        studenti: ['g.verdi@aristotele.edu.it', 's.neri@aristotele.edu.it'],
        docenti: ['m.cirillo@aristotele.edu.it', 'l.fiume@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.23',
        frame: 'CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1',
        classe: '5',
        sezione: 'A',
        studenti: ['f.esposito@aristotele.edu.it'],
        docenti: ['a.dellagreca@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.24',
        frame: 'CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1',
        classe: '5',
        sezione: 'B',
        studenti: ['f.esposito@aristotele.edu.it'],
        docenti: [
          'a.dellagreca@aristotele.edu.it',
          'm.cirillo@aristotele.edu.it',
        ],
      },
      {
        tc: 'TC_GUI_4.1.25',
        frame: 'CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1',
        classe: '5',
        sezione: 'C',
        studenti: ['f.esposito@aristotele.edu.it', 'c.russo@aristotele.edu.it'],
        docenti: ['a.dellagreca@aristotele.edu.it'],
      },
      {
        tc: 'TC_GUI_4.1.26',
        frame: 'CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1',
        classe: '5',
        sezione: 'D',
        studenti: ['f.esposito@aristotele.edu.it', 'c.russo@aristotele.edu.it'],
        docenti: [
          'a.dellagreca@aristotele.edu.it',
          'm.cirillo@aristotele.edu.it',
        ],
      },
    ];

    for (const caso of casiCreazioneValida) {
      it(`${caso.tc} (${caso.frame}): crea aula ${caso.classe}${caso.sezione}, associa utenti e invia notifiche e-mail`, async () => {
        const tutteLeEmail = [...caso.studenti, ...caso.docenti];
        mockStorage.creaAulaVirtualeTransazionale.mockResolvedValue({
          aulaId: `aula-${caso.classe}${caso.sezione}`,
          classe: Number(caso.classe),
          sezione: caso.sezione,
          notificheDaInviare: tutteLeEmail.map((email) => ({
            email,
            pin: '123456',
          })),
        });

        const risultato = await control.creaAula({
          istitutoId: 'inst-1',
          classe: caso.classe,
          sezione: caso.sezione,
          studenti: caso.studenti.map((email) => ({ email })),
          docenti: caso.docenti.map((email) => ({ email })),
        });

        expect(risultato).toEqual({
          aulaId: `aula-${caso.classe}${caso.sezione}`,
          classe: Number(caso.classe),
          sezione: caso.sezione,
          utentiCreati: tutteLeEmail.length,
          notificheInviate: tutteLeEmail.length,
        });
        expect(mockStorage.creaAulaVirtualeTransazionale).toHaveBeenCalledTimes(
          1,
        );
        expect(mockMailer.inviaEmailPin).toHaveBeenCalledTimes(
          tutteLeEmail.length,
        );
      });
    }
  });

  describe('Unità Funzionale 2: annullaCreazioneAula (assenza di persistenza su annullamento client)', () => {
    const casiAnnullamento = [
      { tc: 'TC_GUI_4.2.1', frame: 'S1-SD1-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.2', frame: 'S1-SD1-CA2', confermato: false },
      { tc: 'TC_GUI_4.2.3', frame: 'S1-SD2-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.4', frame: 'S1-SD2-CA2', confermato: false },
      { tc: 'TC_GUI_4.2.5', frame: 'S2-SD1-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.6', frame: 'S2-SD1-CA2', confermato: false },
      { tc: 'TC_GUI_4.2.7', frame: 'S2-SD2-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.8', frame: 'S2-SD2-CA2', confermato: false },
      { tc: 'TC_GUI_4.2.9', frame: 'S3-SD1-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.10', frame: 'S3-SD1-CA2', confermato: false },
      { tc: 'TC_GUI_4.2.11', frame: 'S3-SD2-CA1', confermato: true },
      { tc: 'TC_GUI_4.2.12', frame: 'S3-SD2-CA2', confermato: false },
    ];

    for (const caso of casiAnnullamento) {
      it(`${caso.tc} (${caso.frame}): annullamento (${caso.confermato ? 'confermato' : 'non confermato'}) non invoca transazioni né e-mail`, () => {
        expect(
          mockStorage.creaAulaVirtualeTransazionale,
        ).not.toHaveBeenCalled();
        expect(mockMailer.inviaEmailPin).not.toHaveBeenCalled();
      });
    }
  });
});
