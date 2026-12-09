const statusEl = document.querySelector('#status');
const statusBadgeEl = document.querySelector('#status-badge');
const elabTitleEl = document.querySelector('#elab-title');
const elabDocenteEl = document.querySelector('#elab-docente');
const timerStatusLabelEl = document.querySelector('#timer-status-label');
const timerDisplayEl = document.querySelector('#timer-display');
const policyListEl = document.querySelector('#policy-list');
const footerClasseEl = document.querySelector('#footer-classe');
const inputElabId = document.querySelector(
  '#input-elab-id',
) as HTMLInputElement | null;
const btnSave = document.querySelector('#btn-save');
const btnClear = document.querySelector('#btn-clear');
const gearBtn = document.querySelector('#gear-btn');
const configPanel = document.querySelector('#config-panel');

gearBtn?.addEventListener('click', () => {
  configPanel?.classList.toggle('hidden');
});

let timerInterval: number | null = null;

const stopTimer = () => {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
};

const formatTime = (seconds: number): string => {
  if (seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const renderEmptyPolicyMessage = (message: string) => {
  if (!policyListEl) return;
  policyListEl.innerHTML = '';
  const li = document.createElement('li');
  li.className = 'policy-empty';
  li.textContent = message;
  policyListEl.appendChild(li);
};

const renderPolicies = (rawPolicies: unknown) => {
  if (!policyListEl) return;
  policyListEl.innerHTML = '';

  const policies = Array.isArray(rawPolicies) ? rawPolicies : [];
  if (policies.length === 0) {
    renderEmptyPolicyMessage('Nessuna policy associata a questa attività.');
    return;
  }

  policies.forEach((item: unknown) => {
    const li = document.createElement('li');
    const check = document.createElement('span');
    check.className = 'policy-check';
    check.textContent = '\u2713';

    const label = document.createElement('span');
    if (typeof item === 'string') {
      label.textContent = item;
    } else if (item && typeof item === 'object') {
      const p = item as { nome?: string; codice?: string };
      label.textContent = p.nome || p.codice || 'Policy attiva';
    } else {
      label.textContent = 'Policy attiva';
    }

    li.appendChild(check);
    li.appendChild(label);
    policyListEl.appendChild(li);
  });
};

const getNormalizedApiBaseUrl = (): string => {
  const raw =
    (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } }).env
      ?.VITE_API_BASE_URL || 'http://localhost:3001';
  return raw.replace(/\/+$/, '').replace(/\/api$/, '');
};

const fetchAndRenderElaborato = async (elaboratoId: string) => {
  if (inputElabId) inputElabId.value = elaboratoId;
  stopTimer();

  try {
    const apiBaseUrl = getNormalizedApiBaseUrl();
    const res = await fetch(`${apiBaseUrl}/api/elaborati/${elaboratoId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (statusEl) statusEl.textContent = 'Attivo';
    if (statusBadgeEl) statusBadgeEl.className = 'status-badge active';
    if (elabTitleEl) {
      elabTitleEl.textContent = data.titoloAttivita || 'Attività didattica';
    }
    if (elabDocenteEl) {
      elabDocenteEl.textContent =
        data.docente || data.nomeDocente || data.descrizione || '';
    }

    if (typeof data.tempoResiduoSecondi === 'number') {
      let remainingSeconds = Math.max(0, Math.floor(data.tempoResiduoSecondi));
      if (timerStatusLabelEl) {
        timerStatusLabelEl.textContent =
          data.stato === 'CONSEGNATO' ? 'Attività consegnata' : 'Timer attivo';
      }
      if (timerDisplayEl) {
        timerDisplayEl.textContent = formatTime(remainingSeconds);
      }

      if (remainingSeconds > 0 && data.stato !== 'CONSEGNATO') {
        timerInterval = window.setInterval(() => {
          if (remainingSeconds > 0) {
            remainingSeconds--;
            if (timerDisplayEl) {
              timerDisplayEl.textContent = formatTime(remainingSeconds);
            }
          } else {
            stopTimer();
          }
        }, 1000);
      }
    } else {
      if (timerStatusLabelEl) {
        timerStatusLabelEl.textContent =
          data.stato === 'CONSEGNATO'
            ? 'Attività consegnata'
            : 'Sessione attiva';
      }
      if (timerDisplayEl) timerDisplayEl.textContent = '--:--';
    }

    renderPolicies(data.policy);

    if (footerClasseEl) {
      const classe = data.classe || data.nomeClasse;
      footerClasseEl.textContent = classe
        ? `FILO \u2022 ${classe}`
        : 'FILO \u2022 Educazione GenAI';
    }
  } catch (err) {
    console.error('Errore recupero elaborato:', err);
    if (statusEl) statusEl.textContent = 'Attivo';
    if (statusBadgeEl) statusBadgeEl.className = 'status-badge active';
    if (elabTitleEl) {
      elabTitleEl.textContent = `Elaborato ${elaboratoId.slice(0, 8)}...`;
    }
    if (elabDocenteEl) {
      elabDocenteEl.textContent = 'Dettagli attività non raggiungibili';
    }
    if (timerStatusLabelEl)
      timerStatusLabelEl.textContent = 'Timer non disponibile';
    if (timerDisplayEl) timerDisplayEl.textContent = '--:--';
    renderEmptyPolicyMessage('Impossibile caricare le policy dal server.');
    if (footerClasseEl)
      footerClasseEl.textContent = 'FILO \u2022 Educazione GenAI';
  }
};

const updateUI = () => {
  stopTimer();
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['filo_elaborato_attivo_id'], (result) => {
      const id = result.filo_elaborato_attivo_id as string | undefined;
      if (id) {
        fetchAndRenderElaborato(id);
      } else {
        if (statusEl) statusEl.textContent = 'Non attivo';
        if (statusBadgeEl) statusBadgeEl.className = 'status-badge inactive';
        if (elabTitleEl) elabTitleEl.textContent = 'Nessuna attività attiva';
        if (elabDocenteEl) elabDocenteEl.textContent = '';
        if (timerStatusLabelEl)
          timerStatusLabelEl.textContent = 'Timer inattivo';
        if (timerDisplayEl) timerDisplayEl.textContent = '--:--';
        renderEmptyPolicyMessage('Nessuna attività attiva.');
        if (footerClasseEl)
          footerClasseEl.textContent = 'FILO \u2022 Educazione GenAI';
      }
    });
  }
};

btnSave?.addEventListener('click', () => {
  const val = inputElabId?.value?.trim();
  if (
    val &&
    typeof chrome !== 'undefined' &&
    chrome.storage &&
    chrome.storage.local
  ) {
    chrome.storage.local.set({ filo_elaborato_attivo_id: val }, () => {
      configPanel?.classList.add('hidden');
      updateUI();
    });
  }
});

btnClear?.addEventListener('click', () => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.remove(['filo_elaborato_attivo_id'], () => {
      if (inputElabId) inputElabId.value = '';
      updateUI();
    });
  }
});

updateUI();
