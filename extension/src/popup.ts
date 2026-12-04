const statusEl = document.querySelector('#status');
const elabIdEl = document.querySelector('#elab-id');
const inputElabId = document.querySelector(
  '#input-elab-id',
) as HTMLInputElement;
const btnSave = document.querySelector('#btn-save');
const btnClear = document.querySelector('#btn-clear');

const updateUI = () => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['filo_elaborato_attivo_id'], (result) => {
      const id = result.filo_elaborato_attivo_id as string;
      if (id) {
        if (statusEl) {
          statusEl.textContent = 'Attivo';
          statusEl.className = 'status active';
        }
        if (elabIdEl) elabIdEl.textContent = id;
        if (inputElabId) inputElabId.value = id;
      } else {
        if (statusEl) {
          statusEl.textContent = 'Non attivo';
          statusEl.className = 'status inactive';
        }
        if (elabIdEl) elabIdEl.textContent = '-';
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
