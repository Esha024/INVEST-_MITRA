:root {
  --primary-color: #3b82f6;
  --secondary-color: #1e40af;
  --bg-dark: #0b1221;
  --bg-card: #1e293b;
  --bg-glass: rgba(30, 41, 59, 0.7);
  --border-glass: rgba(255, 255, 255, 0.1);
  --text-main: #f8fafc;
  --text-secondary: #94a3b8;
  --text-inverse: #0f172a;
  --accent-green: #10b981;
  --accent-red: #ef4444;
  --font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --shadow-color: rgba(0, 0, 0, 0.3);
}

[data-theme="light"] {
  --primary-color: #2563eb;
  --secondary-color: #1d4ed8;
  --bg-dark: #f1f5f9;
  --bg-card: #ffffff;
  --bg-glass: rgba(255, 255, 255, 0.8);
  --border-glass: rgba(0, 0, 0, 0.1);
  --text-main: #0f172a;
  --text-secondary: #475569;
  --text-inverse: #ffffff;
  --shadow-color: rgba(0, 0, 0, 0.05);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-family);
  background-color: var(--bg-dark);
  color: var(--text-main);
  overflow-x: hidden;
}

a {
  text-decoration: none;
  color: inherit;
}

button {
  cursor: pointer;
  border: none;
  outline: none;
  transition: all 0.3s ease;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Glassmorphism utility */
.glass {
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-glass);
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-dark);
}

::-webkit-scrollbar-thumb {
  background: var(--secondary-color);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--primary-color);
}

/* --- Trade Modal & Global Overlays --- */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 2rem;
}

.trade-modal {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 32px;
  width: 100%;
  max-width: 500px;
  padding: 2.5rem;
  color: var(--text-main);
  box-shadow: 0 50px 100px -20px var(--shadow-color);
  position: relative;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.modal-header h2 {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0;
}

.close-btn {
  background: rgba(255, 255, 255, 0.05);
  color: #94a3b8;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.price-display {
  background: rgba(255, 255, 255, 0.03);
  padding: 1.5rem;
  border-radius: 20px;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.price-display .label {
  color: var(--text-secondary);
  font-weight: 700;
  font-size: 0.9rem;
}

.price-display .price {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--accent-green);
}

.input-section {
  margin-bottom: 2rem;
}

.input-section label {
  display: block;
  margin-bottom: 0.75rem;
  color: var(--text-secondary);
  font-weight: 800;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.qty-input {
  display: flex;
  align-items: center;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.qty-input button {
  width: 50px;
  height: 50px;
  background: transparent;
  color: var(--text-main);
  font-size: 1.25rem;
  font-weight: 700;
}

.qty-input button:hover {
  background: rgba(255, 255, 255, 0.05);
}

.qty-input input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-main);
  text-align: center;
  font-size: 1.25rem;
  font-weight: 800;
  outline: none;
}

.payment-options {
  margin-bottom: 2rem;
}

.payment-options label {
  display: block;
  margin-bottom: 1rem;
  color: var(--text-secondary);
  font-weight: 800;
  font-size: 0.75rem;
  text-transform: uppercase;
}

.methods-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.method-item {
  padding: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.method-item span {
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.method-item.active {
  background: rgba(59, 130, 246, 0.1);
  border-color: var(--primary-color);
}

.method-item.active span {
  color: var(--primary-color);
}

.method-item.active svg {
  color: var(--primary-color) !important;
}

.order-summary {
  background: rgba(255, 255, 255, 0.02);
  padding: 1.5rem;
  border-radius: 20px;
  margin-bottom: 2rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.summary-row.total {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  color: var(--text-main);
  font-weight: 800;
  font-size: 1.1rem;
}

.confirm-trade-btn {
  width: 100%;
  padding: 1.25rem;
  border-radius: 16px;
  font-size: 1.1rem;
  font-weight: 800;
}

.confirm-trade-btn.buy {
  background: var(--accent-green);
  color: white;
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2);
}

.confirm-trade-btn.buy:hover {
  transform: translateY(-3px);
  filter: brightness(1.1);
}

.confirm-trade-btn.sell {
  background: var(--accent-red);
  color: white;
  box-shadow: 0 10px 20px rgba(239, 68, 68, 0.2);
}

.confirm-trade-btn.sell:hover {
  transform: translateY(-3px);
  filter: brightness(1.1);
}

.modal-status {
  text-align: center;
  padding: 2rem 0;
}

.modal-status h3 {
  font-size: 1.5rem;
  margin: 1.5rem 0 1rem;
  font-weight: 800;
}

.modal-status p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 2rem;
}

.order-id {
  font-family: 'JetBrains Mono', monospace;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

.loader {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(59, 130, 246, 0.1);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  margin: 0 auto;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.done-btn,
.retry-btn {
  width: 100%;
  padding: 1rem;
  border-radius: 12px;
  font-weight: 700;
}

.done-btn {
  background: var(--bg-card);
  color: var(--text-main);
}

.done-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.retry-btn {
  background: rgba(239, 68, 68, 0.1);
  color: var(--accent-red);
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.retry-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  transform: translateY(-2px);
}