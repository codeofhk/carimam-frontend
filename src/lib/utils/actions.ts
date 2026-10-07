import type { Action } from 'svelte/action';

// Intersection Observer Action for Scroll Animations
export const inView: Action<HTMLElement, { threshold?: number; once?: boolean }> = (node, params = {}) => {
  const { threshold = 0.4, once = true } = params;
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          node.dispatchEvent(new CustomEvent('inview'));
          if (once) observer.unobserve(node);
        } else if (!once) {
          node.dispatchEvent(new CustomEvent('outview'));
        }
      });
    },
    { threshold }
  );

  observer.observe(node);
  return { destroy: () => observer.disconnect() };
};

// Focus Trap for Modals
export const focusTrap: Action<HTMLElement, boolean> = (node, isActive) => {
  let focusableElements: HTMLElement[] = [];
  
  const update = (active: boolean) => {
    if (!active) return;
    focusableElements = Array.from(node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
    focusableElements[0]?.focus();
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || focusableElements.length === 0) return;
    
    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  node.addEventListener('keydown', handleKeydown);
  update(isActive);

  return {
    update(isActive) { update(isActive); },
    destroy() { node.removeEventListener('keydown', handleKeydown); }
  };
};