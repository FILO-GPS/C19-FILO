import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../backend/src/storage/prisma', () => ({
  prisma: {},
}));

import { NextRequest } from 'next/server';
import { POST as postAnalisi } from '../../backend/app/api/ai/analisi/route';
import { POST as postInterazione } from '../../backend/app/api/ai/interazione/route';
import { gipControl } from '../../backend/src/control/gip.control';
import {
  EsitoInterazione,
  SceltaSocratica,
  GIPContextError,
} from '../../backend/src/model/gip';

describe('GIP API Routes Unit Tests (UC_GIP_1)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('POST /api/ai/analisi (TC_4.1 - TC_4.6)', () => {
    it('ritorna 400 per JSON malformato o payload non valido', async () => {
      const req = new NextRequest('http://localhost/api/ai/analisi', {
        method: 'POST',
        body: 'invalid-json-{',
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postAnalisi(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe('INVALID_JSON');
    });

    it('ritorna 400 se elaboratoId o testoOriginale sono mancanti o vuoti', async () => {
      const req = new NextRequest('http://localhost/api/ai/analisi', {
        method: 'POST',
        body: JSON.stringify({ elaboratoId: '', testoOriginale: '' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postAnalisi(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe('INVALID_ELABORATO_ID');
    });

    it('ritorna 200 con esito conforme (TC_4.2 / BE2-CP1) invocando gipControl', async () => {
      vi.spyOn(gipControl, 'analizzaPrompt').mockResolvedValue({
        conforme: true,
        esitoInterazione: EsitoInterazione.CONFORME,
        suggerimentoSocratico: null,
        registroId: 'reg-1',
        reportId: 'rep-1',
      });

      const req = new NextRequest('http://localhost/api/ai/analisi', {
        method: 'POST',
        body: JSON.stringify({
          elaboratoId: 'elab-1',
          testoOriginale: 'Prompt valido',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postAnalisi(req);
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
      const json = await res.json();
      expect(json.conforme).toBe(true);
      expect(json.esitoInterazione).toBe(EsitoInterazione.CONFORME);
    });

    it('ritorna 404 se GIPContextError viene sollevato (RF_GIP_009)', async () => {
      vi.spyOn(gipControl, 'analizzaPrompt').mockRejectedValue(
        new GIPContextError('Elaborato non trovato', 'GIP_ELABORATO_NOT_FOUND'),
      );

      const req = new NextRequest('http://localhost/api/ai/analisi', {
        method: 'POST',
        body: JSON.stringify({
          elaboratoId: 'elab-missing',
          testoOriginale: 'Prompt',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postAnalisi(req);
      expect(res.status).toBe(404);
      const json = await res.json();
      expect(json.error).toBe('GIPContextError');
    });

    it('attiva fail-open restituendo SBLOCCATO_ANOMALIA (TC_4.1 / BE1, RNF_006) in caso di errore generico', async () => {
      vi.spyOn(gipControl, 'analizzaPrompt').mockRejectedValue(
        new Error('Internal Database Crash'),
      );

      const req = new NextRequest('http://localhost/api/ai/analisi', {
        method: 'POST',
        body: JSON.stringify({
          elaboratoId: 'elab-1',
          testoOriginale: 'Prompt',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postAnalisi(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.esitoInterazione).toBe('SBLOCCATO_ANOMALIA');
    });
  });

  describe('POST /api/ai/interazione (TC_4.3 - TC_4.6)', () => {
    it('ritorna 400 per scelta socratica non valida', async () => {
      const req = new NextRequest('http://localhost/api/ai/interazione', {
        method: 'POST',
        body: JSON.stringify({
          registroId: 'reg-1',
          sceltaSocratica: 'SCELTA_ERRATA',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postInterazione(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe('INVALID_SCELTA_SOCRATICA');
    });

    it('ritorna 200 con successo alla registrazione della decisione studente (TC_4.3 / BE2-CP2-AS1)', async () => {
      vi.spyOn(gipControl, 'registraDecisioneStudente').mockResolvedValue();

      const req = new NextRequest('http://localhost/api/ai/interazione', {
        method: 'POST',
        body: JSON.stringify({
          registroId: 'reg-1',
          sceltaSocratica: SceltaSocratica.ACCETTA_SUGGERIMENTO,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await postInterazione(req);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.ok).toBe(true);
      expect(json.registroId).toBe('reg-1');
    });
  });
});
