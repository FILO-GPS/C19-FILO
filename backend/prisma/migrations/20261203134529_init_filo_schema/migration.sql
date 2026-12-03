-- CreateEnum
CREATE TYPE "RuoloUtente" AS ENUM ('GESTORE_FILO', 'REFERENTE_ISTITUTO', 'DOCENTE', 'STUDENTE');

-- CreateEnum
CREATE TYPE "StatoAttivita" AS ENUM ('NON_PUBBLICATA', 'RILASCIATA');

-- CreateEnum
CREATE TYPE "StatoElaborato" AS ENUM ('IN_COMPILAZIONE', 'CONSEGNATO', 'ABBANDONATO', 'VALUTATO');

-- CreateEnum
CREATE TYPE "SceltaSocratica" AS ENUM ('ACCETTA_SUGGERIMENTO', 'IGNORA_E_PROCEDI', 'RIFORMULA_TU');

-- CreateEnum
CREATE TYPE "EsitoInterazione" AS ENUM ('CONFORME', 'NON_CONFORME_SUGGERIMENTO_ACCETTATO', 'NON_CONFORME_IGNORATO', 'NON_CONFORME_RIFORMULATO', 'SBLOCCATO_ANOMALIA');

-- CreateTable
CREATE TABLE "Istituto" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "codiceScuola" TEXT NOT NULL,
    "indirizzo" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Istituto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountUtente" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "nome" TEXT NOT NULL,
    "cognome" TEXT NOT NULL,
    "ruolo" "RuoloUtente" NOT NULL,
    "statoAttivazione" BOOLEAN NOT NULL DEFAULT false,
    "tentativiFalliti" INTEGER NOT NULL DEFAULT 0,
    "istitutoId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccountUtente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PinAccesso" (
    "id" TEXT NOT NULL,
    "pin" VARCHAR(6) NOT NULL,
    "scadenza" TIMESTAMP(3) NOT NULL,
    "invalidato" BOOLEAN NOT NULL DEFAULT false,
    "accountId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PinAccesso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessioneUtente" (
    "id" TEXT NOT NULL,
    "tokenSessione" TEXT NOT NULL,
    "dataOraInizio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scadenza" TIMESTAMP(3) NOT NULL,
    "attiva" BOOLEAN NOT NULL DEFAULT true,
    "accountId" TEXT NOT NULL,

    CONSTRAINT "SessioneUtente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AulaVirtuale" (
    "id" TEXT NOT NULL,
    "classe" INTEGER NOT NULL,
    "sezione" VARCHAR(5) NOT NULL,
    "istitutoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AulaVirtuale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AulaDocente" (
    "aulaId" TEXT NOT NULL,
    "docenteId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AulaDocente_pkey" PRIMARY KEY ("aulaId","docenteId")
);

-- CreateTable
CREATE TABLE "AulaStudente" (
    "aulaId" TEXT NOT NULL,
    "studenteId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AulaStudente_pkey" PRIMARY KEY ("aulaId","studenteId")
);

-- CreateTable
CREATE TABLE "AttivitaDidattica" (
    "id" TEXT NOT NULL,
    "titolo" TEXT NOT NULL,
    "descrizione" TEXT,
    "obiettiviDidattici" TEXT NOT NULL,
    "tempoLimite" INTEGER NOT NULL,
    "pubblicata" BOOLEAN NOT NULL DEFAULT false,
    "stato" "StatoAttivita" NOT NULL DEFAULT 'NON_PUBBLICATA',
    "quesiti" JSONB NOT NULL DEFAULT '[]',
    "aulaId" TEXT NOT NULL,
    "docenteId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttivitaDidattica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PinAttivita" (
    "id" TEXT NOT NULL,
    "codice" VARCHAR(6) NOT NULL,
    "attivitaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PinAttivita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyEducativa" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,
    "criteri" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PolicyEducativa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttivitaPolicy" (
    "attivitaId" TEXT NOT NULL,
    "policyId" TEXT NOT NULL,

    CONSTRAINT "AttivitaPolicy_pkey" PRIMARY KEY ("attivitaId","policyId")
);

-- CreateTable
CREATE TABLE "Elaborato" (
    "id" TEXT NOT NULL,
    "contenuto" JSONB NOT NULL DEFAULT '[]',
    "stato" "StatoElaborato" NOT NULL DEFAULT 'IN_COMPILAZIONE',
    "avviatoAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consegnatoAt" TIMESTAMP(3),
    "studenteId" TEXT NOT NULL,
    "attivitaId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Elaborato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ValutazioneElaborato" (
    "id" TEXT NOT NULL,
    "votoFinale" DECIMAL(4,2),
    "commentoEsplicativo" VARCHAR(500),
    "correzioni" VARCHAR(2000),
    "analisiAI" VARCHAR(1000),
    "bozza" BOOLEAN NOT NULL DEFAULT true,
    "elaboratoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ValutazioneElaborato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportAI" (
    "id" TEXT NOT NULL,
    "contenutoReport" TEXT NOT NULL DEFAULT '',
    "percentualeAI" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "scaricato" BOOLEAN NOT NULL DEFAULT false,
    "visualizzatoDalDocente" BOOLEAN NOT NULL DEFAULT false,
    "elaboratoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReportAI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegistroInterazioniAI" (
    "id" TEXT NOT NULL,
    "sceltaSocratica" "SceltaSocratica",
    "esitoInterazione" "EsitoInterazione" NOT NULL,
    "servizioAI" TEXT NOT NULL DEFAULT 'ChatGPT',
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reportId" TEXT NOT NULL,

    CONSTRAINT "RegistroInterazioniAI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prompt" (
    "id" TEXT NOT NULL,
    "testoOriginale" TEXT NOT NULL,
    "testoRiformulato" TEXT,
    "registroId" TEXT NOT NULL,

    CONSTRAINT "Prompt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Istituto_codiceScuola_key" ON "Istituto"("codiceScuola");

-- CreateIndex
CREATE UNIQUE INDEX "Istituto_email_key" ON "Istituto"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AccountUtente_email_key" ON "AccountUtente"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PinAccesso_accountId_key" ON "PinAccesso"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "SessioneUtente_tokenSessione_key" ON "SessioneUtente"("tokenSessione");

-- CreateIndex
CREATE UNIQUE INDEX "SessioneUtente_accountId_key" ON "SessioneUtente"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "AulaVirtuale_istitutoId_classe_sezione_key" ON "AulaVirtuale"("istitutoId", "classe", "sezione");

-- CreateIndex
CREATE UNIQUE INDEX "PinAttivita_codice_key" ON "PinAttivita"("codice");

-- CreateIndex
CREATE UNIQUE INDEX "PinAttivita_attivitaId_key" ON "PinAttivita"("attivitaId");

-- CreateIndex
CREATE UNIQUE INDEX "PolicyEducativa_nome_key" ON "PolicyEducativa"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Elaborato_studenteId_attivitaId_key" ON "Elaborato"("studenteId", "attivitaId");

-- CreateIndex
CREATE UNIQUE INDEX "ValutazioneElaborato_elaboratoId_key" ON "ValutazioneElaborato"("elaboratoId");

-- CreateIndex
CREATE UNIQUE INDEX "ReportAI_elaboratoId_key" ON "ReportAI"("elaboratoId");

-- CreateIndex
CREATE UNIQUE INDEX "Prompt_registroId_key" ON "Prompt"("registroId");

-- AddForeignKey
ALTER TABLE "AccountUtente" ADD CONSTRAINT "AccountUtente_istitutoId_fkey" FOREIGN KEY ("istitutoId") REFERENCES "Istituto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinAccesso" ADD CONSTRAINT "PinAccesso_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AccountUtente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessioneUtente" ADD CONSTRAINT "SessioneUtente_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AccountUtente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AulaVirtuale" ADD CONSTRAINT "AulaVirtuale_istitutoId_fkey" FOREIGN KEY ("istitutoId") REFERENCES "Istituto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AulaDocente" ADD CONSTRAINT "AulaDocente_aulaId_fkey" FOREIGN KEY ("aulaId") REFERENCES "AulaVirtuale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AulaDocente" ADD CONSTRAINT "AulaDocente_docenteId_fkey" FOREIGN KEY ("docenteId") REFERENCES "AccountUtente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AulaStudente" ADD CONSTRAINT "AulaStudente_aulaId_fkey" FOREIGN KEY ("aulaId") REFERENCES "AulaVirtuale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AulaStudente" ADD CONSTRAINT "AulaStudente_studenteId_fkey" FOREIGN KEY ("studenteId") REFERENCES "AccountUtente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttivitaDidattica" ADD CONSTRAINT "AttivitaDidattica_aulaId_fkey" FOREIGN KEY ("aulaId") REFERENCES "AulaVirtuale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttivitaDidattica" ADD CONSTRAINT "AttivitaDidattica_docenteId_fkey" FOREIGN KEY ("docenteId") REFERENCES "AccountUtente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PinAttivita" ADD CONSTRAINT "PinAttivita_attivitaId_fkey" FOREIGN KEY ("attivitaId") REFERENCES "AttivitaDidattica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttivitaPolicy" ADD CONSTRAINT "AttivitaPolicy_attivitaId_fkey" FOREIGN KEY ("attivitaId") REFERENCES "AttivitaDidattica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttivitaPolicy" ADD CONSTRAINT "AttivitaPolicy_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "PolicyEducativa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Elaborato" ADD CONSTRAINT "Elaborato_studenteId_fkey" FOREIGN KEY ("studenteId") REFERENCES "AccountUtente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Elaborato" ADD CONSTRAINT "Elaborato_attivitaId_fkey" FOREIGN KEY ("attivitaId") REFERENCES "AttivitaDidattica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValutazioneElaborato" ADD CONSTRAINT "ValutazioneElaborato_elaboratoId_fkey" FOREIGN KEY ("elaboratoId") REFERENCES "Elaborato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportAI" ADD CONSTRAINT "ReportAI_elaboratoId_fkey" FOREIGN KEY ("elaboratoId") REFERENCES "Elaborato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegistroInterazioniAI" ADD CONSTRAINT "RegistroInterazioniAI_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "ReportAI"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prompt" ADD CONSTRAINT "Prompt_registroId_fkey" FOREIGN KEY ("registroId") REFERENCES "RegistroInterazioniAI"("id") ON DELETE CASCADE ON UPDATE CASCADE;
