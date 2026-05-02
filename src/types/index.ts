// Shared TypeScript types for EcoLoop.
// All money values are in paise (integer). Display with formatPaise() helpers.

export type DeviceCategory = 'mobile' | 'laptop' | 'tablet' | 'camera' | 'smartwatch' | 'dumb';
export type BagType = 'blackout' | 'ecomesh';
export type LifetimeStatus = 'ok' | 'nearing' | 'overdue';
export type RecyclingStatus =
  | 'pending'
  | 'driver_assigned'
  | 'collected'
  | 'data_wiped'
  | 'certificate_issued';
export type Platform = 'amazon' | 'flipkart' | 'swiggy';

export interface Device {
  id: string;
  user_id: string;
  platform: Platform;
  product_title: string;
  product_category: DeviceCategory;
  purchased_at: string; // ISO date
  order_id: string;
  bag_type: BagType;
  lifetime_status: LifetimeStatus;
  percent_used: number;
  estimated_value_paise: number;
}

export interface RecyclingRequest {
  id: string;
  user_id: string;
  device_id: string;
  status: RecyclingStatus;
  bag_type: BagType;
  pickup_address: string;
  pickup_scheduled_at: string | null;
  value_offered_paise: number;
  created_at: string;
}

export interface Earnings {
  user_id: string;
  total_earned_paise: number;
  pending_paise: number;
  redeemed_paise: number;
}
