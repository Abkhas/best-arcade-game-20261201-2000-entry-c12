// VOID VAULT — keyboard. One key per decision, answered on the same frame.
import { bank, burst, orbitLock } from './state.js';
import { COSTS } from './config.js';

export function bindInput(state, onRestart) {
  const pressed = new Set();
  const handler = (e) => {
    if (e.repeat) return;
    const key = e.key.toUpperCase();
    pressed.add(key);
    if (key === COSTS.bankKey) bank(state);
    if (key === COSTS.burstKey) burst(state);
    if (key === COSTS.lockKey) orbitLock(state);
    if (key === 'R' && typeof onRestart === 'function') onRestart();
  };
  window.addEventListener('keydown', handler);
  return {
    pressed,
    unbind() {
      window.removeEventListener('keydown', handler);
    },
  };
}
