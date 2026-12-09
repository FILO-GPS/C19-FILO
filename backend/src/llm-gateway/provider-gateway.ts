import { LLMGateway, LLMAnalysisInput, LLMAnalysisOutput } from './types';
import { LLMGatewayError } from './types';

interface GeminiCandidate {
  content?: {
    parts?: Array<{
      text?: string;
    }>;
  };
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
}

interface ParsedLLMResponse {
  compliant?: boolean;
  socraticSuggestion?: {
    testoSuggerimento?: string;
    sceltaRichiesta?: string[];
  };
  feedbackMessage?: string;
}

export class ProviderLLMGateway implements LLMGateway {
  private apiKey: string;
  private endpoint: string;
  private model: string;
  private timeoutMs: number;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || '';
    this.endpoint =
      process.env.LLM_ENDPOINT ||
      'https://generativelanguage.googleapis.com/v1beta/models';
    this.model =
      process.env.GEMINI_PRIMARY_MODEL ||
      process.env.LLM_MODEL ||
      'gemini-3.5-flash-lite';
    this.timeoutMs = parseInt(process.env.LLM_TIMEOUT_MS || '10000', 10);
  }

  async valutaConformita(input: LLMAnalysisInput): Promise<LLMAnalysisOutput> {
    if (!this.apiKey && !process.env.LLM_ALLOW_EMPTY_KEY) {
      throw new LLMGatewayError(
        'API key del provider LLM non configurata',
        'CONFIG_ERROR',
      );
    }

    const url = `${this.endpoint}/${this.model}:generateContent?key=${this.apiKey}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Analizza la conformità pedagogica del seguente prompt rispetto alle policy didattiche.${
                    input.activityPolicy
                      ? ` Attività ID: ${input.activityPolicy.attivitaId}, Policy IDs: ${input.activityPolicy.policyIds.join(', ')}.`
                      : ''
                  } NOTA DI INTERPRETAZIONE: I divieti negativi posti dallo studente per delimitare l'aiuto dell'IA (es. "non scrivere il testo al posto mio", "non darmi la soluzione", "senza svolgere l'esercizio") vanno interpretati rigorosamente come vincoli socratici positivi a supporto della conformità (compliant: true), e NON come richieste di delega. Rispondi esclusivamente in formato JSON con i campi: compliant (boolean), socraticSuggestion ({ testoSuggerimento: string (un prompt alternativo riformulato pronto all'uso, scritto dal punto di vista dello studente, es. "Agisci come tutor maieutico: sto affrontando [tema], questa è la mia prima bozza/idea [...], aiutami con domande guida senza darmi la soluzione completa"), sceltaRichiesta: string[] } opzionale), feedbackMessage (string opzionale, breve spiegazione pedagogica rivolta allo studente sul perché il prompt originale non rispetta le policy).\n\nPrompt dello studente: "${input.promptText}"`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new LLMGatewayError(
          `Errore HTTP dal provider LLM: ${response.status} ${response.statusText}`,
          'HTTP_ERROR',
          response.status,
        );
      }

      const data = (await response.json()) as GeminiResponse;
      const textCandidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textCandidate) {
        throw new LLMGatewayError(
          'Risposta malformata o vuota ricevuta dal provider LLM',
          'MALFORMED_RESPONSE',
        );
      }

      // Tenta di parsare JSON dalla risposta testuale del modello
      let parsed: ParsedLLMResponse;
      try {
        // Rimuove eventuali blocchi markdown ```json ... ```
        const cleanedText = textCandidate
          .replace(/```json/g, '')
          .replace(/```/g, '')
          .trim();
        parsed = JSON.parse(cleanedText) as ParsedLLMResponse;
      } catch {
        // Fallback robusto se il modello non restituisce JSON puro
        parsed = {
          compliant: !textCandidate.toLowerCase().includes('non conforme'),
          feedbackMessage: textCandidate,
        };
      }

      return {
        compliant: Boolean(parsed.compliant),
        socraticSuggestion: parsed.socraticSuggestion
          ? {
              testoSuggerimento: String(
                parsed.socraticSuggestion.testoSuggerimento || '',
              ),
              sceltaRichiesta: Array.isArray(
                parsed.socraticSuggestion.sceltaRichiesta,
              )
                ? parsed.socraticSuggestion.sceltaRichiesta
                : ['RIFORMULARE', 'PROCEDERE_CON_CAUTELA'],
            }
          : undefined,
        feedbackMessage: parsed.feedbackMessage
          ? String(parsed.feedbackMessage)
          : undefined,
        rawResponse: textCandidate,
      };
    } catch (error: unknown) {
      clearTimeout(timeoutId);

      if (error instanceof LLMGatewayError) {
        throw error;
      }

      const err = error as { name?: string; message?: string };

      if (err?.name === 'AbortError') {
        throw new LLMGatewayError(
          `Timeout della richiesta verso il provider LLM dopo ${this.timeoutMs}ms`,
          'TIMEOUT',
          undefined,
          error,
        );
      }

      throw new LLMGatewayError(
        `Errore di rete o di connessione verso il provider LLM: ${err?.message || 'Errore sconosciuto'}`,
        'NETWORK_ERROR',
        undefined,
        error,
      );
    }
  }
}
