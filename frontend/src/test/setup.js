import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Mock scrollTo for jsdom (ScrollRestoration in react-router)
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});
