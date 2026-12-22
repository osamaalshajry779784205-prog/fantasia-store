/**
 * Single API client entry point for the entire frontend.
 * Switching from DEMO mode to the live Laravel 12 API changes ONLY VITE_DATA_MODE=api
 * (or legacy VITE_API_MODE=http) in frontend/.env.local.
 */
import { demoAdapter } from './demo/adapter';
import { httpAdapter } from './http/adapter';

const rawMode = import.meta.env.VITE_DATA_MODE ?? import.meta.env.VITE_API_MODE ?? 'demo';
const mode = rawMode === 'api' || rawMode === 'http' ? 'api' : 'demo';

export const apiClient = mode === 'api' ? httpAdapter : demoAdapter;
export const isDemoMode = mode === 'demo';
export const isApiMode = mode === 'api';
