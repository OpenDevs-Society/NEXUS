import { LitElement, html, css } from 'lit';

/**
 * Toast Manager Component
 * Centralized notification system for NEXUS app
 * Supports success, error, warning, and info types
 */
export class ToastManager extends LitElement {
  static properties = {
    toasts: { type: Array, state: true }
  };

  static styles = css`
    :host {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
      max-width: 400px;
    }

    @media (max-width: 768px) {
      :host {
        top: auto;
        bottom: 80px; /* Above bottom nav */
        left: 16px;
        right: 16px;
        max-width: none;
      }
    }

    .toast {
      background: white;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: flex-start;
      gap: 12px;
      pointer-events: auto;
      animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      transform-origin: top right;
    }

    @media (max-width: 768px) {
      .toast {
        transform-origin: bottom center;
      }
    }

    .toast.removing {
      animation: slideOut 0.2s cubic-bezier(0.4, 0, 1, 1) forwards;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(100%) scale(0.9);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }

    @media (max-width: 768px) {
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(100%) scale(0.9);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    }

    @keyframes slideOut {
      to {
        opacity: 0;
        transform: scale(0.9);
      }
    }

    .toast-icon {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toast-success .toast-icon {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .toast-error .toast-icon {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }

    .toast-warning .toast-icon {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
    }

    .toast-info .toast-icon {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }

    .toast-content {
      flex: 1;
      min-width: 0;
    }

    .toast-title {
      font-weight: 600;
      font-size: 14px;
      color: #0f172a;
      margin-bottom: 4px;
      line-height: 1.4;
    }

    .toast-message {
      font-size: 13px;
      color: #64748b;
      line-height: 1.5;
      word-wrap: break-word;
    }

    .toast-close {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      border: none;
      background: transparent;
      color: #94a3b8;
      cursor: pointer;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      padding: 0;
    }

    .toast-close:hover {
      background: #f1f5f9;
      color: #475569;
    }

    .toast-close:active {
      transform: scale(0.95);
    }

    /* Progress bar */
    .toast-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: rgba(0, 0, 0, 0.1);
      border-radius: 0 0 12px 12px;
      overflow: hidden;
    }

    .toast-progress-bar {
      height: 100%;
      background: currentColor;
      animation: progress linear forwards;
    }

    .toast-success .toast-progress-bar {
      color: #10b981;
    }

    .toast-error .toast-progress-bar {
      color: #ef4444;
    }

    .toast-warning .toast-progress-bar {
      color: #f59e0b;
    }

    .toast-info .toast-progress-bar {
      color: #3b82f6;
    }

    @keyframes progress {
      from {
        width: 100%;
      }
      to {
        width: 0%;
      }
    }
  `;

  constructor() {
    super();
    this.toasts = [];
    this.toastCounter = 0;

    // Make globally accessible
    if (!window.nexusToast) {
      window.nexusToast = {
        success: (message, title = 'Başarılı', duration = 3000) =>
          this.show('success', title, message, duration),
        error: (message, title = 'Hata', duration = 5000) =>
          this.show('error', title, message, duration),
        warning: (message, title = 'Uyarı', duration = 4000) =>
          this.show('warning', title, message, duration),
        info: (message, title = 'Bilgi', duration = 3000) =>
          this.show('info', title, message, duration),
      };
    }
  }

  show(type, title, message, duration) {
    const id = ++this.toastCounter;
    const toast = { id, type, title, message, duration };

    this.toasts = [...this.toasts, toast];

    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }

    return id;
  }

  remove(id) {
    const toast = this.toasts.find(t => t.id === id);
    if (!toast) return;

    // Add removing class for animation
    const toastElement = this.shadowRoot.querySelector(`[data-toast-id="${id}"]`);
    if (toastElement) {
      toastElement.classList.add('removing');
      setTimeout(() => {
        this.toasts = this.toasts.filter(t => t.id !== id);
      }, 200);
    } else {
      this.toasts = this.toasts.filter(t => t.id !== id);
    }
  }

  getIcon(type) {
    const icons = {
      success: html`<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      error: html`<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      warning: html`<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 6V8.5M8 11H8.005M8 1.5L1.5 13H14.5L8 1.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      info: html`<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M8 7V11M8 5H8.005" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
    };
    return icons[type] || icons.info;
  }

  render() {
    return html`
      ${this.toasts.map(toast => html`
        <div
          class="toast toast-${toast.type}"
          data-toast-id="${toast.id}"
          role="alert"
          aria-live="${toast.type === 'error' ? 'assertive' : 'polite'}"
        >
          <div class="toast-icon">
            ${this.getIcon(toast.type)}
          </div>
          <div class="toast-content">
            <div class="toast-title">${toast.title}</div>
            ${toast.message ? html`<div class="toast-message">${toast.message}</div>` : ''}
          </div>
          <button
            class="toast-close"
            @click=${() => this.remove(toast.id)}
            aria-label="Bildirimi kapat"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          ${toast.duration > 0 ? html`
            <div class="toast-progress">
              <div
                class="toast-progress-bar"
                style="animation-duration: ${toast.duration}ms"
              ></div>
            </div>
          ` : ''}
        </div>
      `)}
    `;
  }
}

customElements.define('nexus-toast-manager', ToastManager);
