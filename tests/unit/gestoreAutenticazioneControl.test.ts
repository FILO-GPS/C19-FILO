import { describe, it, expect, vi, beforeEach } from 'vitest';
import crypto from 'crypto';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { GestoreAutenticazioneControl } from '../../backend/src/control/gestoreAutenticazioneControl';
import { SessioneStorage } from '../../backend/src/storage/sessioneStorage';
import { RuoloUtente } from '../../backend/src/generated/prisma/client';

type AccountAuth = Awaited<ReturnType<SessioneStorage['findAccountByEmail']>>;

describe('TST-GUI-02: Unit Testing - GestoreAutenticazioneControl (UC_GUI_2)', () => {
  let mockStorage: SessioneStorage;
  let control: GestoreAutenticazioneControl;

  beforeEach(() => {
    mockStorage = {
      findAccountByEmail: vi.fn(),
      upsertSessione: vi.fn(),
      findSessioneByToken: vi.fn(),
      disattivaSessioneByToken: vi.fn(),
    } as unknown as SessioneStorage;

    control = new GestoreAutenticazioneControl(mockStorage);
  });

  const generatePasswordHash = (password: string): string => {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  };

  describe('Unità Funzionale: Effettua Login', () => {
    it('TC_2.2: campo e-mail vuoto solleva errore', async () => {
      await expect(control.effettuaLogin('', 'Password123!')).rejects.toThrow(
        'Compila questo campo',
      );
    });

    it('TC_2.3: formato e-mail non conforme solleva errore', async () => {
      await expect(
        control.effettuaLogin('mario.rossi@liceo', 'Password123!'),
      ).rejects.toThrow('Formato e-mail non valido');
    });

    it('TC_2.4: campo password vuoto solleva errore', async () => {
      await expect(
        control.effettuaLogin('mario.rossi@studente.liceo.it', ''),
      ).rejects.toThrow('Compila questo campo');
    });

    it('TC_2.5: password < 8 caratteri solleva errore', async () => {
      await expect(
        control.effettuaLogin('mario.rossi@studente.liceo.it', 'Pass123'),
      ).rejects.toThrow('La password deve contenere almeno 8 caratteri');
    });

    it('TC_2.6: password > 64 caratteri solleva errore', async () => {
      await expect(
        control.effettuaLogin('mario.rossi@studente.liceo.it', 'a'.repeat(65)),
      ).rejects.toThrow('La password non può superare i 64 caratteri');
    });

    it('TC_2.7: account inesistente solleva errore', async () => {
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue(null);
      await expect(
        control.effettuaLogin(
          'utente.inesistente@studente.liceo.it',
          'Password123!',
        ),
      ).rejects.toThrow('Credenziali non valide');
    });

    it('TC_2.8: password errata solleva errore', async () => {
      const validHash = generatePasswordHash('PasswordSicura2026!');
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-1',
        email: 'mario.rossi@studente.liceo.it',
        nome: 'Mario',
        cognome: 'Rossi',
        ruolo: RuoloUtente.STUDENTE,
        istitutoId: 'inst-1',
        statoAttivazione: true,
        passwordHash: validHash,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountAuth);

      await expect(
        control.effettuaLogin(
          'mario.rossi@studente.liceo.it',
          'PasswordErrata99!',
        ),
      ).rejects.toThrow('Credenziali non valide');
    });

    it('TC_2.11: login riuscito (8 caratteri)', async () => {
      const password = 'Pass123!';
      const validHash = generatePasswordHash(password);
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-2',
        email: 'mario.rossi@studente.unisa.it',
        nome: 'Mario',
        cognome: 'Rossi',
        ruolo: RuoloUtente.STUDENTE,
        istitutoId: 'inst-1',
        statoAttivazione: true,
        passwordHash: validHash,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountAuth);

      const res = await control.effettuaLogin(
        'mario.rossi@studente.unisa.it',
        password,
      );
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe('/dashboard/studente');
    });

    it('TC_2.12: login riuscito (DOCENTE)', async () => {
      const password = 'PasswordSicura2026!';
      const validHash = generatePasswordHash(password);
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-3',
        email: 'docente@docenti.unisa.it',
        nome: 'Luigi',
        cognome: 'Verdi',
        ruolo: RuoloUtente.DOCENTE,
        istitutoId: 'inst-1',
        statoAttivazione: true,
        passwordHash: validHash,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountAuth);

      const res = await control.effettuaLogin(
        'docente@docenti.unisa.it',
        password,
      );
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe('/dashboard/docente');
    });

    it('TC_2.13: login riuscito (64 caratteri, GESTORE_FILO)', async () => {
      const password =
        'Aa123!AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
      const validHash = generatePasswordHash(password);
      vi.mocked(mockStorage.findAccountByEmail).mockResolvedValue({
        id: 'acc-4',
        email: 'gestore@filo.it',
        nome: 'Admin',
        cognome: 'Filo',
        ruolo: RuoloUtente.GESTORE_FILO,
        istitutoId: null,
        statoAttivazione: true,
        passwordHash: validHash,
        pinAccesso: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as unknown as AccountAuth);

      const res = await control.effettuaLogin('gestore@filo.it', password);
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe('/dashboard/gestore');
    });
  });
});
