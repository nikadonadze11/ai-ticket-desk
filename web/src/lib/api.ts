import axios from 'axios'

/**
 * Shared HTTP client. baseURL "/api" is proxied to the NestJS API in dev
 * (see vite.config.ts) and served from the same origin in production.
 */
export const api = axios.create({
  baseURL: '/api',
})
