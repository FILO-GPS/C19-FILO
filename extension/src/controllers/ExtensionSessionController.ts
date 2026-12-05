import { GenAIPlatformAdapter } from '../adapters/GenAIPlatformAdapter';
import { AIClient } from '../api/aiClient';
import { AlertSocraticoForm } from '../components/AlertSocraticoForm';
import { SessionContextProvider } from '../types';

export class ExtensionSessionController {
  constructor(
    private readonly adapter: GenAIPlatformAdapter,
    private readonly api: AIClient,
    private readonly sessionProvider: SessionContextProvider,
    private readonly alertForm: AlertSocraticoForm = new AlertSocraticoForm(),
    private readonly servizioAI = 'ChatGPT',
  ) {}

  public async avvia(): Promise<void> {
    this.adapter.registraListenerInvio(async (testoOriginale) => {
      try {
        const elaboratoId = await this.sessionProvider.getElaboratoId();
        if (!elaboratoId) {
          // Pass-through if no active activity
          this.adapter.sbloccaInvioOriginale();
          return;
        }

        let analisi;
        try {
          analisi = await this.api.analizzaPrompt({
            elaboratoId,
            testoOriginale,
            servizioAI: this.servizioAI,
          });
        } catch {
          // Fail-open on timeout or network error
          this.adapter.sbloccaInvioOriginale();
          return;
        }

        if (
          !analisi ||
          analisi.esitoInterazione === 'SBLOCCATO_ANOMALIA' ||
          analisi.registroId === 'fail-open-fallback-id'
        ) {
          this.adapter.sbloccaInvioOriginale();
          return;
        }

        if (analisi.conforme) {
          this.adapter.sbloccaInvioOriginale();
          return;
        }

        // Non conforme -> Mostra Alert Socratico
        this.alertForm.mostra(
          analisi.suggerimentoSocratico || '',
          async (scelta, testoRiformulato) => {
            try {
              await this.api.registraInterazione({
                registroId: analisi.registroId,
                sceltaSocratica: scelta,
                testoRiformulato: testoRiformulato || null,
              });
            } catch {
              // Best-effort registration, do not block student
            }

            if (scelta === 'ACCETTA_SUGGERIMENTO') {
              const sug = analisi.suggerimentoSocratico || testoOriginale;
              this.adapter.sostituisciEInviaPrompt(sug);
            } else if (scelta === 'IGNORA_E_PROCEDI') {
              this.adapter.sbloccaInvioOriginale();
            } else if (scelta === 'RIFORMULA_TU') {
              this.adapter.annullaSospensione();
            }
          },
        );
      } catch {
        this.adapter.sbloccaInvioOriginale();
      }
    });
  }

  public ferma(): void {
    this.adapter.rimuoviListener();
    this.alertForm.chiudi();
  }
}
