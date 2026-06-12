"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import type { CSSProperties, KeyboardEvent } from "react";
import { formatCurrency } from "@/lib/formatters";
import type { AllocationRow, AllocationView } from "@/types/costAllocation";
import { AnimatedNumber } from "./AnimatedNumber";
import styles from "./CostOptimizationSection.module.css";

type AllocationChartProps = {
  activeRowId: string | null;
  onHighlightChange: (rowId: string | null) => void;
  onRowSelect: (row: AllocationRow) => void;
  projectedSavings: number;
  view: AllocationView;
};

export function AllocationChart({
  activeRowId,
  onHighlightChange,
  onRowSelect,
  projectedSavings,
  view,
}: AllocationChartProps) {
  const reducedMotion = useReducedMotion();
  const maxTotal = Math.max(...view.rows.map((row) => row.total), 1);
  const chartLabel = `${view.label} allocation chart. Highest spend is ${
    view.rows[0]?.label ?? "unavailable"
  }. ${view.level === "metric" ? "Metric columns are the lowest level." : "Select a column to drill down."}`;

  return (
    <div className={styles.chartWrap}>
      <div className={styles.chartHeader}>
        <p className={styles.drillLabel}>
          Aggregated by: <strong>{view.parentLabel ? `${view.parentLabel} / ${view.label}` : view.label}</strong>
        </p>
        <p className={styles.savingsTag}>
          <AnimatedNumber value={projectedSavings} formatter={(value) => formatCurrency(value, true)} /> reclaimable
        </p>
      </div>
      <LayoutGroup id="allocation-chart">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            aria-label={chartLabel}
            animate="visible"
            exit={{ opacity: 0 }}
            className={styles.chart}
            initial={reducedMotion ? false : "hidden"}
            key={`${view.level}-${view.parentId ?? "root"}`}
            layout
            role="group"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.05,
                },
              },
            }}
          >
            {view.rows.map((row, index) => {
              const barSize = Math.max((row.total / maxTotal) * 100, 8);
              const isActive = activeRowId === row.id;

              return (
                <motion.div
                  className={styles.barColumn}
                  data-highlighted={isActive}
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={row.id}
                  layout
                  layoutId={`allocation-bar-column-${row.id}`}
                >
                  <div className={styles.barTrack}>
                    <motion.div
                      aria-label={`${row.label} usage at ${formatCurrency(row.total)}`}
                      aria-valuemax={maxTotal}
                      aria-valuemin={0}
                      aria-valuenow={row.total}
                      className={styles.barMeter}
                      data-highlighted={isActive}
                      layout
                      layoutId={`allocation-bar-meter-${row.id}`}
                      role="progressbar"
                    >
                      <motion.button
                        aria-label={
                          row.nextLevelId
                            ? `Drill into ${row.label}`
                            : `${row.label}: ${formatCurrency(row.total)}`
                        }
                        className={`${styles.bar} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`}
                        data-highlighted={isActive}
                        disabled={!row.nextLevelId}
                        layout
                        layoutId={`allocation-bar-fill-${row.id}`}
                        onBlur={() => onHighlightChange(null)}
                        onClick={() => {
                          if (row.nextLevelId) {
                            onRowSelect(row);
                          }
                        }}
                        onFocus={() => onHighlightChange(row.id)}
                        onKeyDown={(event) => handleBarKeyDown(event, row, onRowSelect)}
                        onMouseEnter={() => onHighlightChange(row.id)}
                        onMouseLeave={() => onHighlightChange(null)}
                        style={{ "--bar-size": `${barSize}%`, blockSize: "var(--bar-size)" } as CSSProperties}
                        title={`${row.label}: ${formatCurrency(row.total)}`}
                        type="button"
                        variants={{
                          hidden: { opacity: 0, scaleY: 0.34, y: 18 },
                          visible: {
                            opacity: 1,
                            scaleY: 1,
                            y: 0,
                            transition: {
                              duration: 0.62,
                              ease: [0.22, 1, 0.36, 1],
                            },
                          },
                        }}
                      />
                    </motion.div>
                  </div>
                  <motion.span className={styles.barValue} layout layoutId={`allocation-bar-value-${row.id}`}>
                    {formatCurrency(row.total, true)}
                  </motion.span>
                  <motion.span className={styles.barLabel} layout layoutId={`allocation-bar-label-${row.id}`}>
                    {row.label}
                  </motion.span>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

function handleBarKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  row: AllocationRow,
  onRowSelect: (row: AllocationRow) => void,
) {
  if (!row.nextLevelId) {
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    onRowSelect(row);
  }
}
