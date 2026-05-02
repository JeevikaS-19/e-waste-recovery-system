import type { DeviceCategory } from '@/types/index';

// Expected product lifespans in years per device category.
// A device is flagged when age >= 80% of its expected lifetime.
// Source: AGENTS.md + tasks.md (Phase 0 specification).
export const DEVICE_LIFETIMES: Record<DeviceCategory, number> = {
  mobile: 3,      // Smartphones typically replaced every 3 years
  laptop: 4,      // Laptops average 4 years before performance issues
  tablet: 4,      // Tablets follow similar cycle to laptops
  camera: 5,      // Digital cameras have longer useful lives
  smartwatch: 3,  // Wearable refresh cycle mirrors mobiles
  dumb: 7,        // Non-smart electronics (fans, mixers, etc.) last much longer
};
