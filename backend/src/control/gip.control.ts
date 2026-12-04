import {
  InteractionRepository,
  interactionRepository,
  EsitoInterazione,
  SceltaSocratica,
  GIPContextError,
} from '../model';
import { LLMGateway, createLLMGateway, LLMGatewayError } from '../llm-gateway';
import {
  StrategiaPolicy,
  ValidazionePedagogicaStrategy,
  RuoliVincolatiStrategy,
  RiosservazioneProblemaStrategy,
  selezionaStrategiePerAttivita,
} from './policy-strategy';

export class GIPControl {
  private interactionRepo: InteractionRepository;
  private llmGateway: LLMGateway;
  private strategie: StrategiaPolicy[];

  constructor(
    interactionRepo?: InteractionRepository,
    llmGateway?: LLMGateway,
  ) {
    this.interactionRepo = interactionRepo ?? interactionRepository;
    this.llmGateway = llmGateway ?? createLLMGateway();
    this.strategie = [
      new ValidazionePedagogicaStrategy(),
      new RuoliVincolatiStrategy(),
      new RiosservazioneProblemaStrategy(),
    ];
  }

  async analizzaPrompt(params: {
    elaboratoId: string;
    testoOriginale: string;
    servizioAI?: string;
  }): Promise<{
    conforme: boolean;
    esitoInterazione: EsitoInterazione;
    suggerimentoSocratico?: string | null;
    registroId: string;
    reportId: string;
  }> {
    const dettaglio =
      await this.interactionRepo.recuperaElaboratoAttivitaPolicy(
        params.elaboratoId,
      );
    if (!dettaglio) {
      throw new GIPContextError(
        `Elaborato o attività non trovati per ID: ${params.elaboratoId}`,
        'GIP_ELABORATO_NOT_FOUND',
      );
    }

    const strategieSelezionate = selezionaStrategiePerAttivita(dettaglio);
    const strategieDaUsare =
      strategieSelezionate.length > 0 ? strategieSelezionate : this.strategie;

    let conformeLocale = true;
    let messaggioFeedbackLocale: string | undefined;

    for (const strategia of strategieDaUsare) {
      const esitoStrategia = strategia.valutaConformita(
        params.testoOriginale,
        dettaglio,
      );
      if (!esitoStrategia.conformeLocalmente) {
        conformeLocale = false;
        messaggioFeedbackLocale = esitoStrategia.messaggioFeedback;
        break;
      }
    }

    try {
      const llmResult = await this.llmGateway.valutaConformita({
        promptText: params.testoOriginale,
        activityPolicy: {
          attivitaId: dettaglio.attivitaId,
          policyIds: dettaglio.policyList.map((p) => p.id),
        },
      });

      if (conformeLocale && llmResult && llmResult.compliant) {
        const res = await this.interactionRepo.tracciaInterazioneAI({
          elaboratoId: params.elaboratoId,
          servizioAI: params.servizioAI ?? 'ChatGPT',
          esitoInterazione: EsitoInterazione.CONFORME,
          sceltaSocratica: null,
          testoOriginale: params.testoOriginale,
        });
        return {
          conforme: true,
          esitoInterazione: EsitoInterazione.CONFORME,
          suggerimentoSocratico: null,
          registroId: res.registroId,
          reportId: res.reportId,
        };
      } else {
        const res = await this.interactionRepo.tracciaInterazioneAI({
          elaboratoId: params.elaboratoId,
          servizioAI: params.servizioAI ?? 'ChatGPT',
          esitoInterazione: EsitoInterazione.NON_CONFORME_IGNORATO,
          sceltaSocratica: SceltaSocratica.IGNORA_E_PROCEDI,
          testoOriginale: params.testoOriginale,
        });
        return {
          conforme: false,
          esitoInterazione: EsitoInterazione.NON_CONFORME_IGNORATO,
          suggerimentoSocratico:
            llmResult?.socraticSuggestion?.testoSuggerimento ||
            llmResult?.feedbackMessage ||
            messaggioFeedbackLocale ||
            'Riformula il prompt secondo i criteri pedagogici.',
          registroId: res.registroId,
          reportId: res.reportId,
        };
      }
    } catch (err) {
      if (err instanceof LLMGatewayError || err instanceof Error) {
        if (!conformeLocale) {
          const res = await this.interactionRepo.tracciaInterazioneAI({
            elaboratoId: params.elaboratoId,
            servizioAI: params.servizioAI ?? 'ChatGPT',
            esitoInterazione: EsitoInterazione.NON_CONFORME_IGNORATO,
            sceltaSocratica: SceltaSocratica.IGNORA_E_PROCEDI,
            testoOriginale: params.testoOriginale,
          });
          return {
            conforme: false,
            esitoInterazione: EsitoInterazione.NON_CONFORME_IGNORATO,
            suggerimentoSocratico:
              messaggioFeedbackLocale ||
              'Prompt non conforme alle policy didattiche.',
            registroId: res.registroId,
            reportId: res.reportId,
          };
        }
        const res = await this.interactionRepo.tracciaInterazioneAI({
          elaboratoId: params.elaboratoId,
          servizioAI: params.servizioAI ?? 'ChatGPT',
          esitoInterazione: EsitoInterazione.SBLOCCATO_ANOMALIA,
          sceltaSocratica: null,
          testoOriginale: params.testoOriginale,
        });
        return {
          conforme: true,
          esitoInterazione: EsitoInterazione.SBLOCCATO_ANOMALIA,
          suggerimentoSocratico: null,
          registroId: res.registroId,
          reportId: res.reportId,
        };
      }
      throw err;
    }
  }

  async registraDecisioneStudente(params: {
    registroId: string;
    sceltaSocratica: SceltaSocratica;
    testoRiformulato?: string | null;
  }): Promise<void> {
    let esito: EsitoInterazione;
    switch (params.sceltaSocratica) {
      case SceltaSocratica.ACCETTA_SUGGERIMENTO:
        esito = EsitoInterazione.NON_CONFORME_SUGGERIMENTO_ACCETTATO;
        break;
      case SceltaSocratica.IGNORA_E_PROCEDI:
        esito = EsitoInterazione.NON_CONFORME_IGNORATO;
        break;
      case SceltaSocratica.RIFORMULA_TU:
        esito = EsitoInterazione.NON_CONFORME_RIFORMULATO;
        break;
      default:
        esito = EsitoInterazione.NON_CONFORME_IGNORATO;
        break;
    }

    await this.interactionRepo.aggiornaDecisioneInterazione({
      registroId: params.registroId,
      esitoInterazione: esito,
      sceltaSocratica: params.sceltaSocratica,
      testoRiformulato: params.testoRiformulato,
    });
  }
}

export const gipControl = new GIPControl();
