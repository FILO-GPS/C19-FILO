import { prisma } from '../storage';
import { type QuesitoAttivita, type Prisma } from '../model';

export interface CreaAttivitaDto {
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  aulaId: string;
  docenteId: string;
  quesiti: QuesitoAttivita[];
  policyIds?: string[];
}

export interface AggiornaAttivitaDto {
  titolo?: string;
  descrizione?: string;
  obiettiviDidattici?: string;
  tempoLimite?: number;
  quesiti?: QuesitoAttivita[];
  policyIds?: string[];
}

const DEFAULT_POLICIES = [
  {
    code: 'P01',
    id: '00000000-0000-4000-8000-000000000201',
    nome: 'Validazione Pedagogica',
    descrizione:
      'Guida lo studente alla validazione critica delle fonti e dei passaggi logici intermedi.',
    criteri: 'Controllo conformità passaggi e validazione senza delega totale.',
  },
  {
    code: 'P05',
    id: '00000000-0000-4000-8000-000000000202',
    nome: 'Riosservazione del problema',
    descrizione:
      'Sollecita il riesame dell’ipotesi di partenza in caso di errore o impasse cognitiva.',
    criteri: 'Riosservazione e riformulazione del quesito iniziale.',
  },
  {
    code: 'P04',
    id: '00000000-0000-4000-8000-000000000203',
    nome: 'Ruoli Vincolati',
    descrizione:
      'Mantiene il tutor nel ruolo maieutico senza fornire risposte dirette o soluzioni complete.',
    criteri: 'Divieto di fornitura diretta di codice o risposte esatte.',
  },
] as const;

function generaPinCasuale(): string {
  const num = Math.floor(Math.random() * 900000) + 100000;
  return num.toString();
}

function validaQuesiti(quesiti: QuesitoAttivita[]): void {
  if (!Array.isArray(quesiti) || quesiti.length === 0) {
    throw new Error('Il campo quesiti non può essere vuoto.');
  }
  const ids = new Set<string>();
  for (const q of quesiti) {
    if (!q.id || typeof q.id !== 'string' || q.id.trim() === '') {
      throw new Error('Ogni quesito deve avere un identificativo (id) valido.');
    }
    if (ids.has(q.id)) {
      throw new Error(`Identificativo quesito duplicato: ${q.id}`);
    }
    ids.add(q.id);

    if (
      !q.traccia ||
      typeof q.traccia !== 'string' ||
      q.traccia.trim() === ''
    ) {
      throw new Error('La traccia del quesito non può essere vuota.');
    }

    if (q.tipologia === 'RISPOSTA_MULTIPLA') {
      if (!Array.isArray(q.opzioni) || q.opzioni.length < 2) {
        throw new Error(
          'Un quesito a risposta multipla deve avere almeno 2 opzioni.',
        );
      }
      for (const op of q.opzioni) {
        if (!op || typeof op !== 'string' || op.trim() === '') {
          throw new Error(
            'Le opzioni di un quesito a risposta multipla non possono essere vuote.',
          );
        }
      }
      if (
        typeof q.indiceRispostaCorretta !== 'number' ||
        !Number.isInteger(q.indiceRispostaCorretta) ||
        q.indiceRispostaCorretta < 0 ||
        q.indiceRispostaCorretta >= q.opzioni.length
      ) {
        throw new Error(
          'Indice risposta corretta non valido o fuori range per il quesito a risposta multipla.',
        );
      }
    } else if (q.tipologia !== 'RISPOSTA_APERTA') {
      throw new Error(
        `Tipologia quesito non riconosciuta: ${(q as QuesitoAttivita).tipologia}`,
      );
    }
  }
}

export async function getCatalogoPolicy() {
  for (const p of DEFAULT_POLICIES) {
    const existingByName = await prisma.policyEducativa.findUnique({
      where: { nome: p.nome },
    });

    if (!existingByName) {
      await prisma.policyEducativa.upsert({
        where: { id: p.id },
        update: {
          nome: p.nome,
          descrizione: p.descrizione,
          criteri: p.criteri,
        },
        create: {
          id: p.id,
          nome: p.nome,
          descrizione: p.descrizione,
          criteri: p.criteri,
        },
      });
    }
  }

  return await prisma.policyEducativa.findMany({
    orderBy: { nome: 'asc' },
  });
}

async function resolvePolicyIds(
  tx: Prisma.TransactionClient,
  policyIds?: string[],
): Promise<string[]> {
  if (!policyIds || policyIds.length === 0) {
    return [];
  }

  const resolvedIds: string[] = [];
  for (const rawIdOrCode of policyIds) {
    const normalized = rawIdOrCode.trim();
    const defaultPolicy = DEFAULT_POLICIES.find(
      (p) =>
        p.code.toUpperCase() === normalized.toUpperCase() ||
        p.id === normalized ||
        p.nome.toLowerCase() === normalized.toLowerCase(),
    );

    let policy = await tx.policyEducativa.findUnique({
      where: { id: defaultPolicy ? defaultPolicy.id : normalized },
    });

    if (!policy && defaultPolicy) {
      policy = await tx.policyEducativa.findUnique({
        where: { nome: defaultPolicy.nome },
      });
    }

    if (!policy) {
      policy = await tx.policyEducativa.findFirst({
        where: {
          OR: [{ id: normalized }, { nome: normalized }],
        },
      });
    }

    if (!policy && defaultPolicy) {
      policy = await tx.policyEducativa.create({
        data: {
          id: defaultPolicy.id,
          nome: defaultPolicy.nome,
          descrizione: defaultPolicy.descrizione,
          criteri: defaultPolicy.criteri,
        },
      });
    }

    if (!policy) {
      throw new Error(`Policy educativa non trovata: ${rawIdOrCode}`);
    }

    if (!resolvedIds.includes(policy.id)) {
      resolvedIds.push(policy.id);
    }
  }

  return resolvedIds;
}

export async function getAttivitaDocente(docenteId: string) {
  return await prisma.attivitaDidattica.findMany({
    where: { docenteId },
    include: {
      aula: true,
      pinAttivita: true,
      policy: {
        include: {
          policy: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function creaAttivita(dto: CreaAttivitaDto) {
  if (!dto.titolo || dto.titolo.trim() === '') {
    throw new Error('Il titolo non può essere vuoto.');
  }
  if (
    typeof dto.tempoLimite !== 'number' ||
    !Number.isInteger(dto.tempoLimite) ||
    dto.tempoLimite <= 0
  ) {
    throw new Error('Il tempo limite deve essere un intero maggiore di zero.');
  }
  validaQuesiti(dto.quesiti);

  return await prisma.$transaction(async (tx) => {
    const aula = await tx.aulaVirtuale.findUnique({
      where: { id: dto.aulaId },
    });
    if (!aula) {
      throw new Error('Aula virtuale non trovata.');
    }

    const resolvedPolicyIds = await resolvePolicyIds(tx, dto.policyIds);

    const attivita = await tx.attivitaDidattica.create({
      data: {
        titolo: dto.titolo,
        descrizione: dto.descrizione ?? null,
        obiettiviDidattici: dto.obiettiviDidattici,
        tempoLimite: dto.tempoLimite,
        pubblicata: false,
        stato: 'NON_PUBBLICATA',
        quesiti: JSON.parse(
          JSON.stringify(dto.quesiti),
        ) as Prisma.InputJsonValue,
        aulaId: dto.aulaId,
        docenteId: dto.docenteId,
        policy:
          resolvedPolicyIds.length > 0
            ? {
                create: resolvedPolicyIds.map((policyId) => ({ policyId })),
              }
            : undefined,
      },
      include: {
        aula: true,
        pinAttivita: true,
        policy: {
          include: {
            policy: true,
          },
        },
      },
    });

    return attivita;
  });
}

export async function aggiornaAttivita(
  id: string,
  docenteId: string,
  dto: AggiornaAttivitaDto,
) {
  const esistente = await prisma.attivitaDidattica.findUnique({
    where: { id },
    include: { pinAttivita: true },
  });

  if (!esistente) {
    throw new Error('Attività didattica non trovata.');
  }
  if (esistente.docenteId !== docenteId) {
    throw new Error('Accesso non autorizzato all’attività.');
  }

  const isRilasciata = esistente.stato === 'RILASCIATA';

  if (dto.titolo !== undefined && dto.titolo.trim() === '') {
    throw new Error('Il titolo non può essere vuoto.');
  }
  if (dto.tempoLimite !== undefined) {
    if (isRilasciata && dto.tempoLimite !== esistente.tempoLimite) {
      throw new Error(
        'Impossibile modificare il tempo limite di un’attività già rilasciata.',
      );
    }
    if (
      typeof dto.tempoLimite !== 'number' ||
      !Number.isInteger(dto.tempoLimite) ||
      dto.tempoLimite <= 0
    ) {
      throw new Error(
        'Il tempo limite deve essere un intero maggiore di zero.',
      );
    }
  }

  if (dto.quesiti !== undefined) {
    if (isRilasciata) {
      throw new Error(
        'Impossibile modificare i quesiti di un’attività già rilasciata.',
      );
    }
    validaQuesiti(dto.quesiti);
  }

  return await prisma.$transaction(async (tx) => {
    const dataUpdate: Prisma.AttivitaDidatticaUpdateInput = {};
    if (dto.titolo !== undefined) dataUpdate.titolo = dto.titolo;
    if (dto.descrizione !== undefined) dataUpdate.descrizione = dto.descrizione;
    if (dto.obiettiviDidattici !== undefined)
      dataUpdate.obiettiviDidattici = dto.obiettiviDidattici;
    if (dto.tempoLimite !== undefined && !isRilasciata)
      dataUpdate.tempoLimite = dto.tempoLimite;
    if (dto.quesiti !== undefined && !isRilasciata) {
      dataUpdate.quesiti = JSON.parse(
        JSON.stringify(dto.quesiti),
      ) as Prisma.InputJsonValue;
    }

    if (dto.policyIds !== undefined) {
      await tx.attivitaPolicy.deleteMany({ where: { attivitaId: id } });
      const resolvedPolicyIds = await resolvePolicyIds(tx, dto.policyIds);
      if (resolvedPolicyIds.length > 0) {
        dataUpdate.policy = {
          create: resolvedPolicyIds.map((policyId) => ({ policyId })),
        };
      }
    }

    const aggiornata = await tx.attivitaDidattica.update({
      where: { id },
      data: dataUpdate,
      include: {
        aula: true,
        pinAttivita: true,
        policy: {
          include: {
            policy: true,
          },
        },
      },
    });

    return aggiornata;
  });
}

export async function rilasciaAttivita(id: string, docenteId: string) {
  const esistente = await prisma.attivitaDidattica.findUnique({
    where: { id },
    include: { pinAttivita: true },
  });

  if (!esistente) {
    throw new Error('Attività didattica non trovata.');
  }
  if (esistente.docenteId !== docenteId) {
    throw new Error('Accesso non autorizzato all’attività.');
  }

  if (esistente.stato === 'RILASCIATA') {
    return esistente;
  }

  if (!esistente.titolo || esistente.titolo.trim() === '') {
    throw new Error('Titolo obbligatorio per il rilascio.');
  }
  if (
    typeof esistente.tempoLimite !== 'number' ||
    !Number.isInteger(esistente.tempoLimite) ||
    esistente.tempoLimite <= 0
  ) {
    throw new Error('Tempo limite non valido per il rilascio.');
  }

  const quesitiParsed = esistente.quesiti as unknown as QuesitoAttivita[];
  validaQuesiti(quesitiParsed);

  return await prisma.$transaction(async (tx) => {
    let codicePin = generaPinCasuale();
    let tentativi = 0;
    while (tentativi < 10) {
      const pinEsistente = await tx.pinAttivita.findUnique({
        where: { codice: codicePin },
      });
      if (!pinEsistente) break;
      codicePin = generaPinCasuale();
      tentativi++;
    }

    await tx.pinAttivita.create({
      data: {
        codice: codicePin,
        attivitaId: id,
      },
    });

    const rilasciata = await tx.attivitaDidattica.update({
      where: { id },
      data: {
        stato: 'RILASCIATA',
        pubblicata: true,
      },
      include: {
        aula: true,
        pinAttivita: true,
        policy: {
          include: {
            policy: true,
          },
        },
      },
    });

    return rilasciata;
  });
}
