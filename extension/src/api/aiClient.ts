import {
  AnalisiRequest,
  AnalisiResponse,
  InterazioneRequest,
  InterazioneResponse,
} from '../types';

export class AIClient {
  private readonly normalizedBaseUrl: string;

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs = 22000,
  ) {
    this.normalizedBaseUrl = baseUrl.replace(/\/+$/, '').replace(/\/api$/, '');
  }

  public async analizzaPrompt(req: AnalisiRequest): Promise<AnalisiResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.normalizedBaseUrl}/api/ai/analisi`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
        cache: 'no-store',
        body: JSON.stringify(req),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = (await response.json()) as AnalisiResponse;
      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  public async registraInterazione(
    req: InterazioneRequest,
  ): Promise<InterazioneResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(
        `${this.normalizedBaseUrl}/api/ai/interazione`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          },
          cache: 'no-store',
          body: JSON.stringify(req),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = (await response.json()) as InterazioneResponse;
      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
