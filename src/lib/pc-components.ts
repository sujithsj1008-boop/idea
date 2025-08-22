import type { ComponentOption, ProcessorOption } from './types';

export const PROCESSOR_BRANDS: ComponentOption[] = [
  { value: 'Intel', label: 'Intel', price: 0 },
  { value: 'Ryzen', label: 'AMD Ryzen', price: 0 },
  { value: 'Apple', label: 'Apple Silicon', price: 0 },
];

export const PROCESSORS: ProcessorOption[] = [
  { value: 'Intel Core i5-12600K', label: 'Intel Core i5-12600K', price: 20750, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i7-12700K', label: 'Intel Core i7-12700K', price: 31540, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i9-12900K', label: 'Intel Core i9-12900K', price: 48970, brand: 'Intel', generation: '12th Gen' },
  { value: 'Intel Core i5-13600K', label: 'Intel Core i5-13600K', price: 26560, brand: 'Intel', generation: '13th Gen' },
  { value: 'Intel Core i7-13700K', label: 'Intel Core i7-13700K', price: 34860, brand: 'Intel', generation: '13th Gen' },
  { value: 'AMD Ryzen 5 5600X', label: 'AMD Ryzen 5 5600X', price: 16600, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 7 5800X', label: 'AMD Ryzen 7 5800X', price: 29050, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 9 5900X', label: 'AMD Ryzen 9 5900X', price: 37350, brand: 'Ryzen', generation: '5000 Series' },
  { value: 'AMD Ryzen 5 7600X', label: 'AMD Ryzen 5 7600X', price: 19920, brand: 'Ryzen', generation: '7000 Series' },
  { value: 'AMD Ryzen 7 7700X', label: 'AMD Ryzen 7 7700X', price: 32370, brand: 'Ryzen', generation: '7000 Series' },
  { value: 'Apple M1', label: 'Apple M1', price: 28000, brand: 'Apple', generation: 'M1' },
  { value: 'Apple M2', label: 'Apple M2', price: 42000, brand: 'Apple', generation: 'M2' },
  { value: 'Apple M3', label: 'Apple M3', price: 55000, brand: 'Apple', generation: 'M3' },
  { value: 'Apple M4', label: 'Apple M4', price: 70000, brand: 'Apple', generation: 'M4' },
];

export const CASES: ComponentOption[] = [
  { value: 'Mid Tower', label: 'Mid Tower', price: 4980 },
  { value: 'Full Tower', label: 'Full Tower', price: 9960 },
  { value: 'Mini ITX', label: 'Mini ITX', price: 6640 },
];

export const GRAPHICS_CARDS: ComponentOption[] = [
  { value: 'None', label: 'None (Integrated Graphics)', price: 0 },
  { value: 'NVIDIA GeForce RTX 3060', label: 'NVIDIA GeForce RTX 3060', price: 27390 },
  { value: 'NVIDIA GeForce RTX 3070', label: 'NVIDIA GeForce RTX 3070', price: 41500 },
  { value: 'NVIDIA GeForce RTX 4070', label: 'NVIDIA GeForce RTX 4070', price: 49800 },
  { value: 'AMD Radeon RX 6600', label: 'AMD Radeon RX 6600', price: 20750 },
  { value: 'AMD Radeon RX 6700 XT', label: 'AMD Radeon RX 6700 XT', price: 31540 },
];

export const STORAGE_TYPES: ComponentOption[] = [
  { value: 'SSD', label: 'SSD (Solid State Drive)', price: 4150 },
  { value: 'HDD', label: 'HDD (Hard Disk Drive)', price: 2490 },
];

export const REFRESH_RATES: ComponentOption[] = [
    { value: '60Hz', label: '60Hz', price: 0 },
    { value: '120Hz', label: '120Hz ProMotion', price: 8300 },
];

export const SPEEDS: ComponentOption[] = [
    { value: 'Standard', label: 'Standard', price: 0 },
    { value: 'Ludicrous', label: 'Ludicrous Speed', price: 16600 },
];


export const ALL_COMPONENTS: ComponentOption[] = [
  ...PROCESSORS,
  ...CASES,
  ...GRAPHICS_CARDS,
  ...STORAGE_TYPES,
  ...REFRESH_RATES,
  ...SPEEDS,
];
