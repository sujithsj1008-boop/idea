export interface ComponentOption {
  value: string;
  label: string;
  price: number;
}

export interface ProcessorOption extends ComponentOption {
  brand: 'Intel' | 'Ryzen';
  generation: string;
}

export type BuildConfiguration = {
  processor: string;
  ram: string;
  case: string;
  storage: string;
  graphicsCard?: string;
};
