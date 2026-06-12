"use client";

import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useCostAllocationData } from "@/hooks/useCostAllocationData";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";
import type { AllocationScope } from "@/types/costAllocation";
import { AllocationPanel } from "./AllocationPanel";
import { AnimatedNumber } from "./AnimatedNumber";
import { AsyncState } from "./AsyncState";
import { MetricTiles } from "./MetricTiles";
import styles from "./CostOptimizationSection.module.css";

export function CostOptimizationSection() {
  const [activeScope, setActiveScope] = useState<AllocationScope>("cluster");
  const reducedMotion = useReducedMotion();
  const { data, error, isError, isLoading, retry } = useCostAllocationData();
  const summary = data?.summary;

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
              A live cost lens that groups spend by cluster, then drills into the workload layer where
              optimization work actually starts.
            </p>
            {summary ? (
              <div className={styles.summaryGrid} aria-label="Cost allocation summary">
                <SummaryCard
                  hint="Allocated from API cart totals"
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
                  hint="Quantity-weighted workloads"
                  label="Active workloads"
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
          {data ? (
            <div className={styles.dashboard}>
              <AllocationPanel
                activeScope={activeScope}
                projectedSavings={data.summary.projectedSavings}
                setActiveScope={setActiveScope}
                views={data.views}
              />
              <MetricTiles metrics={data.metrics} />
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
