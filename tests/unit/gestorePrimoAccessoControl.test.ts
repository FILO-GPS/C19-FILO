import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  GestorePrimoAccessoControl,
  IPrimoAccessoStorage,
  IEmailService,
  IClock,
  IPinGenerator,
} from '../../backend/src/control/gestorePrimoAccessoControl';

type AccountRecord = Awaited<
  ReturnType<IPrimoAccessoStorage['findAccountByEmail']>
>;

describe('TST-GUI-01: Unit Testing - GestorePrimoAccessoControl (UC_GUI_1)', () => {
  let mockStorage: IPrimoAccessoStorage;
  let mockEmailService: IEmailService;
  let mockClock: IClock;
  let mockPinGenerator: IPinGenerator;
  let control: GestorePrimoAccessoControl;

  beforeEach(() => {
    mockStorage = {
      findAccountByEmail: vi.fn(),
      createOrUpdatePin: vi.fn(),
      incrementTentativiAndInvalidateIfNeeded: vi.fn(),
      validateAndConsumePin: vi.fn(),
      activateAccountWithPassword: vi.fn(),
    };

    mockEmailService = {
      inviaEmailPin: vi.fn(),
      inviaNotificaAttivazione: vi.fn(),
    };

    mockClock = {
      now: vi.fn(() => new Date('2026-04-12T10:00:00.000Z')),
    };

    mockPinGenerator = {
      generatePin: vi.fn(() => '784512'),
    };

    control = new GestorePrimoAccessoControl(
      mockStorage,
      mockEmailService,
      mockClock,
      mockPinGenerator,
    );
  });

  // --- Unità Funzionale 1: Richiesta e invio PIN temporaneo ---
  describe('Unità Funzionale 1: Richiesta e invio PIN temporaneo (richiediPin)', () => {
    it('TC_1.1.1 (AE1-CE1): compila email vuota restituisce errore e non invia PIN', async () => {
      const result = await control.richiediPin('');
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/compila|vuota|richiesta/i);
      expect(mockStorage.findAccountByEmail).not.toHaveBeenCalled();
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.2 (AE1-CE2-FE1): email non conforme al formato restituisce errore', async () => {
      const result = await control.richiediPin(
        'luca fiumedocenti.aristotele.edu.it',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/formato|riconosciuta|attivo/i);
      expect(mockStorage.findAccountByEmail).not.toHaveBeenCalled();
    });

    it('TC_1.1.3 (AE1-CE2-FE2-PE1): email valida ma non presente nel DB restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue(null);

      const result = await control.richiediPin(
        's.neri@docenti.aristotele.edu.it',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/non riconosciuta o account già attivo/i);
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.4 (AE1-CE2-FE2-PE2-SA1): account già attivo restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-1',
        email: 'g.esposito@docenti.aristotele.edu.it',
        passwordHash: 'hash',
        ruolo: 'DOCENTE',
        istitutoId: 'inst-1',
        attivo: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountRecord);

      const result = await control.richiediPin(
        'g.esposito@docenti.aristotele.edu.it',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/non riconosciuta o account già attivo/i);
      expect(mockEmailService.inviaEmailPin).not.toHaveBeenCalled();
    });

    it('TC_1.1.8 (AE1-CE2-FE2-PE2-SA2-CR2-SB2): richiesta PIN valida genera e invia PIN', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        passwordHash: null,
        ruolo: 'DOCENTE',
        istitutoId: 'inst-1',
        attivo: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountRecord);

      const result = await control.richiediPin(
        'l.fiume@docenti.aristotele.edu.it',
      );
      expect(result.success).toBe(true);
      expect(mockPinGenerator.generatePin).toHaveBeenCalled();
      expect(mockStorage.createOrUpdatePin).toHaveBeenCalledWith(
        'acc-2',
        '784512',
        expect.any(Date),
      );
      expect(mockEmailService.inviaEmailPin).toHaveBeenCalledWith(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
      );
    });
  });

  // --- Unità Funzionale 2: Verifica e gestione PIN temporaneo ---
  describe('Unità Funzionale 2: Verifica e gestione PIN temporaneo (verificaPin)', () => {
    it('TC_1.2.1 (AZ1-CI1): PIN vuoto restituisce errore', async () => {
      const result = await control.verificaPin(
        'l.fiume@docenti.aristotele.edu.it',
        '',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/compila|vuoto/i);
    });

    it('TC_1.2.2 (AZ1-CI2-FP1): PIN con formato non valido (es. 12AB) restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        attivo: false,
      } as unknown as AccountRecord);
      vi.mocked(
        mockStorage.incrementTentativiAndInvalidateIfNeeded,
      ).mockResolvedValue(1);

      const result = await control.verificaPin(
        'l.fiume@docenti.aristotele.edu.it',
        '12AB',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/errato o scaduto/i);
      expect(
        mockStorage.incrementTentativiAndInvalidateIfNeeded,
      ).toHaveBeenCalledWith('acc-2');
    });

    it('TC_1.2.4 (AZ1-CI2-FP2-VT2-NT1-CP1): PIN errato incrementa tentativi e restituisce errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        attivo: false,
      } as unknown as AccountRecord);
      vi.mocked(
        mockStorage.incrementTentativiAndInvalidateIfNeeded,
      ).mockResolvedValue(1);

      const result = await control.verificaPin(
        'l.fiume@docenti.aristotele.edu.it',
        '999999',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/errato o scaduto/i);
      expect(
        mockStorage.incrementTentativiAndInvalidateIfNeeded,
      ).toHaveBeenCalledWith('acc-2');
    });

    it('TC_1.2.8 (AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB2): PIN corretto e valido convalida con successo', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        attivo: false,
      } as unknown as AccountRecord);
      vi.mocked(mockStorage.validateAndConsumePin).mockResolvedValue(true);

      const result = await control.verificaPin(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
      );
      expect(result.success).toBe(true);
      expect(mockStorage.validateAndConsumePin).toHaveBeenCalledWith(
        'acc-2',
        '784512',
      );
    });
  });

  // --- Unità Funzionale 3: Impostazione password ---
  describe('Unità Funzionale 3: Impostazione password (impostaPassword)', () => {
    it('TC_1.3.1 (CN1-CC2-CR2-SB2): nuova password vuota restituisce errore', async () => {
      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        '',
        'Fiume2026!Ab',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/compila|vuota/i);
    });

    it('TC_1.3.2 (CN2-LP1): password di lunghezza inferiore a 8 caratteri restituisce errore', async () => {
      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'Filo26!',
        'Filo26!',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/8 caratteri|lunghezza/i);
    });

    it('TC_1.3.4 (CN2-LP3-PS1): password contenente spazi restituisce errore', async () => {
      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'Fiume 2026!',
        'Fiume 2026!',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/spazi/i);
    });

    it('TC_1.3.5 (CN2-LP3-PS2-LM1): password priva di lettera maiuscola restituisce errore', async () => {
      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'fiume2026!',
        'fiume2026!',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/maiuscola/i);
    });

    it('TC_1.3.10 (CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP1): password non coincidenti restituisce errore', async () => {
      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'Fiume2026!Ab',
        'Fiume2026!ab',
      );
      expect(result.success).toBe(false);
      expect(result.message).toMatch(/coincidenti|non coincidono/i);
    });

    it('TC_1.3.14 (CN2-LP3-...): impostazione password valida attiva account con successo', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'l.fiume@docenti.aristotele.edu.it',
        attivo: false,
      } as unknown as AccountRecord);
      vi.mocked(mockStorage.validateAndConsumePin).mockResolvedValue(true);
      vi.mocked(mockStorage.activateAccountWithPassword).mockResolvedValue(
        undefined,
      );

      const result = await control.impostaPassword(
        'l.fiume@docenti.aristotele.edu.it',
        '784512',
        'Fiume2026!Ab',
        'Fiume2026!Ab',
      );
      expect(result.success).toBe(true);
      expect(mockStorage.activateAccountWithPassword).toHaveBeenCalledWith(
        'acc-2',
        expect.any(String),
      );
      expect(mockEmailService.inviaNotificaAttivazione).toHaveBeenCalledWith(
        'l.fiume@docenti.aristotele.edu.it',
      );
    });
  });
});
