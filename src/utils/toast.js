import { TOAST_CONFIG } from '../constants';

let toastQueue = [];
let toastListener = null;

export const showToast = (message, type = 'success') => {
  const toast = {
    id: Date.now(),
    message,
    type, // 'success', 'error', 'info', 'warning'
  };
  toastQueue.push(toast);
  
  // Limit max toasts
  if (toastQueue.length > TOAST_CONFIG.MAX_TOASTS) {
    toastQueue = toastQueue.slice(-TOAST_CONFIG.MAX_TOASTS);
  }
  
  if (toastListener) {
    toastListener([...toastQueue]);
  }
  
  // Auto remove
  setTimeout(() => {
    toastQueue = toastQueue.filter(t => t.id !== toast.id);
    if (toastListener) {
      toastListener([...toastQueue]);
    }
  }, TOAST_CONFIG.AUTO_DISMISS_DELAY);
};

export const registerToastListener = (listener) => {
  toastListener = listener;
};

export const unregisterToastListener = () => {
  toastListener = null;
};

export const removeToastById = (id) => {
  toastQueue = toastQueue.filter(t => t.id !== id);
  if (toastListener) {
    toastListener([...toastQueue]);
  }
};

export const clearAllToasts = () => {
  toastQueue = [];
  if (toastListener) {
    toastListener([]);
  }
};
