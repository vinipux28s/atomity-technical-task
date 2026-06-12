"use client";

import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { buildMetrics, useCostAllocationData } from "@/hooks/useCostAllocationData";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";
import type { AllocationLevel, AllocationRow } from "@/types/costAllocation";
import { AllocationPanel } from "./AllocationPanel";
import { AnimatedNumber } from "./AnimatedNumber";
import { AsyncState } from "./AsyncState";
import { MetricTiles } from "./MetricTiles";
import styles from "./CostOptimizationSection.module.css";

export function CostOptimizationSection() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const { data, error, isError, isLoading, retry } = useCostAllocationData();
  const summary = data?.summary;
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
  const activeMetrics = useMemo(
    () => (activeView ? buildMetrics(activeView.rows) : data?.metrics ?? []),
    [activeView, data?.metrics],
  );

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
            <p className={styles.eyebrow}>Atomity allocation engine</p>
            <h1 className={styles.title} id="cost-optimization-title">
              Trace every cloud dollar.
            </h1>
            <p className={styles.lead}>
              A live cost lens that groups spend by product category, drills into individual products,
              then exposes the product metrics behind the cost breakdown.
            </p>
            {summary ? (
              <div className={styles.summaryGrid} aria-label="Cost allocation summary">
                <SummaryCard
                  hint="Summed from product categories"
                  label="Tracked spend"
                  value={summary.totalSpend}
                  formatter={formatCurrency}
                />
                <SummaryCard
                  hint="Discount signal translated to savings"
                  label="Projected reclaim"
                  value={summary.projectedSavings}
                  formatter={formatCurrency}
                />
                <SummaryCard
                  hint="Average waste reduction signal"
                  label="Efficiency"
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
          {data && activeView ? (
            <div className={styles.dashboard}>
              <AllocationPanel
                breadcrumbs={breadcrumbs}
                onNavigate={handleNavigate}
                onRowSelect={handleRowSelect}
                projectedSavings={data.summary.projectedSavings}
                view={activeView}
              />
              <MetricTiles metrics={activeMetrics} />
            </div>
          ) : null}
        </div>
      </section>
    </MotionConfig>
  );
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
