import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { GestorePrimoAccessoControl } from '../../backend/src/control/gestorePrimoAccessoControl';
import { PrimoAccessoStorage } from '../../backend/src/storage/primoAccessoStorage';
import { EpsilonEmailService } from '../../backend/src/services/epsilonEmailService';

type AccountWithPin = Awaited<
  ReturnType<PrimoAccessoStorage['findAccountByEmail']>
>;

describe('TST-GUI-01: Unit Testing - GestorePrimoAccessoControl (UC_GUI_1)', () => {
  let mockStorage: PrimoAccessoStorage;
  let mockEmailService: EpsilonEmailService;
  let control: GestorePrimoAccessoControl;

  beforeEach(() => {
    mockStorage = {
      findAccountByEmail: vi.fn(),
      upsertPin: vi.fn(),
      resetTentativi: vi.fn(),
      incrementTentativi: vi.fn(),
      activateAccountAndInvalidatePin: vi.fn(),
    } as unknown as PrimoAccessoStorage;

    mockEmailService = {
      inviaEmailPin: vi.fn(),
      inviaNotificaAttivazione: vi.fn(),
    } as unknown as EpsilonEmailService;

    control = new GestorePrimoAccessoControl(mockStorage, mockEmailService);
  });

  // --- Unità Funzionale 1: Richiesta e invio PIN temporaneo ---
  describe('Unità Funzionale 1: Richiesta e invio PIN temporaneo (richiediPin)', () => {
    it('TC_1.1.1 (AE1-CE1): compila email vuota restituisce errore e non invia PIN', async () => {
      await expect(control.richiediPin('')).rejects.toThrow(
        'Compila questo campo',
      );
      expect(mockStorage.findAccountByEmail).not.toHaveBeenCalled();
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.2 (AE1-CE2-FE1): email non conforme al formato restituisce errore', async () => {
      await expect(
        control.richiediPin('luca fiumedocenti.aristotele.edu.it'),
      ).rejects.toThrow('E-mail non riconosciuta o account già attivo');
      expect(mockStorage.findAccountByEmail).not.toHaveBeenCalled();
    });

    it('TC_1.1.3 (AE1-CE2-FE2-PE1): email valida ma non presente nel DB restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue(null);

      await expect(
        control.richiediPin('s.neri@docenti.aristotele.edu.it'),
      ).rejects.toThrow('E-mail non riconosciuta o account già attivo');
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.4 (AE1-CE2-FE2-PE2-SA1): account già attivo restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-1',
        email: 'g.esposito@docenti.aristotele.edu.it',
        passwordHash: 'hash',
        ruolo: 'DOCENTE',
        istitutoId: 'inst-1',
        statoAttivazione: true,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountWithPin);

      await expect(
        control.richiediPin('g.esposito@docenti.aristotele.edu.it'),
      ).rejects.toThrow('E-mail non riconosciuta o account già attivo');
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.8 (AE1-CE2-FE2-PE2-SA2-CR2-SB2): richiesta PIN valida genera e invia PIN', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        passwordHash: null,
        ruolo: 'DOCENTE',
        istitutoId: 'inst-1',
        statoAttivazione: false,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountWithPin);

      const result = await control.richiediPin(
        'l.fiume@docenti.aristotele.edu.it',
      );
      expect(result.success).toBe(true);
      expect(mockStorage.upsertPin).toHaveBeenCalledWith(
        'acc-2',
        expect.stringMatching(/^\d{6}$/),
        expect.any(Date),
      );
      expect(mockStorage.resetTentativi).toHaveBeenCalledWith('acc-2');
      expect(mockEmailService.inviaEmailPin).toHaveBeenCalledWith(
        'l.fiume@docenti.aristotele.edu.it',
        expect.stringMatching(/^\d{6}$/),
      );
    });
  });

  // --- Unità Funzionale 2: Verifica e gestione PIN temporaneo ---
  describe('Unità Funzionale 2: Verifica e gestione PIN temporaneo (verificaPin)', () => {
    it('TC_1.2.1 (AZ1-CI1): PIN vuoto restituisce errore', async () => {
      await expect(
        control.verificaPin('l.fiume@docenti.aristotele.edu.it', ''),
      ).rejects.toThrow('Compila questo campo');
    });

    it('TC_1.2.2 (AZ1-CI2-FP1): PIN con formato non valido (es. 12AB) restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        statoAttivazione: false,
        pinAccesso: {
          pin: '784512',
          invalidato: false,
          scadenza: new Date(Date.now() + 15 * 60 * 1000),
          tentativi: 0,
        },
      } as unknown as AccountWithPin);

      await expect(
        control.verificaPin('l.fiume@docenti.aristotele.edu.it', '12AB'),
      ).rejects.toThrow('PIN errato o scaduto');
      expect(mockStorage.incrementTentativi).toHaveBeenCalledWith('acc-2');
    });

    it('TC_1.2.4 (AZ1-CI2-FP2-VT2-NT1-CP1): PIN errato incrementa tentativi e restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        statoAttivazione: false,
        pinAccesso: {
          pin: '784512',
          invalidato: false,
          scadenza: new Date(Date.now() + 15 * 60 * 1000),
          tentativi: 0,
        },
      } as unknown as AccountWithPin);

      await expect(
        control.verificaPin('l.fiume@docenti.aristotele.edu.it', '999999'),
      ).rejects.toThrow('PIN errato o scaduto');
      expect(mockStorage.incrementTentativi).toHaveBeenCalledWith('acc-2');
    });

    it('TC_1.2.8 (AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB2): PIN corretto e valido convalida con successo', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        statoAttivazione: false,
        pinAccesso: {
          pin: '784512',
          invalidato: false,
          scadenza: new Date(Date.now() + 15 * 60 * 1000),
          tentativi: 0,
        },
      } as unknown as AccountWithPin);

      const result = await control.verificaPin(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
      );
      expect(result.success).toBe(true);
    });
  });

  // --- Unità Funzionale 3: Impostazione password ---
  describe('Unità Funzionale 3: Impostazione password (impostaPassword)', () => {
    it('TC_1.3.1 (CN1-CC2-CR2-SB2): nuova password vuota restituisce errore', async () => {
      await expect(
        control.impostaPassword(
          'l.fiume@docenti.aristotele.edu.it',
          '784512',
          '',
          'Fiume2026!Ab',
        ),
      ).rejects.toThrow('Compila questo campo');
    });

    it('TC_1.3.2 (CN2-LP1): password di lunghezza inferiore a 8 caratteri restituisce errore', async () => {
      await expect(
        control.impostaPassword(
          'l.fiume@docenti.aristotele.edu.it',
          '784512',
          'Filo26!',
          'Filo26!',
        ),
      ).rejects.toThrow('Lunghezza password non valida');
    });

    it('TC_1.3.4 (CN2-LP3-PS1): password contenente spazi restituisce errore', async () => {
      await expect(
        control.impostaPassword(
          'l.fiume@docenti.aristotele.edu.it',
          '784512',
          'Fiume 2026!',
          'Fiume 2026!',
        ),
      ).rejects.toThrow('La password non deve contenere spazi');
    });

    it('TC_1.3.5 (CN2-LP3-PS2-LM1): password priva di lettera maiuscola restituisce errore', async () => {
      await expect(
        control.impostaPassword(
          'l.fiume@docenti.aristotele.edu.it',
          '784512',
          'fiume2026!',
          'fiume2026!',
        ),
      ).rejects.toThrow('La password non rispetta i requisiti di complessità');
    });

    it('TC_1.3.10 (CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP1): password non coincidenti restituisce errore', async () => {
      await expect(
        control.impostaPassword(
          'l.fiume@docenti.aristotele.edu.it',
          '784512',
          'Fiume2026!Ab',
          'Fiume2026!ab',
        ),
      ).rejects.toThrow('Le password non coincidono');
    });

    it('TC_1.3.14 (CN2-LP3-...): impostazione password valida attiva account con successo', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        statoAttivazione: false,
        pinAccesso: {
          pin: '784512',
          invalidato: false,
          scadenza: new Date(Date.now() + 15 * 60 * 1000),
          tentativi: 0,
        },
      } as unknown as AccountWithPin);

      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'Fiume2026!Ab',
        'Fiume2026!Ab',
      );
      expect(result.success).toBe(true);
      expect(mockStorage.activateAccountAndInvalidatePin).toHaveBeenCalledWith(
        'acc-2',
        expect.any(String),
      );
      expect(mockEmailService.inviaNotificaAttivazione).toHaveBeenCalledWith(
        'l.fiume@docenti.aristotele.edu.it',
      );
    });
  });
});
