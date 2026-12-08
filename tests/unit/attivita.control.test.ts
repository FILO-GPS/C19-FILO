import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

const mockPrisma = vi.hoisted(() => {
  const prismaMock = {
    aulaVirtuale: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
    aulaDocente: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
    policyEducativa: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    attivitaDidattica: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    quesito: {
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  prismaMock.$transaction.mockImplementation(async (arg: unknown) => {
    if (typeof arg === 'function') {
      return (arg as (tx: typeof prismaMock) => Promise<unknown>)(prismaMock);
    }
    if (Array.isArray(arg)) {
      return Promise.all(arg);
    }
    return arg;
  });

  return prismaMock;
});

vi.mock('../../backend/src/storage', () => ({
  prisma: mockPrisma,
}));

import {
  creaAttivita,
  ValidationError,
  DEFAULT_POLICIES,
  type CreaAttivitaDto,
} from '../../backend/src/control/AttivitaControl';
import type { QuesitoAttivita } from '../../backend/src/model';

function buildBaseDto(
  overrides: Partial<CreaAttivitaDto> = {},
): CreaAttivitaDto {
  return {
    titolo: 'Analisi critica del testo argomentativo',
    descrizione: 'Esercitazione guidata con supporto socratico.',
    obiettiviDidattici: 'Saper individuare tesi, antitesi e fallacie logiche.',
    tempoLimite: 45,
    aulaId: 'aula-3a-id',
    docenteId: 'docente-1-id',
    quesiti: [
      {
        id: 'q-1',
        tipologia: 'RISPOSTA_APERTA',
        traccia: 'Individua la tesi principale del brano proposto.',
      },
    ],
    policyIds: ['P01'],
    ...overrides,
  };
}

describe('TST-GDE-01: Unit Testing - AttivitaControl.creaAttivita (UC_GDE_1)', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockPrisma.$transaction.mockImplementation(async (arg: unknown) => {
      if (typeof arg === 'function') {
        return (arg as (tx: typeof mockPrisma) => Promise<unknown>)(mockPrisma);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    });

    mockPrisma.aulaVirtuale.findUnique.mockResolvedValue({
      id: 'aula-3a-id',
      istitutoId: 'istituto-1',
      classe: 3,
      sezione: 'A',
    });
    mockPrisma.aulaVirtuale.findFirst.mockResolvedValue({
      id: 'aula-3a-id',
      istitutoId: 'istituto-1',
      classe: 3,
      sezione: 'A',
    });
    mockPrisma.aulaDocente.findUnique.mockResolvedValue({
      aulaId: 'aula-3a-id',
      docenteId: 'docente-1-id',
    });
    mockPrisma.aulaDocente.findFirst.mockResolvedValue({
      aulaId: 'aula-3a-id',
      docenteId: 'docente-1-id',
    });

    const mappedPolicies = DEFAULT_POLICIES.map((p) => ({
      id: p.id,
      codice: p.code,
      nome: p.nome,
      descrizione: p.descrizione,
      criteri: p.criteri,
    }));
    mockPrisma.policyEducativa.findMany.mockResolvedValue(mappedPolicies);
    mockPrisma.policyEducativa.findUnique.mockImplementation(
      async ({ where }: { where: { id?: string; codice?: string } }) =>
        mappedPolicies.find(
          (p) => p.id === where?.id || p.codice === where?.codice,
        ) ?? null,
    );

    mockPrisma.attivitaDidattica.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'attivita-creata-1',
        pubblicata: false,
        pinSblocco: null,
        ...data,
      }),
    );
  });

  describe('Validazione Informazioni Generali (TC_GDE_1.1 – TC_GDE_1.5)', () => {
    it('TC_GDE_1.1 (CT1): titolo mancante o vuoto rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(buildBaseDto({ titolo: '   ' })),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.2 (CT2-CO1): obiettivi didattici mancanti o vuoti rifiutano la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(buildBaseDto({ obiettiviDidattici: '' })),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.3 (CT2-CO2-TL1): tempo limite mancante (undefined/null) rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(
          buildBaseDto({ tempoLimite: undefined as unknown as number }),
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.4 (CT2-CO2-TL2): tempo limite non numerico (NaN / stringa) rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(buildBaseDto({ tempoLimite: Number.NaN })),
      ).rejects.toThrow(ValidationError);

      await expect(
        creaAttivita(
          buildBaseDto({ tempoLimite: '45min' as unknown as number }),
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.5 (CT2-CO2-TL3): tempo limite <= 0 (0 o negativo) rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(buildBaseDto({ tempoLimite: 0 })),
      ).rejects.toThrow(ValidationError);

      await expect(
        creaAttivita(buildBaseDto({ tempoLimite: -15 })),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });
  });

  describe('Validazione Quesiti e Opzioni di Risposta (TC_GDE_1.6 – TC_GDE_1.9)', () => {
    it('TC_GDE_1.6 (CT2-CO2-TL4-NQ1): lista quesiti vuota rifiuta la creazione con ValidationError', async () => {
      await expect(creaAttivita(buildBaseDto({ quesiti: [] }))).rejects.toThrow(
        ValidationError,
      );

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.7 (CT2-CO2-TL4-NQ2-CTQ1): quesito con traccia mancante o vuota rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(
          buildBaseDto({
            quesiti: [
              {
                id: 'q-1',
                tipologia: 'RISPOSTA_APERTA',
                traccia: '   ',
              },
            ],
          }),
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.8 (CT2-CO2-TL4-NQ2-CTQ2-TQ2-NRQ1): quesito MULTIPLA con <= 1 opzione rifiuta la creazione con ValidationError', async () => {
      await expect(
        creaAttivita(
          buildBaseDto({
            quesiti: [
              {
                id: 'q-1',
                tipologia: 'RISPOSTA_MULTIPLA',
                traccia: 'Quale affermazione è corretta?',
                opzioni: ['Solo una opzione'],
              },
            ],
          }),
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });

    it('TC_GDE_1.9 (CT2-CO2-TL4-NQ2-CTQ2-TQ2-NRQ2-CRQ1): quesito MULTIPLA con >= 2 opzioni di cui almeno una vuota rifiuta la creazione', async () => {
      await expect(
        creaAttivita(
          buildBaseDto({
            quesiti: [
              {
                id: 'q-1',
                tipologia: 'RISPOSTA_MULTIPLA',
                traccia: 'Quale affermazione è corretta?',
                opzioni: ['Opzione A valida', '   '],
              },
            ],
          }),
        ),
      ).rejects.toThrow(ValidationError);

      expect(mockPrisma.attivitaDidattica.create).not.toHaveBeenCalled();
    });
  });

  describe('Creazione Attività Valida in Stato Non Pubblicato (TC_GDE_1.10 – TC_GDE_1.17)', () => {
    const quesitoAperto: QuesitoAttivita = {
      id: 'q-1',
      tipologia: 'RISPOSTA_APERTA',
      traccia: 'Spiega il concetto di falsificabilità.',
    };

    const quesitoMultiplo: QuesitoAttivita = {
      id: 'q-1',
      tipologia: 'RISPOSTA_MULTIPLA',
      traccia: 'Chi ha formulato il principio di falsificabilità?',
      opzioni: ['Karl Popper', 'Thomas Kuhn', 'Imre Lakatos'],
    };

    const casiValidi = [
      {
        tc: 'TC_GDE_1.10',
        frame: 'CT2-CO2-TL4-CD1-NQ2-CTQ2-TQ1-NP1',
        descrizione: undefined,
        quesiti: [quesitoAperto],
        policyIds: [],
      },
      {
        tc: 'TC_GDE_1.11',
        frame: 'CT2-CO2-TL4-CD1-NQ2-CTQ2-TQ1-NP2',
        descrizione: undefined,
        quesiti: [quesitoAperto],
        policyIds: ['P01', 'P04'],
      },
      {
        tc: 'TC_GDE_1.12',
        frame: 'CT2-CO2-TL4-CD1-NQ2-CTQ2-TQ2-NRQ2-CRQ2-NP1',
        descrizione: undefined,
        quesiti: [quesitoMultiplo],
        policyIds: [],
      },
      {
        tc: 'TC_GDE_1.13',
        frame: 'CT2-CO2-TL4-CD1-NQ2-CTQ2-TQ2-NRQ2-CRQ2-NP2',
        descrizione: undefined,
        quesiti: [quesitoMultiplo],
        policyIds: ['P05'],
      },
      {
        tc: 'TC_GDE_1.14',
        frame: 'CT2-CO2-TL4-CD2-NQ2-CTQ2-TQ1-NP1',
        descrizione: 'Descrizione dettagliata dell’attività didattica.',
        quesiti: [quesitoAperto],
        policyIds: [],
      },
      {
        tc: 'TC_GDE_1.15',
        frame: 'CT2-CO2-TL4-CD2-NQ2-CTQ2-TQ1-NP2',
        descrizione: 'Descrizione dettagliata dell’attività didattica.',
        quesiti: [quesitoAperto],
        policyIds: ['P01', 'P04', 'P05'],
      },
      {
        tc: 'TC_GDE_1.16',
        frame: 'CT2-CO2-TL4-CD2-NQ2-CTQ2-TQ2-NRQ2-CRQ2-NP1',
        descrizione: 'Descrizione dettagliata dell’attività didattica.',
        quesiti: [quesitoMultiplo],
        policyIds: [],
      },
      {
        tc: 'TC_GDE_1.17',
        frame: 'CT2-CO2-TL4-CD2-NQ2-CTQ2-TQ2-NRQ2-CRQ2-NP2',
        descrizione: 'Descrizione dettagliata dell’attività didattica.',
        quesiti: [quesitoMultiplo],
        policyIds: ['P04'],
      },
    ];

    for (const caso of casiValidi) {
      it(`${caso.tc} (${caso.frame}): istanzia l'attività in stato non pubblicato (IN_CONFIGURAZIONE) con tutti i dati inseriti`, async () => {
        const dto = buildBaseDto({
          descrizione: caso.descrizione,
          quesiti: caso.quesiti,
          policyIds: caso.policyIds,
        });

        const risultato = await creaAttivita(dto);

        expect(mockPrisma.attivitaDidattica.create).toHaveBeenCalledTimes(1);
        const createArg = mockPrisma.attivitaDidattica.create.mock.calls[0][0];

        expect(createArg.data.titolo).toBe(dto.titolo);
        expect(
          createArg.data.obiettiviDidattici ?? createArg.data.obiettivi,
        ).toBe(dto.obiettiviDidattici);
        expect(createArg.data.tempoLimite).toBe(dto.tempoLimite);
        expect(createArg.data.pubblicata).not.toBe(true);
        expect(createArg.data.pinSblocco ?? null).toBeNull();

        expect(risultato).toBeDefined();
        expect((risultato as { pubblicata?: boolean }).pubblicata).not.toBe(
          true,
        );
      });
    }
  });
});
