"use client";

import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { buildSummary, useCostAllocationData } from "@/hooks/useCostAllocationData";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";
import type {
  AllocationLevel,
  AllocationRow,
  AllocationView,
  DateRangeKey,
  ResourceBreakdown,
} from "@/types/costAllocation";
import { AllocationPanel } from "./AllocationPanel";
import { AnimatedNumber } from "./AnimatedNumber";
import { AsyncState } from "./AsyncState";
import styles from "./CostOptimizationSection.module.css";
import { useTheme } from "@/providers/ThemeProvider";

const DATE_RANGE_OPTIONS: Array<{
  ariaLabel: string;
  key: DateRangeKey;
  label: string;
  multiplier: number;
}> = [
  { ariaLabel: "Show last 7 days", key: "7d", label: "7D", multiplier: 7 / 30 },
  { ariaLabel: "Show last 30 days", key: "30d", label: "30D", multiplier: 1 },
  { ariaLabel: "Show last 90 days", key: "90d", label: "90D", multiplier: 3 },
];

export function CostOptimizationSection() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const reducedMotion = useReducedMotion();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { data, error, isError, isLoading, retry } = useCostAllocationData();
  const selectedRange =
    DATE_RANGE_OPTIONS.find((option) => option.key === dateRange) ?? DATE_RANGE_OPTIONS[1];
  const activeView = useMemo(() => {
    if (!data) {
      return null;
    }

    if (selectedProductId && data.metricViews[selectedProductId]) {
      return data.metricViews[selectedProductId];
    }

    if (selectedCategoryId && data.productViews[selectedCategoryId]) {
      return data.productViews[selectedCategoryId];
    }

    return data.rootView;
  }, [data, selectedCategoryId, selectedProductId]);
  const displayedView = useMemo(
    () => (activeView ? scaleAllocationView(activeView, selectedRange.multiplier) : null),
    [activeView, selectedRange.multiplier],
  );
  const summary = useMemo(
    () =>
      data ? buildSummary(scaleAllocationView(data.rootView, selectedRange.multiplier).rows) : undefined,
    [data, selectedRange.multiplier],
  );
  const activeSummary = useMemo(
    () => (displayedView ? buildSummary(displayedView.rows) : null),
    [displayedView],
  );
  const breadcrumbs = useMemo(() => {
    if (!data || !activeView) {
      return [];
    }

    const items: Array<{ label: string; level: AllocationLevel }> = [
      { label: "Product Categories", level: "category" },
    ];

    if (selectedCategoryId && data.productViews[selectedCategoryId]) {
      items.push({
        label: data.productViews[selectedCategoryId].parentLabel ?? "Products",
        level: "product",
      });
    }

    if (selectedProductId && data.metricViews[selectedProductId]) {
      items.push({
        label: data.metricViews[selectedProductId].parentLabel ?? "Metrics",
        level: "metric",
      });
    }

    return items;
  }, [activeView, data, selectedCategoryId, selectedProductId]);

  function handleRowSelect(row: AllocationRow) {
    if (row.level === "category" && row.nextLevelId) {
      setSelectedCategoryId(row.nextLevelId);
      setSelectedProductId(null);
      return;
    }

    if (row.level === "product" && row.nextLevelId) {
      setSelectedProductId(row.nextLevelId);
    }
  }

  function handleNavigate(level: AllocationLevel) {
    if (level === "category") {
      setSelectedCategoryId(null);
      setSelectedProductId(null);
      return;
    }

    if (level === "product") {
      setSelectedProductId(null);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="cost-optimization-title"
        className={`${styles.feature} min-h-screen px-[var(--space-page)] py-16 sm:py-20`}
      >
        <div className={styles.shell}>
          <motion.div
            className={styles.copy}
            initial={false}
            viewport={{ amount: 0.3, once: true }}
            whileInView={reducedMotion ? undefined : { opacity: 1, transition: { duration: 0.6 }, x: 0 }}
          >
            <p className={styles.eyebrow}>Atomity retail dashboard</p>
            <div className={styles.copyHeader}>
              <h1 className={styles.title} id="cost-optimization-title">
                Track your inventory.
              </h1>
              <button
                aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
                className={styles.themeToggle}
                onClick={toggleTheme}
                type="button"
              >
                <span className={styles.themeToggleLabel}>
                  {resolvedTheme === "dark" ? "Dark" : "Light"}
                </span>
                <span aria-hidden="true" className={styles.themeToggleIcon}>
                  {resolvedTheme === "dark" ? "☾" : "☀"}
                </span>
              </button>
            </div>
            <p className={styles.lead}>
              A live retail lens that groups inventory by product category, drills into individual products,
              then exposes the product metrics behind them.
            </p>
            {summary ? (
              <div className={styles.summaryGrid} aria-label="Inventory allocation summary">
                <SummaryCard
                  hint="Summed total values"
                  label="Tracked value"
                  value={summary.totalSpend}
                  formatter={formatCurrency}
                />
                <SummaryCard
                  hint="Projected discount loss"
                  label="Potential discount loss"
                  value={summary.projectedSavings}
                  formatter={formatCurrency}
                />
                <SummaryCard
                  hint="Average discount percentage"
                  label="Avg. discount"
                  value={summary.averageEfficiency}
                  formatter={formatPercent}
                />
                <SummaryCard
                  hint="Products in selected categories"
                  label="Products tracked"
                  value={summary.activeWorkloads}
                  formatter={formatNumber}
                />
              </div>
            ) : null}
          </motion.div>

          {isLoading ? <AsyncState type="loading" /> : null}
          {isError ? (
            <AsyncState
              error={error?.message ?? "The public API returned an unexpected response."}
              onRetry={() => void retry()}
              type="error"
            />
          ) : null}
          {data && displayedView ? (
            <div className={styles.dashboard}>
              <AllocationPanel
                breadcrumbs={breadcrumbs}
                dateRange={dateRange}
                dateRangeOptions={DATE_RANGE_OPTIONS}
                onNavigate={handleNavigate}
                onDateRangeChange={setDateRange}
                onRowSelect={handleRowSelect}
                projectedSavings={activeSummary?.projectedSavings ?? 0}
                view={displayedView}
              />
            </div>
          ) : null}
        </div>
      </section>
    </MotionConfig>
  );
}

function scaleAllocationView(view: AllocationView, multiplier: number): AllocationView {
  return {
    ...view,
    rows: view.rows.map((row) => ({
      ...row,
      breakdown: scaleBreakdown(row.breakdown, multiplier),
      total: scaleCost(row.total, multiplier),
    })),
  };
}

function scaleBreakdown(breakdown: ResourceBreakdown, multiplier: number): ResourceBreakdown {
  return {
    price: scaleCost(breakdown.price, multiplier),
    weight: scaleCost(breakdown.weight, multiplier),
    stock: scaleCost(breakdown.stock, multiplier),
  };
}

function scaleCost(value: number, multiplier: number) {
  return Math.max(0, Math.round(value * multiplier));
}

type SummaryCardProps = {
  formatter: (value: number) => string;
  hint: string;
  label: string;
  value: number;
};

function SummaryCard({ formatter, hint, label, value }: SummaryCardProps) {
  return (
    <motion.article
      className={styles.summaryCard}
      initial={{ opacity: 0, y: 18 }}
      viewport={{ amount: 0.45, once: true }}
      whileInView={{
        opacity: 1,
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
        y: 0,
      }}
    >
      <span className={styles.summaryLabel}>{label}</span>
      <strong className={styles.summaryValue}>
        <AnimatedNumber formatter={formatter} value={value} />
      </strong>
      <span className={styles.summaryHint}>{hint}</span>
    </motion.article>
  );
}
