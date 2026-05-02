// Estimates the Rs. recycling value of a device based on category and age.
// All values are stored and returned in paise (1 Rs. = 100 paise).
// Value ranges sourced from AGENTS.md — assume average condition for the demo.

import type { DeviceCategory } from '@/types/index';

export interface RecyclingValue {
  minPaise: number;
  maxPaise: number;
  estimatedPaise: number;  // Interpolated based on age — newer = closer to max
}

// Value ranges in paise (Rs. × 100)
const VALUE_RANGES: Record<DeviceCategory, { minPaise: number; maxPaise: number }> = {
  mobile:     { minPaise: 30_000,  maxPaise: 250_000 },  // ₹300 – ₹2,500
  laptop:     { minPaise: 50_000,  maxPaise: 400_000 },  // ₹500 – ₹4,000
  tablet:     { minPaise: 30_000,  maxPaise: 300_000 },  // ₹300 – ₹3,000
  camera:     { minPaise: 20_000,  maxPaise: 150_000 },  // ₹200 – ₹1,500
  smartwatch: { minPaise: 15_000,  maxPaise: 100_000 },  // ₹150 – ₹1,000
  dumb:       { minPaise: 2_000,   maxPaise: 20_000  },  // ₹20  – ₹200
};

/**
 * Estimate the recycling value for a device.
 *
 * The estimated value linearly interpolates between max (brand new) and min
 * (at or beyond expected lifetime). Devices older than their expected lifetime
 * are capped at the minimum value.
 *
 * @param category  - Device category
 * @param ageYears  - Device age in years (from checkLifetime)
 * @param expectedYears - Expected lifespan in years (from DEVICE_LIFETIMES)
 */
export function estimateRecyclingValue(
  category: DeviceCategory,
  ageYears: number,
  expectedYears: number,
): RecyclingValue {
  const { minPaise, maxPaise } = VALUE_RANGES[category];

  // ageFactor: 0 = brand new (max value), 1 = at/past lifetime (min value)
  const ageFactor = Math.min(ageYears / expectedYears, 1);

  // Linear interpolation: newer → closer to max, older → closer to min
  const estimatedPaise = Math.round(maxPaise - ageFactor * (maxPaise - minPaise));

  return { minPaise, maxPaise, estimatedPaise };
}

/**
 * Format a paise value as a human-readable Rs. string.
 * e.g. 65000 → "₹650"
 */
export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rupees);
}
