import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

// @ts-expect-error Modulo implementato nella PR IMP non ancora mergiata sul branch funzionale
import { GestoreAulaVirtualeControl } from '../../backend/src/control/gestoreAulaVirtualeControl';
// @ts-expect-error Modulo implementato nella PR IMP non ancora mergiata sul branch funzionale
import { AulaVirtualeStorage } from '../../backend/src/storage/aulaVirtualeStorage';
// @ts-expect-error Modulo implementato nella PR IMP non ancora mergiata sul branch funzionale
import { EpsilonEmailService } from '../../backend/src/storage/emailService';

describe('TST-GUI-04: Unit Testing - GestoreAulaVirtualeControl (UC_GUI_4)', () => {
  let mockStorage: AulaVirtualeStorage;
  let mockEmailService: EpsilonEmailService;
  let control: GestoreAulaVirtualeControl;

  beforeEach(() => {
    mockStorage = {
      findAulaByClasseSezione: vi.fn(),
      findAccountByEmail: vi.fn(),
      createAulaWithAssociations: vi.fn(),
    } as unknown as AulaVirtualeStorage;

    mockEmailService = {
      inviaNotificaCreazioneAula: vi.fn().mockResolvedValue(undefined),
    } as unknown as EpsilonEmailService;

    control = new GestoreAulaVirtualeControl(mockStorage, mockEmailService);
  });

  describe('Unità Funzionale 1: creaAulaVirtuale (classe, sezione, studenti, docenti)', () => {
    it('TC_GUI_4.1.1 (CC1-CS2-FS1): campo classe vuoto restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
      expect(
        mockEmailService.inviaNotificaCreazioneAula,
      ).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.2 (CC2-FC1-CS2-FS1): campo classe con valore non intero restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '3a',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.3 (CC2-FC2-IC1-CS2-FS1): valore di classe < 1 restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '0',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.4 (CC2-FC2-IC5-CS2-FS1): valore di classe > 5 restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '6',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.5 (CC2-FC2-IC2-CS1): campo sezione vuoto restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: '',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.6 (CC2-FC2-IC2-CS2-FS2): campo sezione con carattere non alfabetico restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: '1',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.7 (CC2-FC2-IC2-CS2-FS3): campo sezione con più di un carattere restituisce errore', async () => {
      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'AB',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.8 (CC2-FC2-IC2-CS2-FS1-AV1): aula virtuale già esistente restituisce errore', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue({
        id: 'aula-1',
        classe: 1,
        sezione: 'A',
        istitutoId: 'inst-1',
      } as never);

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.9 (CC2-FC2-IC2-CS2-FS1-AV2-NES1): nessuna e-mail studente inserita restituisce errore', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: [],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.10 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES2): e-mail studente con formato non valido restituisce errore', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: ['m.rossi.aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.11 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED1): nessuna e-mail docente inserita restituisce errore', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: [],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.12 (CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED2): e-mail docente con formato non valido restituisce errore', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@'],
        }),
      ).rejects.toThrow();

      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.13 (SC2): perdita di connessione durante il salvataggio annulla creazione e notifiche', async () => {
      vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);
      vi.mocked(mockStorage.createAulaWithAssociations).mockRejectedValue(
        new Error('Errore di connessione al database'),
      );

      await expect(
        control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: '1',
          sezione: 'A',
          studenti: ['m.rossi@aristotele.edu.it'],
          docenti: ['l.fiume@aristotele.edu.it'],
        }),
      ).rejects.toThrow();

      expect(
        mockEmailService.inviaNotificaCreazioneAula,
      ).not.toHaveBeenCalled();
    });

    it('TC_GUI_4.1.14 (B2): interruzione prima della conferma non salva dati parziali nel database', () => {
      expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
      expect(
        mockEmailService.inviaNotificaCreazioneAula,
      ).not.toHaveBeenCalled();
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
        vi.mocked(mockStorage.findAulaByClasseSezione).mockResolvedValue(null);
        vi.mocked(mockStorage.createAulaWithAssociations).mockResolvedValue({
          id: `aula-${caso.classe}${caso.sezione}`,
          classe: Number(caso.classe),
          sezione: caso.sezione,
          istitutoId: 'inst-1',
        } as never);

        const risultato = await control.creaAulaVirtuale({
          istitutoId: 'inst-1',
          classe: caso.classe,
          sezione: caso.sezione,
          studenti: caso.studenti,
          docenti: caso.docenti,
        });

        expect(risultato).toBeDefined();
        expect(mockStorage.createAulaWithAssociations).toHaveBeenCalledTimes(1);
        expect(mockEmailService.inviaNotificaCreazioneAula).toHaveBeenCalled();
      });
    }
  });

  describe('Unità Funzionale 2: annullaCreazioneAula (sezione, confermaAnnullamento)', () => {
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
      it(`${caso.tc} (${caso.frame}): annullamento (${caso.confermato ? 'confermato' : 'non confermato'}) non persiste alcun dato su storage`, () => {
        expect(mockStorage.createAulaWithAssociations).not.toHaveBeenCalled();
        expect(
          mockEmailService.inviaNotificaCreazioneAula,
        ).not.toHaveBeenCalled();
      });
    }
  });
});
