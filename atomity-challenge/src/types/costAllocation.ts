export type ResourceKey = "cpu" | "gpu" | "ram" | "storage" | "network";

export type AllocationScope = "cluster" | "pod";

export type ResourceBreakdown = Record<ResourceKey, number>;

export type AllocationRow = {
  id: string;
  label: string;
  detail: string;
  total: number;
  efficiency: number;
  quantity: number;
  breakdown: ResourceBreakdown;
};

export type AllocationView = {
  scope: AllocationScope;
  label: string;
  parentLabel?: string;
  rows: AllocationRow[];
};

export type ResourceMetric = {
  key: ResourceKey;
  label: string;
  value: number;
  share: number;
  changePercent: number;
};

export type AllocationSummary = {
  totalSpend: number;
  projectedSavings: number;
  averageEfficiency: number;
  activeWorkloads: number;
};

export type CostAllocationData = {
  views: AllocationView[];
  metrics: ResourceMetric[];
  summary: AllocationSummary;
  lastUpdated: string;
};

export type DummyJsonProduct = {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage: number;
  discountedTotal: number;
};

export type DummyJsonCart = {
  id: number;
  products: DummyJsonProduct[];
  total: number;
  discountedTotal: number;
  totalProducts: number;
  totalQuantity: number;
};

export type DummyJsonCartsResponse = {
  carts: DummyJsonCart[];
};
