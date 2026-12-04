import { SceltaSocratica } from '../types';

export class AlertSocraticoForm {
  private container: HTMLDivElement | null = null;
  private shadowRoot: ShadowRoot | null = null;

  constructor(parentContainer?: HTMLElement) {
    if (typeof document !== 'undefined') {
      this.container = document.createElement('div');
      this.container.id = 'filo-alert-socratico-root';
      this.container.style.position = 'fixed';
      this.container.style.top = '20px';
      this.container.style.right = '20px';
      this.container.style.zIndex = '999999';
      this.shadowRoot = this.container.attachShadow({ mode: 'open' });
      const targetParent = parentContainer || document.body;
      targetParent.appendChild(this.container);
      this.container.style.display = 'none';
    }
  }

  public mostra(
    suggerimento: string,
    onScelta: (scelta: SceltaSocratica, testoRiformulato?: string) => void,
  ): void {
    if (!this.container || !this.shadowRoot) return;

    this.shadowRoot.innerHTML = `
      <style>
        .overlay {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
          padding: 20px;
          width: 380px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #1f2937;
        }
        h3 {
          margin: 0 0 12px 0;
          font-size: 16px;
          font-weight: 600;
          color: #b91c1c;
        }
        .suggestion-box {
          background: #fef2f2;
          border-left: 4px solid #dc2626;
          padding: 12px;
          margin-bottom: 16px;
          border-radius: 4px;
          font-size: 14px;
          line-height: 1.5;
        }
        .actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        button {
          padding: 10px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid transparent;
          transition: background 0.2s;
          text-align: center;
        }
        .btn-accept {
          background: #2563eb;
          color: white;
        }
        .btn-accept:hover {
          background: #1d4ed8;
        }
        .btn-ignore {
          background: #f3f4f6;
          color: #374151;
          border-color: #d1d5db;
        }
        .btn-ignore:hover {
          background: #e5e7eb;
        }
        .btn-reform {
          background: #10b981;
          color: white;
        }
        .btn-reform:hover {
          background: #059669;
        }
        textarea {
          width: 100%;
          padding: 8px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          margin-top: 8px;
          font-family: inherit;
          font-size: 13px;
          box-sizing: border-box;
          resize: vertical;
        }
      </style>
      <div class="overlay">
        <h3>Interazione non conforme alle policy</h3>
        <div class="suggestion-box">
          <strong>Suggerimento socratico:</strong>
          <p style="margin: 6px 0 0 0;">${suggerimento || 'Riformula il prompt per promuovere l’apprendimento autonomo.'}</p>
        </div>
        <div id="reform-container" style="display: none; margin-bottom: 12px;">
          <label style="font-size: 12px; font-weight: 500; display: block; margin-bottom: 4px;">Inserisci il tuo prompt riformulato:</label>
          <textarea id="reform-input" rows="3" placeholder="Scrivi qui la tua riformulazione..."></textarea>
          <button id="btn-submit-reform" class="btn-reform" style="width: 100%; margin-top: 8px;">Invia riformulato</button>
        </div>
        <div class="actions" id="main-actions">
          <button id="btn-accept" class="btn-accept">Accetta suggerimento</button>
          <button id="btn-reform-toggle" class="btn-reform">Riformula tu</button>
          <button id="btn-ignore" class="btn-ignore">Ignora e procedi</button>
        </div>
      </div>
    `;

    const btnAccept = this.shadowRoot.getElementById('btn-accept');
    const btnIgnore = this.shadowRoot.getElementById('btn-ignore');
    const btnReformToggle = this.shadowRoot.getElementById('btn-reform-toggle');
    const reformContainer = this.shadowRoot.getElementById('reform-container');
    const mainActions = this.shadowRoot.getElementById('main-actions');
    const btnSubmitReform = this.shadowRoot.getElementById('btn-submit-reform');
    const reformInput = this.shadowRoot.getElementById(
      'reform-input',
    ) as HTMLTextAreaElement;

    btnAccept?.addEventListener('click', () => {
      this.chiudi();
      onScelta('ACCETTA_SUGGERIMENTO');
    });

    btnIgnore?.addEventListener('click', () => {
      this.chiudi();
      onScelta('IGNORA_E_PROCEDI');
    });

    btnReformToggle?.addEventListener('click', () => {
      if (mainActions) mainActions.style.display = 'none';
      if (reformContainer) reformContainer.style.display = 'block';
      reformInput?.focus();
    });

    btnSubmitReform?.addEventListener('click', () => {
      const testoRif = reformInput?.value?.trim();
      if (testoRif) {
        this.chiudi();
        onScelta('RIFORMULA_TU', testoRif);
      }
    });

    this.container.style.display = 'block';
  }

  public chiudi(): void {
    if (this.container) {
      this.container.style.display = 'none';
    }
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = '';
    }
  }
}
