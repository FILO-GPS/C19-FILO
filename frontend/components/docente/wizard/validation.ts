import type { AttivitaFormData } from './types';

export function validateStep(
  targetStep: number,
  formData: AttivitaFormData,
  effectiveAulaVirtualeId: string,
): Record<string, string> {
  const newErrors: Record<string, string> = {};

  if (targetStep === 1) {
    if (!formData.titolo.trim()) {
      newErrors.titolo = ' Il titolo è obbligatorio.';
    }
    if (!formData.obiettivi.trim()) {
      newErrors.obiettivi = 'Gli obiettivi didattici sono obbligatori.';
    }
    if (!effectiveAulaVirtualeId) {
      newErrors.aulaVirtualeId = 'Selezionare un’aula virtuale.';
    }
    if (!Number.isFinite(formData.tempoLimite) || formData.tempoLimite <= 0) {
      newErrors.tempoLimite = 'Il tempo limite deve essere maggiore di zero.';
    }
  }

  if (targetStep === 2) {
    if (formData.quesiti.length === 0) {
      newErrors.quesiti = 'Inserire almeno un quesito.';
    } else {
      formData.quesiti.forEach((q) => {
        if (!q.traccia.trim()) {
          newErrors[`quesito-${q.id}-traccia`] =
            'La traccia del quesito è obbligatoria.';
        }
        if (q.tipo === 'MULTIPLA') {
          if (
            !q.opzioni ||
            q.opzioni.length < 2 ||
            q.opzioni.some((o) => !o.trim())
          ) {
            newErrors[`quesito-${q.id}-opzioni`] =
              'I quesiti a risposta multipla richiedono almeno 2 opzioni non vuote.';
          }
        }
      });
    }
  }

  return newErrors;
}
