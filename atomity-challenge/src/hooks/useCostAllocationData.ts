"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  AllocationRow,
  AllocationSummary,
  AllocationView,
  CostAllocationData,
  DummyJsonCart,
  DummyJsonCartsResponse,
  DummyJsonProduct,
  ResourceBreakdown,
  ResourceKey,
  ResourceMetric,
} from "@/types/costAllocation";

const COST_SOURCE_URL = "https://dummyjson.com/carts?limit=8";
const RESOURCE_ORDER: ResourceKey[] = ["cpu", "gpu", "ram", "storage", "network"];
const RESOURCE_LABELS: Record<ResourceKey, string> = {
  cpu: "CPU",
  gpu: "GPU",
  ram: "RAM",
  storage: "Storage",
  network: "Network",
};

async function fetchCarts(signal?: AbortSignal): Promise<DummyJsonCartsResponse> {
  const response = await fetch(COST_SOURCE_URL, { signal });

  if (!response.ok) {
    throw new Error("Unable to load allocation data.");
  }

  const payload = (await response.json()) as DummyJsonCartsResponse;

  if (!Array.isArray(payload.carts) || payload.carts.length === 0) {
    throw new Error("Allocation data was empty.");
  }

  return payload;
}

function letter(index: number) {
  return String.fromCharCode(65 + index);
}

function scaledSpend(value: number, quantity: number, multiplier: number) {
  return Math.round(Math.sqrt(Math.max(value, 1)) * multiplier + quantity * 42);
}

function resourceWeights(seed: number, quantity: number): ResourceBreakdown {
  const weights: ResourceBreakdown = {
    cpu: 34 + (seed % 4) * 2,
    gpu: 10 + (seed % 3) * 3,
    ram: 22 + (quantity % 5) * 2,
    storage: 12 + (seed % 5),
    network: 15 + (quantity % 4) * 2,
  };
  const totalWeight = RESOURCE_ORDER.reduce((sum, key) => sum + weights[key], 0);

  return RESOURCE_ORDER.reduce((normalized, key) => {
    normalized[key] = weights[key] / totalWeight;
    return normalized;
  }, {} as ResourceBreakdown);
}

function allocateResources(total: number, seed: number, quantity: number): ResourceBreakdown {
  const weights = resourceWeights(seed, quantity);
  const breakdown = RESOURCE_ORDER.reduce((result, key) => {
    result[key] = Math.round(total * weights[key]);
    return result;
  }, {} as ResourceBreakdown);
  const roundedTotal = RESOURCE_ORDER.reduce((sum, key) => sum + breakdown[key], 0);

  breakdown.network += total - roundedTotal;
  return breakdown;
}

function efficiency(total: number, discountedTotal: number) {
  if (total <= 0) {
    return 0;
  }

  return Math.round((1 - discountedTotal / total) * 100);
}

function cartToAllocationRow(cart: DummyJsonCart, index: number): AllocationRow {
  const total = scaledSpend(cart.discountedTotal, cart.totalQuantity, 94);

  return {
    id: `cluster-${cart.id}`,
    label: `Cluster ${letter(index)}`,
    detail: `${cart.totalProducts} services from cart ${cart.id}`,
    total,
    efficiency: efficiency(cart.total, cart.discountedTotal),
    quantity: cart.totalQuantity,
    breakdown: allocateResources(total, cart.id, cart.totalQuantity),
  };
}

function productToAllocationRow(
  product: DummyJsonProduct,
  index: number,
  parentId: number,
): AllocationRow {
  const total = scaledSpend(product.discountedTotal, product.quantity, 72);

  return {
    id: `pod-${parentId}-${product.id}`,
    label: `Pod ${letter(index)}`,
    detail: product.title,
    total,
    efficiency: efficiency(product.total, product.discountedTotal),
    quantity: product.quantity,
    breakdown: allocateResources(total, product.id, product.quantity),
  };
}

function buildMetrics(rows: AllocationRow[]): ResourceMetric[] {
  const totalSpend = rows.reduce((sum, row) => sum + row.total, 0);

  return RESOURCE_ORDER.map((key, index) => {
    const value = rows.reduce((sum, row) => sum + row.breakdown[key], 0);
    const share = totalSpend > 0 ? Math.round((value / totalSpend) * 100) : 0;
    const previousShare = Math.max(share - (index + 1) * 3, 1);

    return {
      key,
      label: RESOURCE_LABELS[key],
      value,
      share,
      changePercent: share - previousShare,
    };
  });
}

function buildSummary(rows: AllocationRow[]): AllocationSummary {
  const totalSpend = rows.reduce((sum, row) => sum + row.total, 0);
  const averageEfficiency =
    rows.length > 0
      ? Math.round(rows.reduce((sum, row) => sum + row.efficiency, 0) / rows.length)
      : 0;

  return {
    totalSpend,
    projectedSavings: Math.round(totalSpend * (averageEfficiency / 100)),
    averageEfficiency,
    activeWorkloads: rows.reduce((sum, row) => sum + row.quantity, 0),
  };
}

function transformCarts(response: DummyJsonCartsResponse): CostAllocationData {
  const clusterSources = response.carts.slice(0, 5).map((cart, index) => ({
    cart,
    row: cartToAllocationRow(cart, index),
  }));
  const sortedClusters = [...clusterSources].sort((left, right) => right.row.total - left.row.total);
  const primaryCluster = sortedClusters[0];
  const clusterRows = sortedClusters.map(({ row }, index) => ({
    ...row,
    label: `Cluster ${letter(index)}`,
  }));
  const podRows = primaryCluster.cart.products
    .slice(0, 5)
    .map((product, index) => productToAllocationRow(product, index, primaryCluster.cart.id))
    .sort((left, right) => right.total - left.total)
    .map((row, index) => ({
      ...row,
      label: `Pod ${letter(index)}`,
    }));
  const views: AllocationView[] = [
    {
      scope: "cluster",
      label: "Cluster",
      rows: clusterRows,
    },
    {
      scope: "pod",
      label: "Pod",
      parentLabel: "Cluster A",
      rows: podRows,
    },
  ];

  return {
    views,
    metrics: buildMetrics(clusterRows),
    summary: buildSummary(clusterRows),
    lastUpdated: new Date().toISOString(),
  };
}

export function useCostAllocationData() {
  const query = useQuery({
    queryKey: ["cost-allocation", "dummyjson-carts"],
    queryFn: ({ signal }) => fetchCarts(signal).then(transformCarts),
  });

  return {
    data: query.data,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error instanceof Error ? query.error : null,
    retry: query.refetch,
  };
}
