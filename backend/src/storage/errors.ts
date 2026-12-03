export class StorageError extends Error {
  readonly code: string;

  constructor(message: string, code = 'STORAGE_ERROR') {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

export class DuplicateRecordError extends StorageError {
  constructor(message = 'Esiste già un record con gli stessi dati univoci.') {
    super(message, 'DUPLICATE_RECORD');
    this.name = 'DuplicateRecordError';
  }
}

export class RecordNotFoundError extends StorageError {
  constructor(message = 'Record richiesto non trovato nello Storage.') {
    super(message, 'RECORD_NOT_FOUND');
    this.name = 'RecordNotFoundError';
  }
}

export class ForeignKeyConstraintError extends StorageError {
  constructor(message = 'Violazione del vincolo di integrità referenziale.') {
    super(message, 'FOREIGN_KEY_CONSTRAINT');
    this.name = 'ForeignKeyConstraintError';
  }
}

function extractPrismaCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function mapPrismaError(error: unknown): StorageError {
  if (error instanceof StorageError) {
    return error;
  }

  const code = extractPrismaCode(error);
  if (code === 'P2002') {
    return new DuplicateRecordError();
  }
  if (code === 'P2025') {
    return new RecordNotFoundError();
  }
  if (code === 'P2003') {
    return new ForeignKeyConstraintError();
  }

  const message =
    error instanceof Error
      ? error.message
      : 'Errore imprevisto durante l’accesso allo Storage.';
  return new StorageError(message);
}
