// Classifies a product title into 'smart' or 'dumb' electronics.
// Smart devices get a tamper-evident blackout bag; dumb devices get an eco mesh bag.
// Classification uses keyword matching — no ML needed for the demo.

import type { DeviceCategory, BagType } from '@/types/index';

export type DeviceClass = 'smart' | 'dumb';

// Keywords that signal a smart (data-bearing) device
const SMART_KEYWORDS = [
  // Mobiles
  'phone', 'mobile', 'smartphone', 'iphone', 'galaxy', 'redmi', 'realme', 'oneplus',
  'pixel', 'nokia', 'motorola', 'vivo', 'oppo', 'poco',
  // Laptops
  'laptop', 'notebook', 'macbook', 'chromebook', 'thinkpad', 'ideapad', 'inspiron',
  'zenbook', 'vivobook', 'aspire',
  // Tablets
  'tablet', 'ipad', 'tab ', 'galaxy tab',
  // Cameras
  'camera', 'dslr', 'mirrorless', 'gopro', 'action cam', 'dashcam',
  // Smartwatches & wearables
  'smartwatch', 'smart watch', 'apple watch', 'galaxy watch', 'fitbit', 'amazfit',
  'garmin', 'mi band', 'fitness band', 'wearable',
];

// Explicit category → class mapping (used when category is already known)
const CATEGORY_CLASS_MAP: Record<DeviceCategory, DeviceClass> = {
  mobile: 'smart',
  laptop: 'smart',
  tablet: 'smart',
  camera: 'smart',
  smartwatch: 'smart',
  dumb: 'dumb',
};

const BAG_TYPE_MAP: Record<DeviceClass, BagType> = {
  smart: 'blackout',
  dumb: 'ecomesh',
};

/**
 * Classify a product by its title string.
 * Returns 'smart' if any smart keyword matches (case-insensitive), else 'dumb'.
 */
export function classifyByTitle(productTitle: string): DeviceClass {
  const lower = productTitle.toLowerCase();
  const isSmart = SMART_KEYWORDS.some((kw) => lower.includes(kw));
  return isSmart ? 'smart' : 'dumb';
}

/**
 * Classify a product by its known category.
 * Use this when the category has already been resolved.
 */
export function classifyByCategory(category: DeviceCategory): DeviceClass {
  return CATEGORY_CLASS_MAP[category];
}

/**
 * Given a device class, return the correct bag type for recycling.
 */
export function getBagType(deviceClass: DeviceClass): BagType {
  return BAG_TYPE_MAP[deviceClass];
}

/**
 * Convenience: classify a product title and return its bag type in one call.
 */
export function getBagTypeForTitle(productTitle: string): BagType {
  return getBagType(classifyByTitle(productTitle));
}
