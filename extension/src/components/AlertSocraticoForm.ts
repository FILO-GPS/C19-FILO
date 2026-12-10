import { SceltaSocratica } from '../types';

function getExtensionAssetUrl(path: string): string {
  const extChrome =
    typeof chrome !== 'undefined'
      ? (chrome as unknown as { runtime?: { getURL?: (p: string) => string } })
      : undefined;
  return extChrome?.runtime?.getURL ? extChrome.runtime.getURL(path) : path;
}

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
          border: 1.5px solid #e6a887;
          border-radius: 16px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18);
          padding: 24px;
          width: 380px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          <hr class="title-divider" />

          color: #1f2937;
          position: relative;
          overflow: hidden;
          box-sizing: border-box;
        }
        .ribbon-bg {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 140px;
          height: 100px;
          pointer-events: none;
          opacity: 0.15;
          z-index: 0;
        }
        .content-inner {
          position: relative;
          z-index: 1;
        }
        .header-logo {
          text-align: center;
          margin-bottom: 8px;
        }
        .logo-text {
          font-family: Georgia, serif;
          font-style: italic;
          font-size: 24px;
          font-weight: 700;
          color: #c85a32;
          margin: 0;
          letter-spacing: -0.5px;
        }
        h3 {
          margin: 0 0 16px 0;
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          text-align: center;
        }
        .suggestion-box {
          background: #eef4fb;
          border-radius: 10px;
          padding: 14px 16px;
          margin-bottom: 20px;
          box-sizing: border-box;
        }
        .suggestion-label {
          font-size: 13px;
          font-weight: 700;
          color: #35699e;
          margin-bottom: 6px;
          display: block;
        }
        .suggestion-text {
          font-size: 13.5px;
          color: #374151;
          line-height: 1.5;
          margin: 0;
          text-align: left;
        }
        .actions {
          display: flex;
          gap: 12px;
          align-items: stretch;
        }
        button {
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid transparent;
          transition: background 0.2s, opacity 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
        }
        button:hover {
          opacity: 0.92;
        }
        .btn-ignore {
          background: #9b2c2c;
          color: #ffffff;
          min-width: 56px;
          font-size: 16px;
          font-weight: 700;
        }
        .btn-reform {
          background: #ffffff;
          border: 1px solid #d1d5db;
          color: #374151;
          flex: 1;
          font-weight: 500;
        }
        .btn-accept {
          background: #1e7e58;
          color: #ffffff;
          min-width: 56px;
          font-size: 16px;
          font-weight: 700;
        }
      </style>
      <div class="overlay">
        <svg class="ribbon-bg" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,100 C40,90 70,70 100,30 L100,100 Z" fill="#e86f3a" />
        </svg>
        <div class="content-inner">
          <div class="header-logo">
            <img src="${getExtensionAssetUrl('logo-filo.png')}" alt="Filo" style="height: 34px; width: auto; object-fit: contain; display: block; margin: 0 auto;" />
          </div>
          <h3>Interazione non conforme alle policy</h3>
          <div class="suggestion-box">
            <span class="suggestion-label">Suggerimento: interazione conforme alle policy</span>
            <p class="suggestion-text">${suggerimento || 'Riformula il prompt per promuovere l’apprendimento autonomo.'}</p>
          </div>
          <div class="actions">
            <button id="btn-ignore" class="btn-ignore" title="Ignora e procedi" aria-label="Ignora e procedi">&#x2715;</button>
            <button id="btn-reform-toggle" class="btn-reform">Riformula tu</button>
            <button id="btn-accept" class="btn-accept" title="Accetta suggerimento" aria-label="Accetta suggerimento">&#x2713;</button>
          </div>
        </div>
      </div>
    `;

    const btnAccept = this.shadowRoot.getElementById('btn-accept');
    const btnIgnore = this.shadowRoot.getElementById('btn-ignore');
    const btnReformToggle = this.shadowRoot.getElementById('btn-reform-toggle');

    btnAccept?.addEventListener('click', () => {
      this.chiudi();
      onScelta('ACCETTA_SUGGERIMENTO');
    });

    btnIgnore?.addEventListener('click', () => {
      this.chiudi();
      onScelta('IGNORA_E_PROCEDI');
    });

    btnReformToggle?.addEventListener('click', () => {
      this.chiudi();
      onScelta('RIFORMULA_TU');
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
