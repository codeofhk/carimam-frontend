import { writable } from 'svelte/store';

export const modalType = writable<string | null>(null);

export function openModal(type: string) {
  modalType.set(type);
}

export function closeModal() {
  modalType.set(null);
}