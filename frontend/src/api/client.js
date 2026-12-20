/**
 * Single API client entry point for the entire frontend.
 * Switching from DEMO data (Phases 1-4) to the real Laravel 12 API (Phase 5)
 * requires changing ONLY VITE_API_MODE=http in .env.local.
 */
import { demoAdapter } from './demo/adapter';
import { httpAdapter } from './http/adapter';

const mode = import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'demo';

export const apiClient = mode === 'http' ? httpAdapter : demoAdapter;
export const isDemoMode = mode === 'demo';
