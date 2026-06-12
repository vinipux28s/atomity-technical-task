"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";
import { formatCurrency } from "@/lib/formatters";
import type { AllocationView } from "@/types/costAllocation";
import { AnimatedNumber } from "./AnimatedNumber";
import styles from "./CostOptimizationSection.module.css";

type AllocationChartProps = {
  projectedSavings: number;
  view: AllocationView;
};

export function AllocationChart({ projectedSavings, view }: AllocationChartProps) {
  const reducedMotion = useReducedMotion();
  const maxTotal = Math.max(...view.rows.map((row) => row.total), 1);
  const chartLabel = `${view.label} allocation chart. Highest spend is ${
    view.rows[0]?.label ?? "unavailable"
  }.`;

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
      <motion.div
        aria-label={chartLabel}
        className={styles.chart}
        initial={reducedMotion ? false : "hidden"}
        role="img"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.08,
            },
          },
        }}
        viewport={{ amount: 0.35, once: true }}
        whileInView="visible"
      >
        {view.rows.map((row) => {
          const barSize = Math.max((row.total / maxTotal) * 100, 8);

          return (
            <div className={styles.barColumn} key={row.id}>
              <div className={styles.barTrack}>
                <motion.div
                  className={styles.bar}
                  style={{ "--bar-size": `${barSize}%`, blockSize: "var(--bar-size)" } as CSSProperties}
                  title={`${row.label}: ${formatCurrency(row.total)}`}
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
              </div>
              <span className={styles.barValue}>{formatCurrency(row.total, true)}</span>
              <span className={styles.barLabel}>{row.label}</span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
