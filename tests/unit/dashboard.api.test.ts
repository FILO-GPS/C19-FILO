import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { GET as getGestoreIstituti } from '../../backend/app/api/gestore/istituti/route';
import { GET as getReferenteAule } from '../../backend/app/api/referente/aule/route';
import { GET as getDocenteAule } from '../../backend/app/api/gde/aule/route';
import { GET as getDocenteAttivita } from '../../backend/app/api/gde/attivita/route';
import { GET as getStudenteAttivita } from '../../backend/app/api/studente/attivita/route';

import { prisma } from '../../backend/src/storage';
import { richiediRuolo } from '../../backend/src/control/authGuard';
import { getAttivitaDocente } from '../../backend/src/control/AttivitaControl';

vi.mock('../../backend/src/storage', () => ({
  prisma: {
    istituto: { findMany: vi.fn() },
    aulaVirtuale: { findMany: vi.fn() },
    aulaDocente: { findMany: vi.fn() },
    aulaStudente: { findMany: vi.fn() },
    attivitaDidattica: { findMany: vi.fn() },
  },
}));

vi.mock('../../backend/src/control/authGuard', () => ({
  richiediRuolo: vi.fn(),
}));

vi.mock('../../backend/src/control/AttivitaControl', () => ({
  getAttivitaDocente: vi.fn(),
}));

vi.mock('../../backend/app/api/auth/cors', () => ({
  getCorsHeaders: vi.fn(() => ({})),
}));

vi.mock('../../backend/src/generated/prisma/client', () => ({
  RuoloUtente: {
    GESTORE_FILO: 'GESTORE_FILO',
    REFERENTE_ISTITUTO: 'REFERENTE_ISTITUTO',
    DOCENTE: 'DOCENTE',
    STUDENTE: 'STUDENTE',
  },
}));

describe('UC_GUI_3 - Unit Testing della visualizzazione delle dashboard (Tutti i 5 Test Case reali)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('TC_3.1 (RD1 – Anomalia lettura dati)', () => {
    it('1) Simula rejection su prisma.istituto.findMany -> getGestoreIstituti restituisce status 500 e body JSON con error', async () => {
      vi.mocked(prisma.istituto.findMany).mockRejectedValueOnce(
        new Error('DB error'),
      );
      const req = new NextRequest('http://localhost:3001/api/gestore/istituti');
      const res = await getGestoreIstituti(req);
      expect(res.status).toBe(500);
      const json = await res.json();
      expect(json).toHaveProperty('error');
    });

    it('2) Simula rejection su prisma.aulaVirtuale.findMany (REFERENTE_ISTITUTO con istitutoId) -> getReferenteAule restituisce status 400 e body JSON con error', async () => {
      vi.mocked(richiediRuolo).mockResolvedValueOnce({
        id: 'ref-1',
        ruolo: 'REFERENTE_ISTITUTO',
        istitutoId: 'ist-1',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);
      vi.mocked(prisma.aulaVirtuale.findMany).mockRejectedValueOnce(
        new Error('DB error'),
      );
      const req = new NextRequest('http://localhost:3001/api/referente/aule');
      const res = await getReferenteAule(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json).toHaveProperty('error');
    });

    it('3) Simula rejection su prisma.aulaStudente.findMany (STUDENTE) -> getStudenteAttivita restituisce status 400 e body JSON con error', async () => {
      vi.mocked(richiediRuolo).mockResolvedValueOnce({
        id: 'stud-1',
        ruolo: 'STUDENTE',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);
      vi.mocked(prisma.aulaStudente.findMany).mockRejectedValueOnce(
        new Error('DB error'),
      );
      const req = new NextRequest(
        'http://localhost:3001/api/studente/attivita',
      );
      const res = await getStudenteAttivita(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json).toHaveProperty('error');
    });
  });

  describe('TC_3.2 (RU1-RD2 – Dashboard Gestore FILO)', () => {
    it('Configura prisma.istituto.findMany con dati sintetici -> getGestoreIstituti restituisce status 200 e payload conforme', async () => {
      const mockInstituti = [
        {
          id: 'ist-1',
          nome: 'Istituto Test',
          codiceScuola: 'SCUOLA123',
          indirizzo: 'Via Roma 1',
          email: 'test@istituto.it',
          utenti: [],
          aule: [],
        },
      ];
      vi.mocked(prisma.istituto.findMany).mockResolvedValueOnce(
        mockInstituti as unknown as Awaited<
          ReturnType<typeof prisma.istituto.findMany>
        >,
      );
      const req = new NextRequest('http://localhost:3001/api/gestore/istituti');
      const res = await getGestoreIstituti(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual(mockInstituti);
    });
  });

  describe("TC_3.3 (RU2-RD2 – Dashboard Referente d'Istituto)", () => {
    it('Configura richiediRuolo per REFERENTE_ISTITUTO e prisma.aulaVirtuale.findMany -> getReferenteAule restituisce status 200 con le aule; senza istitutoId restituisce array vuoto []', async () => {
      const mockAule = [{ id: 'aula-1', nome: 'Aula 1', istitutoId: 'ist-1' }];
      vi.mocked(richiediRuolo).mockResolvedValueOnce({
        id: 'ref-1',
        ruolo: 'REFERENTE_ISTITUTO',
        istitutoId: 'ist-1',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);
      vi.mocked(prisma.aulaVirtuale.findMany).mockResolvedValueOnce(
        mockAule as unknown as Awaited<
          ReturnType<typeof prisma.aulaVirtuale.findMany>
        >,
      );

      const req = new NextRequest('http://localhost:3001/api/referente/aule');
      const res = await getReferenteAule(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual(mockAule);

      // Senza istitutoId
      vi.mocked(richiediRuolo).mockResolvedValueOnce({
        id: 'ref-2',
        ruolo: 'REFERENTE_ISTITUTO',
        istitutoId: undefined,
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);
      const req2 = new NextRequest('http://localhost:3001/api/referente/aule');
      const res2 = await getReferenteAule(req2);
      expect(res2.status).toBe(200);
      const json2 = await res2.json();
      expect(json2).toEqual([]);
    });
  });

  describe('TC_3.4 (RU3-RD2 – Dashboard Docente)', () => {
    it('Configura richiediRuolo per DOCENTE, prisma.aulaDocente.findMany e getAttivitaDocente -> restituisce status 200 e payload attesi; passando ?docenteId=altro-doc restituisce 403', async () => {
      vi.mocked(richiediRuolo).mockResolvedValue({
        id: 'doc-1',
        ruolo: 'DOCENTE',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);

      const mockAuleDb = [{ aula: { id: 'aula-1', nome: 'Aula 1' } }];
      const expectedAule = [{ id: 'aula-1', nome: 'Aula 1' }];
      vi.mocked(prisma.aulaDocente.findMany).mockResolvedValueOnce(
        mockAuleDb as unknown as Awaited<
          ReturnType<typeof prisma.aulaDocente.findMany>
        >,
      );

      const reqAule = new NextRequest('http://localhost:3001/api/gde/aule');
      const resAule = await getDocenteAule(reqAule);
      expect(resAule.status).toBe(200);
      const jsonAule = await resAule.json();
      expect(jsonAule).toEqual(expectedAule);

      const mockAttivita = [{ id: 'att-1', titolo: 'Attivita 1' }];
      vi.mocked(getAttivitaDocente).mockResolvedValueOnce(
        mockAttivita as unknown as Awaited<
          ReturnType<typeof getAttivitaDocente>
        >,
      );

      const reqAtt = new NextRequest(
        'http://localhost:3001/api/gde/attivita?docenteId=doc-1',
      );
      const resAtt = await getDocenteAttivita(reqAtt);
      expect(resAtt.status).toBe(200);
      const jsonAtt = await resAtt.json();
      expect(jsonAtt).toEqual(mockAttivita);

      // Passando ?docenteId=altro-doc a getDocenteAttivita restituisce status 403
      const reqForbidden = new NextRequest(
        'http://localhost:3001/api/gde/attivita?docenteId=altro-doc',
      );
      const resForbidden = await getDocenteAttivita(reqForbidden);
      expect(resForbidden.status).toBe(403);
    });
  });

  describe('TC_3.5 (RU4-RD2 – Dashboard Studente)', () => {
    it('Configura richiediRuolo per STUDENTE, prisma.aulaStudente.findMany e prisma.attivitaDidattica.findMany -> restituisce status 200 e payload; passando ?studenteId=altro-stud restituisce 403', async () => {
      vi.mocked(richiediRuolo).mockResolvedValue({
        id: 'stud-1',
        ruolo: 'STUDENTE',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);

      vi.mocked(prisma.aulaStudente.findMany).mockResolvedValueOnce([
        { aulaId: 'aula-1' },
      ] as unknown as Awaited<ReturnType<typeof prisma.aulaStudente.findMany>>);
      const mockAttivitaStudente = [
        { id: 'att-1', titolo: 'Attivita Studente' },
      ];
      vi.mocked(prisma.attivitaDidattica.findMany).mockResolvedValueOnce(
        mockAttivitaStudente as unknown as Awaited<
          ReturnType<typeof prisma.attivitaDidattica.findMany>
        >,
      );

      const req = new NextRequest(
        'http://localhost:3001/api/studente/attivita',
      );
      const res = await getStudenteAttivita(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual(mockAttivitaStudente);

      // Passando ?studenteId=altro-stud restituisce status 403
      vi.mocked(richiediRuolo).mockResolvedValueOnce({
        id: 'stud-1',
        ruolo: 'STUDENTE',
      } as unknown as Awaited<ReturnType<typeof richiediRuolo>>);
      const reqForbidden = new NextRequest(
        'http://localhost:3001/api/studente/attivita?studenteId=altro-stud',
      );
      const resForbidden = await getStudenteAttivita(reqForbidden);
      expect(resForbidden.status).toBe(403);
    });
  });
});
