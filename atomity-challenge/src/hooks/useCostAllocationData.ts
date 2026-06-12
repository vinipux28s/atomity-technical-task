"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  AllocationRow,
  AllocationSummary,
  AllocationView,
  CostAllocationData,
  DummyJsonProduct,
  DummyJsonProductsResponse,
  ResourceBreakdown,
  ResourceKey,
  ResourceMetric,
} from "@/types/costAllocation";

const COST_SOURCE_URL =
  "https://dummyjson.com/products?limit=100&select=id,title,category,price,stock,weight,discountPercentage,rating,brand";
const RESOURCE_ORDER: ResourceKey[] = ["cpu", "ram", "storage"];
const RESOURCE_LABELS: Record<ResourceKey, string> = {
  cpu: "CPU",
  ram: "RAM",
  storage: "Storage",
};
const MAX_VISIBLE_CATEGORIES = 5;
const MAX_VISIBLE_PRODUCTS = 6;

async function fetchProducts(signal?: AbortSignal): Promise<DummyJsonProductsResponse> {
  const response = await fetch(COST_SOURCE_URL, { signal });

  if (!response.ok) {
    throw new Error("Unable to load product allocation data.");
  }

  const payload = (await response.json()) as DummyJsonProductsResponse;

  if (!Array.isArray(payload.products) || payload.products.length === 0) {
    throw new Error("Product allocation data was empty.");
  }

  return payload;
}

function titleCase(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function roundCurrency(value: number) {
  return Math.round(value);
}

function productBreakdown(product: DummyJsonProduct): ResourceBreakdown {
  return {
    cpu: roundCurrency(product.price),
    ram: product.weight,
    storage: product.stock,
  };
}

function emptyBreakdown(): ResourceBreakdown {
  return {
    cpu: 0,
    ram: 0,
    storage: 0,
  };
}

function sumBreakdown(products: DummyJsonProduct[]): ResourceBreakdown {
  return products.reduce((breakdown, product) => {
    const productCosts = productBreakdown(product);

    RESOURCE_ORDER.forEach((key) => {
      breakdown[key] += productCosts[key];
    });

    return breakdown;
  }, emptyBreakdown());
}

function productTotal(product: DummyJsonProduct) {
  return roundCurrency(product.price);
}

function categoryTotal(products: DummyJsonProduct[]) {
  return products.reduce((sum, product) => sum + productTotal(product), 0);
}

function categoryEfficiency(products: DummyJsonProduct[]) {
  if (products.length === 0) {
    return 0;
  }

  return Math.round(
    products.reduce((sum, product) => sum + product.discountPercentage, 0) / products.length,
  );
}

function categoryRow(category: string, products: DummyJsonProduct[]): AllocationRow {
  return {
    id: `category-${category}`,
    level: "category",
    label: titleCase(category),
    detail: `${products.length} products in category`,
    total: categoryTotal(products),
    efficiency: categoryEfficiency(products),
    quantity: products.length,
    breakdown: sumBreakdown(products),
    nextLevelId: category,
  };
}

function productRow(product: DummyJsonProduct): AllocationRow {
  return {
    id: `product-${product.id}`,
    level: "product",
    label: product.title,
    detail: product.brand ? `${product.brand} / ${titleCase(product.category)}` : titleCase(product.category),
    total: productTotal(product),
    efficiency: Math.round(product.discountPercentage),
    quantity: product.stock,
    breakdown: productBreakdown(product),
    nextLevelId: String(product.id),
  };
}

function metricRows(product: DummyJsonProduct): AllocationRow[] {
  const breakdown = productBreakdown(product);
  const metricDefinitions: Array<{
    detail: string;
    key: ResourceKey;
    label: string;
  }> = [
    {
      detail: `Mapped from product price: $${product.price}`,
      key: "cpu",
      label: "CPU cost",
    },
    {
      detail: `Mapped from product weight: ${product.weight}`,
      key: "ram",
      label: "RAM cost",
    },
    {
      detail: `Mapped from product stock: ${product.stock}`,
      key: "storage",
      label: "Storage cost",
    },
  ];

  return metricDefinitions.map((metric) => {
    const metricBreakdown = emptyBreakdown();
    metricBreakdown[metric.key] = breakdown[metric.key];

    return {
      id: `metric-${product.id}-${metric.key}`,
      level: "metric",
      label: metric.label,
      detail: metric.detail,
      total: breakdown[metric.key],
      efficiency: Math.round(product.rating * 20),
      quantity: 1,
      breakdown: metricBreakdown,
    };
  });
}

function groupByCategory(products: DummyJsonProduct[]) {
  return products.reduce<Record<string, DummyJsonProduct[]>>((groups, product) => {
    groups[product.category] = groups[product.category] ?? [];
    groups[product.category].push(product);
    return groups;
  }, {});
}

export function buildMetrics(rows: AllocationRow[]): ResourceMetric[] {
  const totalSpend = rows.reduce((sum, row) => sum + row.total, 0);

  return RESOURCE_ORDER.map((key, index) => {
    const value = rows.reduce((sum, row) => sum + row.breakdown[key], 0);
    const share = totalSpend > 0 ? Math.round((value / totalSpend) * 100) : 0;
    const previousShare = Math.max(share - (index + 1) * 4, 1);

    return {
      key,
      label: RESOURCE_LABELS[key],
      value,
      share,
      changePercent: Math.max(share - previousShare, 0),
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

function transformProducts(response: DummyJsonProductsResponse): CostAllocationData {
  const groupedProducts = groupByCategory(response.products);
  const categoryEntries = Object.entries(groupedProducts)
    .map(([category, products]) => ({
      category,
      products,
      row: categoryRow(category, products),
    }))
    .sort((left, right) => right.row.total - left.row.total)
    .slice(0, MAX_VISIBLE_CATEGORIES);
  const productViews: Record<string, AllocationView> = {};
  const metricViews: Record<string, AllocationView> = {};
  const categoryRows = categoryEntries.map((entry) => entry.row);

  categoryEntries.forEach((entry) => {
    const productRows = [...entry.products]
      .sort((left, right) => right.price - left.price)
      .slice(0, MAX_VISIBLE_PRODUCTS)
      .map(productRow);

    productViews[entry.category] = {
      level: "product",
      label: "Products",
      parentId: entry.category,
      parentLabel: titleCase(entry.category),
      rows: productRows,
    };

    productRows.forEach((row) => {
      const product = entry.products.find((candidate) => String(candidate.id) === row.nextLevelId);

      if (!product) {
        return;
      }

      metricViews[String(product.id)] = {
        level: "metric",
        label: "Metrics",
        parentId: String(product.id),
        parentLabel: product.title,
        rows: metricRows(product),
      };
    });
  });

  return {
    rootView: {
      level: "category",
      label: "Product Categories",
      rows: categoryRows,
    },
    productViews,
    metricViews,
    metrics: buildMetrics(categoryRows),
    summary: buildSummary(categoryRows),
    lastUpdated: new Date().toISOString(),
  };
}

export function useCostAllocationData() {
  const query = useQuery({
    queryKey: ["cost-allocation", "dummyjson-products"],
    queryFn: ({ signal }) => fetchProducts(signal).then(transformProducts),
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
