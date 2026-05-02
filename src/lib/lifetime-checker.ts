// Determines how much of a device's expected lifetime has been used.
// A device is flagged 'nearing' at ≥80% and 'overdue' at >100%.

import type { DeviceCategory, LifetimeStatus } from '@/types/index';
import { DEVICE_LIFETIMES } from '@/constants/lifetimes';

export interface LifetimeResult {
  ageYears: number;          // How old the device is (fractional years)
  expectedYears: number;     // Expected lifespan for this category
  percentUsed: number;       // 0–100+ (can exceed 100 for overdue devices)
  status: LifetimeStatus;    // 'ok' | 'nearing' | 'overdue'
  label: string;             // Human-readable label e.g. "3.2 years old — nearing end of life"
}

const NEARING_THRESHOLD = 0.8;  // 80% of expected lifetime
const OVERDUE_THRESHOLD = 1.0;  // 100% of expected lifetime

/**
 * Calculate the lifetime status of a device.
 *
 * @param purchasedAt - ISO date string of purchase date (e.g. "2021-03-15")
 * @param category    - Device category from DeviceCategory union
 * @param now         - Optional: override current date (useful for testing)
 */
export function checkLifetime(
  purchasedAt: string,
  category: DeviceCategory,
  now: Date = new Date(),
): LifetimeResult {
  const purchaseDate = new Date(purchasedAt);
  const expectedYears = DEVICE_LIFETIMES[category];

  // Age in fractional years using milliseconds
  const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
  const ageYears = (now.getTime() - purchaseDate.getTime()) / msPerYear;

  const percentUsed = (ageYears / expectedYears) * 100;

  let status: LifetimeStatus;
  if (ageYears / expectedYears > OVERDUE_THRESHOLD) {
    status = 'overdue';
  } else if (ageYears / expectedYears >= NEARING_THRESHOLD) {
    status = 'nearing';
  } else {
    status = 'ok';
  }

  const label = buildLabel(ageYears, status);

  return {
    ageYears: Math.round(ageYears * 10) / 10,  // 1 decimal place
    expectedYears,
    percentUsed: Math.round(percentUsed * 10) / 10,
    status,
    label,
  };
}

function buildLabel(ageYears: number, status: LifetimeStatus): string {
  const years = Math.floor(ageYears);
  const months = Math.round((ageYears - years) * 12);

  let agePart: string;
  if (years === 0) {
    agePart = `${months} month${months !== 1 ? 's' : ''} old`;
  } else if (months === 0) {
    agePart = `${years} year${years !== 1 ? 's' : ''} old`;
  } else {
    agePart = `${years} yr ${months} mo old`;
  }

  const statusPart: Record<LifetimeStatus, string> = {
    ok: 'still within expected life',
    nearing: 'nearing end of life',
    overdue: 'past expected end of life',
  };

  return `${agePart} — ${statusPart[status]}`;
}
