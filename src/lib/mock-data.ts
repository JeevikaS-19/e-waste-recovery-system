// Mock order history and seed data for EcoLoop demo.
// India-specific: Indian product names, Rs. values, Indian addresses.
// Used by /api/seed and /api/orders.

import type { DeviceCategory, Platform } from '@/types/index';
import { classifyByCategory, getBagType } from '@/lib/device-classifier';
import { checkLifetime } from '@/lib/lifetime-checker';
import { estimateRecyclingValue } from '@/lib/recycling-value';
import { DEVICE_LIFETIMES } from '@/constants/lifetimes';

export interface MockDevice {
  platform: Platform;
  order_id: string;
  product_title: string;
  product_category: DeviceCategory;
  purchased_at: string; // ISO date
}

// ── Raw order history per demo user ─────────────────────────────────────────

export const PRIYA_ORDERS: MockDevice[] = [
  { platform: 'amazon',   order_id: 'AMZ-2020-001', product_title: 'Apple iPhone 12 (64GB) — Blue',                        product_category: 'mobile',     purchased_at: '2020-11-20' },
  { platform: 'amazon',   order_id: 'AMZ-2019-002', product_title: 'HP Pavilion 15 Laptop (Core i5, 8GB RAM, 512GB SSD)', product_category: 'laptop',     purchased_at: '2019-08-10' },
  { platform: 'flipkart', order_id: 'FLK-2021-003', product_title: 'Samsung Galaxy Tab S6 Lite',                           product_category: 'tablet',     purchased_at: '2021-04-05' },
  { platform: 'amazon',   order_id: 'AMZ-2018-004', product_title: 'Canon EOS 200D II DSLR Camera',                        product_category: 'camera',     purchased_at: '2018-12-25' },
  { platform: 'flipkart', order_id: 'FLK-2022-005', product_title: 'Samsung Galaxy Watch 4 (44mm)',                        product_category: 'smartwatch', purchased_at: '2022-03-14' },
  { platform: 'amazon',   order_id: 'AMZ-2017-006', product_title: 'Bajaj Majesty New Pop-Up 2-Slice Toaster',             product_category: 'dumb',       purchased_at: '2017-06-01' },
  { platform: 'flipkart', order_id: 'FLK-2016-007', product_title: 'Philips HL7701/00 Mixer Grinder (750W)',               product_category: 'dumb',       purchased_at: '2016-09-20' },
  { platform: 'amazon',   order_id: 'AMZ-2023-008', product_title: 'OnePlus Nord CE 3 Lite 5G (128GB)',                    product_category: 'mobile',     purchased_at: '2023-07-01' },
];

export const ARJUN_ORDERS: MockDevice[] = [
  { platform: 'amazon',   order_id: 'AMZ-2021-101', product_title: 'Samsung Galaxy M32 (6GB RAM, 128GB Storage) — Black', product_category: 'mobile',     purchased_at: '2021-03-15' },
  { platform: 'amazon',   order_id: 'AMZ-2023-102', product_title: 'boAt Airdopes 141 True Wireless Earbuds',              product_category: 'dumb',       purchased_at: '2023-01-10' },
  { platform: 'amazon',   order_id: 'AMZ-2024-103', product_title: 'Lenovo IdeaPad Slim 3 (Intel Core i3, 8GB, 512GB)',   product_category: 'laptop',     purchased_at: '2024-02-20' },
  { platform: 'amazon',   order_id: 'AMZ-2024-104', product_title: 'Syska LED Desk Lamp (9W)',                             product_category: 'dumb',       purchased_at: '2024-06-15' },
  { platform: 'amazon',   order_id: 'AMZ-2024-105', product_title: 'Havells Instanio 1-Litre Electric Kettle',            product_category: 'dumb',       purchased_at: '2024-08-01' },
];

export const MEERA_ORDERS: MockDevice[] = [
  { platform: 'flipkart', order_id: 'FLK-2024-201', product_title: 'Redmi Note 13 Pro+ 5G (256GB) — Midnight Black',      product_category: 'mobile',     purchased_at: '2024-01-10' },
  { platform: 'flipkart', order_id: 'FLK-2023-202', product_title: 'Apple iPad (10th Gen, 64GB, Wi-Fi)',                   product_category: 'tablet',     purchased_at: '2023-11-05' },
  { platform: 'swiggy',   order_id: 'SWG-2023-203', product_title: 'Noise ColorFit Pro 4 Smartwatch',                     product_category: 'smartwatch', purchased_at: '2023-08-20' },
  { platform: 'flipkart', order_id: 'FLK-2024-204', product_title: 'Orient Electric Tornado Table Fan (400mm)',           product_category: 'dumb',       purchased_at: '2024-04-12' },
];

// Demo user definitions
export interface DemoUser {
  email: string;
  password: string;
  name: string;
  orders: MockDevice[];
  platforms: Platform[];
  address: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    email: 'priya@demo.com',
    password: 'Demo1234!',
    name: 'Priya Sharma',
    orders: PRIYA_ORDERS,
    platforms: ['amazon', 'flipkart'],
    address: '14, Koramangala 4th Block, Bengaluru, Karnataka 560034',
  },
  {
    email: 'arjun@demo.com',
    password: 'Demo1234!',
    name: 'Arjun Mehta',
    orders: ARJUN_ORDERS,
    platforms: ['amazon'],
    address: '7, Andheri West, Mumbai, Maharashtra 400053',
  },
  {
    email: 'meera@demo.com',
    password: 'Demo1234!',
    name: 'Meera Nair',
    orders: MEERA_ORDERS,
    platforms: ['flipkart', 'swiggy'],
    address: '22, T. Nagar, Chennai, Tamil Nadu 600017',
  },
];

// ── Helper: annotate a raw MockDevice with lifetime + value ─────────────────

export function annotateDevice(device: MockDevice) {
  const deviceClass = classifyByCategory(device.product_category);
  const bag_type = getBagType(deviceClass);
  const lifetime = checkLifetime(device.purchased_at, device.product_category);
  const recyclingValue = estimateRecyclingValue(
    device.product_category,
    lifetime.ageYears,
    DEVICE_LIFETIMES[device.product_category],
  );

  return {
    ...device,
    bag_type,
    lifetime_status: lifetime.status,
    percent_used: lifetime.percentUsed,
    estimated_value_paise: recyclingValue.estimatedPaise,
  };
}
