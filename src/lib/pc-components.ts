import type { ProcessorOption, ComponentOption } from './types';

export const PROCESSOR_BRANDS: ComponentOption[] = [
  { value: 'Intel', label: 'Intel', price: 0 },
  { value: 'Ryzen', label: 'AMD Ryzen', price: 0 },
];

export const PROCESSORS: ProcessorOption[] = [
  { value: 'Intel Core i5-12600K', label: 'Intel Core i5-12600K', price: 250, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i7-12700K', label: 'Intel Core i7-12700K', price: 380, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i9-12900K', label: 'Intel Core i9-12900K', price: 590, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i5-13600K', label: 'Intel Core i5-13600K', price: 320, brand: 'Intel', generation: '13th Gen' },
  { value: 'Intel Core i7-13700K', label: 'Intel Core i7-13700K', price: 420, brand: 'Intel', generation: '13th Gen' },
  { value: 'AMD Ryzen 5 5600X', label: 'AMD Ryzen 5 5600X', price: 200, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 7 5800X', label: 'AMD Ryzen 7 5800X', price: 350, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 9 5900X', label: 'AMD Ryzen 9 5900X', price: 450, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 5 7600X', label: 'AMD Ryzen 5 7600X', price: 240, brand: 'Ryzen', generation: '7000 Series' },
  { value: 'AMD Ryzen 7 7700X', label: 'AMD Ryzen 7 7700X', price: 390, brand: 'Ryzen', generation: '7000 Series' },
];

export const CASES: ComponentOption[] = [
  { value: 'Mid Tower', label: 'Mid Tower', price: 60 },
  { value: 'Full Tower', label: 'Full Tower', price: 120 },
  { value: 'Mini ITX', label: 'Mini ITX', price: 80 },
];

export const GRAPHICS_CARDS: ComponentOption[] = [
  { value: 'None', label: 'None (Integrated Graphics)', price: 0 },
  { value: 'NVIDIA GeForce RTX 3060', label: 'NVIDIA GeForce RTX 3060', price: 330 },
  { value: 'NVIDIA GeForce RTX 3070', label: 'NVIDIA GeForce RTX 3070', price: 500 },
  { value: 'NVIDIA GeForce RTX 4070', label: 'NVIDIA GeForce RTX 4070', price: 600 },
  { value: 'AMD Radeon RX 6600', label: 'AMD Radeon RX 6600', price: 250 },
  { value: 'AMD Radeon RX 6700 XT', label: 'AMD Radeon RX 6700 XT', price: 380 },
];

export const STORAGE_TYPES: ComponentOption[] = [
  { value: 'SSD', label: 'SSD (Solid State Drive)', price: 50 },
  { value: 'HDD', label: 'HDD (Hard Disk Drive)', price: 30 },
];

export const ALL_COMPONENTS: ComponentOption[] = [
  ...PROCESSORS,
  ...CASES,
  ...GRAPHICS_CARDS,
  ...STORAGE_TYPES,
];
