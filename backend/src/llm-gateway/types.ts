export type LLMGatewayErrorCode =
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'HTTP_ERROR'
  | 'MALFORMED_RESPONSE'
  | 'CONFIG_ERROR';

export class LLMGatewayError extends Error {
  constructor(
    message: string,
    public readonly code: LLMGatewayErrorCode,
    public readonly statusCode?: number,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'LLMGatewayError';
  }
}

export interface LLMAnalysisInput {
  promptText: string;
  activityPolicy?: {
    attivitaId: string;
    policyIds: string[];
  };
}

export interface LLMAnalysisOutput {
  compliant: boolean;
  socraticSuggestion?: {
    testoSuggerimento: string;
    sceltaRichiesta: string[]; // ['RIFORMULARE', 'PROCEDERE_CON_CAUTELA', etc.]
  };
  feedbackMessage?: string;
  rawResponse?: string;
}

export interface LLMGateway {
  valutaConformita(input: LLMAnalysisInput): Promise<LLMAnalysisOutput>;
}
