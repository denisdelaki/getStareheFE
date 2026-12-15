import { ApiError } from '../../generated';

export function stayHeaders(version?: number): { 'If-Match': string } {
  if (!version || !Number.isSafeInteger(version) || version < 1) {
    throw new Error('Refresh the bookings before changing this stay.');
  }
  return { 'If-Match': `"${version}"` };
}

export function staleStay(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 412 || error.status === 428);
}

export function stayError(error: unknown, fallback: string): string {
  if (staleStay(error)) return 'This stay has changed. Refresh bookings to see its current status.';
  if (error instanceof ApiError) {
    const detail = error.body?.error;
    return detail?.fields?.[0]?.message || detail?.message || fallback;
  }
  return fallback;
}
