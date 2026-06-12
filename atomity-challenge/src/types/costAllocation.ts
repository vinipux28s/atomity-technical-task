export type ResourceKey = "cpu" | "ram" | "storage";

export type AllocationLevel = "category" | "product" | "metric";

export type ResourceBreakdown = Record<ResourceKey, number>;

export type AllocationRow = {
  id: string;
  level: AllocationLevel;
  label: string;
  detail: string;
  total: number;
  efficiency: number;
  quantity: number;
  breakdown: ResourceBreakdown;
  nextLevelId?: string;
};

export type AllocationView = {
  level: AllocationLevel;
  label: string;
  parentLabel?: string;
  parentId?: string;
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
  rootView: AllocationView;
  productViews: Record<string, AllocationView>;
  metricViews: Record<string, AllocationView>;
  metrics: ResourceMetric[];
  summary: AllocationSummary;
  lastUpdated: string;
};

export type DummyJsonProduct = {
  id: number;
  title: string;
  category: string;
  price: number;
  stock: number;
  weight: number;
  discountPercentage: number;
  rating: number;
  brand?: string;
};

export type DummyJsonProductsResponse = {
  products: DummyJsonProduct[];
};
