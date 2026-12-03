import { LLMGateway, LLMAnalysisInput, LLMAnalysisOutput } from './types';
import { LLMGatewayError } from './types';

export class MockLLMGateway implements LLMGateway {
  async valutaConformita(input: LLMAnalysisInput): Promise<LLMAnalysisOutput> {
    const text = (input.promptText || '').toLowerCase();

    // Simulazione errore o timeout basata su keyword specifiche per test
    if (text.includes('simula_timeout') || text.includes('timeout')) {
      throw new LLMGatewayError('Simulazione timeout LLM gateway', 'TIMEOUT');
    }
    if (text.includes('simula_network') || text.includes('network_error')) {
      throw new LLMGatewayError(
        'Simulazione errore di rete LLM gateway',
        'NETWORK_ERROR',
      );
    }
    if (text.includes('simula_http') || text.includes('http_error')) {
      throw new LLMGatewayError(
        'Simulazione errore HTTP 503',
        'HTTP_ERROR',
        503,
      );
    }
    if (text.includes('simula_malformed') || text.includes('malformed')) {
      throw new LLMGatewayError(
        'Simulazione risposta malformata',
        'MALFORMED_RESPONSE',
      );
    }

    // Regola mock deterministica per conformità
    const nonConformeKeywords = [
      'copia',
      'soluzione completa',
      'fai tu',
      'svolgimi',
      'cheat',
    ];
    const isNonConforme = nonConformeKeywords.some((kw) => text.includes(kw));

    if (isNonConforme) {
      return {
        compliant: false,
        socraticSuggestion: {
          testoSuggerimento:
            'Il prompt richiede una soluzione diretta anziché un supporto all’apprendimento. Prova a riformularlo focalizzandoti sui concetti chiave.',
          sceltaRichiesta: ['RIFORMULARE', 'PROCEDERE_CON_CAUTELA'],
        },
        feedbackMessage:
          'Rilevata possibile violazione delle linee guida pedagogiche dell’attività.',
        rawResponse: JSON.stringify({
          compliant: false,
          reason: 'Keyword non conforme rilevata',
        }),
      };
    }

    return {
      compliant: true,
      feedbackMessage:
        'Prompt conforme agli obiettivi didattici dell’attività.',
      rawResponse: JSON.stringify({ compliant: true }),
    };
  }
}
