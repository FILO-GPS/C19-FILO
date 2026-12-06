if (typeof window !== 'undefined') {
  const syncElaborato = () => {
    const elaboratoId = localStorage.getItem('filo_elaborato_attivo_id');
    if (
      elaboratoId &&
      typeof chrome !== 'undefined' &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.set({ filo_elaborato_attivo_id: elaboratoId });
    }
  };

  syncElaborato();
  window.addEventListener('storage', (e) => {
    if (e.key === 'filo_elaborato_attivo_id') {
      syncElaborato();
    }
  });

  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'FILO_ELABORATO_ATTIVO') {
      const elaboratoId = event.data.elaboratoId;
      if (
        elaboratoId &&
        typeof chrome !== 'undefined' &&
        chrome.storage &&
        chrome.storage.local
      ) {
        chrome.storage.local.set({ filo_elaborato_attivo_id: elaboratoId });
      }
    }
  });
}
