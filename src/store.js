import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'leadsActivityState';

const INITIAL_STATE = {
  dateRange: '6mo',
  requestTypeFilter: '',
  emailFilter: '',
  sortField: 'submissionDate',
  sortDirection: 'desc',
  currentPage: 1,
  sidebarExpanded: true,
};

let listeners = new Set();
let cachedState = null;

export function getState() {
  if (cachedState) return cachedState;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    cachedState = stored ? { ...INITIAL_STATE, ...JSON.parse(stored) } : { ...INITIAL_STATE };
  } catch {
    cachedState = { ...INITIAL_STATE };
  }
  return cachedState;
}

export function setState(updater) {
  const prev = getState();
  const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
  cachedState = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((fn) => fn());
}

export function resetState() {
  cachedState = null;
  localStorage.removeItem(STORAGE_KEY);
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(getState()));
}
