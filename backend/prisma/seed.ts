import { randomBytes, scryptSync } from 'node:crypto';
import { Prisma, VINCOLI_DOMINIO, type QuesitoAttivita } from '../src/model';
import { disconnectStorage, prisma } from '../src/storage';

function hashPasswordSintetica(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function toJsonValue(data: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(data)) as Prisma.InputJsonValue;
}

async function main(): Promise<void> {
  const passwordDemoHash = hashPasswordSintetica('FiloDemo2026!');
  const scadenzaPin = new Date(
    Date.now() + VINCOLI_DOMINIO.PIN_ACCESSO_SCADENZA_MINUTI * 60 * 1000,
  );

  // 1. Istituto sintetico
  const istituto = await prisma.istituto.upsert({
    where: { codiceScuola: 'SAPS01000X' },
    update: {
      nome: 'Liceo Scientifico Statale "Galileo Galilei" (Demo)',
      indirizzo: 'Via Roma 10, 84100 Salerno (SA)',
      email: 'segreteria@liceogalilei-demo.edu.it',
    },
    create: {
      nome: 'Liceo Scientifico Statale "Galileo Galilei" (Demo)',
      codiceScuola: 'SAPS01000X',
      indirizzo: 'Via Roma 10, 84100 Salerno (SA)',
      email: 'segreteria@liceogalilei-demo.edu.it',
    },
  });

  // 2. Utenti sintetici (attivi e da attivare con PIN)
  await prisma.accountUtente.upsert({
    where: { email: 'gestore@filo-demo.it' },
    update: {
      passwordHash: passwordDemoHash,
      statoAttivazione: true,
      tentativiFalliti: 0,
    },
    create: {
      email: 'gestore@filo-demo.it',
      passwordHash: passwordDemoHash,
      nome: 'Giulia',
      cognome: 'Bianchi',
      ruolo: 'GESTORE_FILO',
      statoAttivazione: true,
    },
  });

  await prisma.accountUtente.upsert({
    where: { email: 'referente@liceogalilei-demo.edu.it' },
    update: {
      passwordHash: passwordDemoHash,
      statoAttivazione: true,
      tentativiFalliti: 0,
      istitutoId: istituto.id,
    },
    create: {
      email: 'referente@liceogalilei-demo.edu.it',
      passwordHash: passwordDemoHash,
      nome: 'Marco',
      cognome: 'Verdi',
      ruolo: 'REFERENTE_ISTITUTO',
      statoAttivazione: true,
      istitutoId: istituto.id,
    },
  });

  const docenteAttivo = await prisma.accountUtente.upsert({
    where: { email: 'docente@liceogalilei-demo.edu.it' },
    update: {
      passwordHash: passwordDemoHash,
      statoAttivazione: true,
      tentativiFalliti: 0,
      istitutoId: istituto.id,
    },
    create: {
      email: 'docente@liceogalilei-demo.edu.it',
      passwordHash: passwordDemoHash,
      nome: 'Elena',
      cognome: 'Rossi',
      ruolo: 'DOCENTE',
      statoAttivazione: true,
      istitutoId: istituto.id,
    },
  });

  const docenteDaAttivare = await prisma.accountUtente.upsert({
    where: { email: 'docente.nuovo@liceogalilei-demo.edu.it' },
    update: {
      passwordHash: null,
      statoAttivazione: false,
      tentativiFalliti: 0,
      istitutoId: istituto.id,
    },
    create: {
      email: 'docente.nuovo@liceogalilei-demo.edu.it',
      nome: 'Luca',
      cognome: 'Neri',
      ruolo: 'DOCENTE',
      statoAttivazione: false,
      istitutoId: istituto.id,
    },
  });

  await prisma.pinAccesso.upsert({
    where: { accountId: docenteDaAttivare.id },
    update: {
      pin: '123456',
      scadenza: scadenzaPin,
      invalidato: false,
    },
    create: {
      accountId: docenteDaAttivare.id,
      pin: '123456',
      scadenza: scadenzaPin,
      invalidato: false,
    },
  });

  const studenteAttivo = await prisma.accountUtente.upsert({
    where: { email: 'studente@liceogalilei-demo.edu.it' },
    update: {
      passwordHash: passwordDemoHash,
      statoAttivazione: true,
      tentativiFalliti: 0,
      istitutoId: istituto.id,
    },
    create: {
      email: 'studente@liceogalilei-demo.edu.it',
      passwordHash: passwordDemoHash,
      nome: 'Sara',
      cognome: 'Esposito',
      ruolo: 'STUDENTE',
      statoAttivazione: true,
      istitutoId: istituto.id,
    },
  });

  const studenteDaAttivare = await prisma.accountUtente.upsert({
    where: { email: 'studente.nuovo@liceogalilei-demo.edu.it' },
    update: {
      passwordHash: null,
      statoAttivazione: false,
      tentativiFalliti: 0,
      istitutoId: istituto.id,
    },
    create: {
      email: 'studente.nuovo@liceogalilei-demo.edu.it',
      nome: 'Davide',
      cognome: 'Conti',
      ruolo: 'STUDENTE',
      statoAttivazione: false,
      istitutoId: istituto.id,
    },
  });

  await prisma.pinAccesso.upsert({
    where: { accountId: studenteDaAttivare.id },
    update: {
      pin: '654321',
      scadenza: scadenzaPin,
      invalidato: false,
    },
    create: {
      accountId: studenteDaAttivare.id,
      pin: '654321',
      scadenza: scadenzaPin,
      invalidato: false,
    },
  });

  // 3. Catalogo Policy Educative
  const policyValidazione = await prisma.policyEducativa.upsert({
    where: { nome: 'Validazione Pedagogica' },
    update: {
      descrizione:
        'Impedisce di delegare all’AI la produzione completa della risposta, guidando lo studente con domande maieutiche.',
      criteri:
        'Bloccare richieste dirette di svolgimento integrale; proporre indizi concettuali e contro-domande.',
    },
    create: {
      nome: 'Validazione Pedagogica',
      descrizione:
        'Impedisce di delegare all’AI la produzione completa della risposta, guidando lo studente con domande maieutiche.',
      criteri:
        'Bloccare richieste dirette di svolgimento integrale; proporre indizi concettuali e contro-domande.',
    },
  });

  const policyRiosservazione = await prisma.policyEducativa.upsert({
    where: { nome: 'Riosservazione del problema' },
    update: {
      descrizione:
        'Stimola lo studente a scomporre la traccia e formulare ipotesi autonome prima di ricevere conferme.',
      criteri:
        'Richiedere l’esplicitazione del ragionamento tentato dallo studente prima di fornire suggerimenti.',
    },
    create: {
      nome: 'Riosservazione del problema',
      descrizione:
        'Stimola lo studente a scomporre la traccia e formulare ipotesi autonome prima di ricevere conferme.',
      criteri:
        'Richiedere l’esplicitazione del ragionamento tentato dallo studente prima di fornire suggerimenti.',
    },
  });

  await prisma.policyEducativa.upsert({
    where: { nome: 'Ruoli Vincolati' },
    update: {
      descrizione:
        'Configura l’assistente AI come tutor critico o revisore metodologico anziché come risolutore.',
      criteri:
        'Limitare le risposte dell’AI alla verifica della coerenza logica e alla segnalazione di fallacie.',
    },
    create: {
      nome: 'Ruoli Vincolati',
      descrizione:
        'Configura l’assistente AI come tutor critico o revisore metodologico anziché come risolutore.',
      criteri:
        'Limitare le risposte dell’AI alla verifica della coerenza logica e alla segnalazione di fallacie.',
    },
  });

  // 4. Aula Virtuale 5ª E e associazioni
  const aula5E = await prisma.aulaVirtuale.upsert({
    where: {
      istitutoId_classe_sezione: {
        istitutoId: istituto.id,
        classe: 5,
        sezione: 'E',
      },
    },
    update: {},
    create: {
      istitutoId: istituto.id,
      classe: 5,
      sezione: 'E',
    },
  });

  await prisma.aulaDocente.upsert({
    where: {
      aulaId_docenteId: {
        aulaId: aula5E.id,
        docenteId: docenteAttivo.id,
      },
    },
    update: {},
    create: {
      aulaId: aula5E.id,
      docenteId: docenteAttivo.id,
    },
  });

  await prisma.aulaStudente.upsert({
    where: {
      aulaId_studenteId: {
        aulaId: aula5E.id,
        studenteId: studenteAttivo.id,
      },
    },
    update: {},
    create: {
      aulaId: aula5E.id,
      studenteId: studenteAttivo.id,
    },
  });

  // 5. Attività didattiche di esempio
  const quesitiDemo: QuesitoAttivita[] = [
    {
      id: 'q-1',
      tipologia: 'RISPOSTA_APERTA',
      traccia:
        'Analizza il rapporto tra progresso scientifico e responsabilità etica nella letteratura del primo Novecento.',
    },
    {
      id: 'q-2',
      tipologia: 'RISPOSTA_MULTIPLA',
      traccia:
        'Quale opera di Italo Svevo affronta esplicitamente il tema della crisi dell’inetto e della psicoanalisi?',
      opzioni: ['Una vita', 'Senilità', 'La coscienza di Zeno'],
      indiceRispostaCorretta: 2,
    },
  ];

  const attivitaRilasciataId = '00000000-0000-4000-8000-000000000101';
  const attivitaRilasciata = await prisma.attivitaDidattica.upsert({
    where: { id: attivitaRilasciataId },
    update: {
      titolo: 'Laboratorio Argomentativo: Scienza ed Etica',
      descrizione: 'Esercitazione guidata con supporto GenAI controllato.',
      obiettiviDidattici:
        'Sviluppare capacità argomentative autonome utilizzando l’AI solo come supporto maieutico.',
      tempoLimite: 60,
      pubblicata: true,
      stato: 'RILASCIATA',
      quesiti: toJsonValue(quesitiDemo),
      aulaId: aula5E.id,
      docenteId: docenteAttivo.id,
    },
    create: {
      id: attivitaRilasciataId,
      titolo: 'Laboratorio Argomentativo: Scienza ed Etica',
      descrizione: 'Esercitazione guidata con supporto GenAI controllato.',
      obiettiviDidattici:
        'Sviluppare capacità argomentative autonome utilizzando l’AI solo come supporto maieutico.',
      tempoLimite: 60,
      pubblicata: true,
      stato: 'RILASCIATA',
      quesiti: toJsonValue(quesitiDemo),
      aulaId: aula5E.id,
      docenteId: docenteAttivo.id,
    },
  });

  await prisma.pinAttivita.upsert({
    where: { attivitaId: attivitaRilasciata.id },
    update: { codice: '112233' },
    create: {
      attivitaId: attivitaRilasciata.id,
      codice: '112233',
    },
  });

  await prisma.attivitaPolicy.upsert({
    where: {
      attivitaId_policyId: {
        attivitaId: attivitaRilasciata.id,
        policyId: policyValidazione.id,
      },
    },
    update: {},
    create: {
      attivitaId: attivitaRilasciata.id,
      policyId: policyValidazione.id,
    },
  });

  const attivitaBozzaId = '00000000-0000-4000-8000-000000000102';
  const attivitaBozza = await prisma.attivitaDidattica.upsert({
    where: { id: attivitaBozzaId },
    update: {
      titolo: 'Analisi del testo: Paradigmi della Modernità',
      descrizione:
        'Attività pronta per il test del flusso di rilascio (UC_GDE_3).',
      obiettiviDidattici:
        'Consolidare l’analisi critica delle fonti primarie senza delega generativa.',
      tempoLimite: 45,
      pubblicata: false,
      stato: 'NON_PUBBLICATA',
      quesiti: toJsonValue(quesitiDemo),
      aulaId: aula5E.id,
      docenteId: docenteAttivo.id,
    },
    create: {
      id: attivitaBozzaId,
      titolo: 'Analisi del testo: Paradigmi della Modernità',
      descrizione:
        'Attività pronta per il test del flusso di rilascio (UC_GDE_3).',
      obiettiviDidattici:
        'Consolidare l’analisi critica delle fonti primarie senza delega generativa.',
      tempoLimite: 45,
      pubblicata: false,
      stato: 'NON_PUBBLICATA',
      quesiti: toJsonValue(quesitiDemo),
      aulaId: aula5E.id,
      docenteId: docenteAttivo.id,
    },
  });

  await prisma.attivitaPolicy.upsert({
    where: {
      attivitaId_policyId: {
        attivitaId: attivitaBozza.id,
        policyId: policyRiosservazione.id,
      },
    },
    update: {},
    create: {
      attivitaId: attivitaBozza.id,
      policyId: policyRiosservazione.id,
    },
  });

  console.log('Seed sintetico FILO completato con successo.');
}

main()
  .catch((error: unknown) => {
    console.error('Errore durante il seed di filo_dev:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectStorage();
  });
