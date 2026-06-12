"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import type { ResourceMetric } from "@/types/costAllocation";
import { AnimatedNumber } from "./AnimatedNumber";
import styles from "./CostOptimizationSection.module.css";

const ICON_LABELS: Record<string, string> = {
  CPU: "CPU",
  GPU: "GPU",
  Network: "NW",
  RAM: "RAM",
  Storage: "ST",
};

type MetricTilesProps = {
  metrics: ResourceMetric[];
};

export function MetricTiles({ metrics }: MetricTilesProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={styles.metricsGrid}
      initial={reducedMotion ? false : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      viewport={{ amount: 0.4, once: true }}
      whileInView="visible"
    >
      {metrics.map((metric) => (
        <motion.article
          className={styles.metricCard}
          key={metric.key}
          variants={{
            hidden: { opacity: 0, y: 18 },
            visible: {
              opacity: 1,
              y: 0,
              transition: {
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
        >
          <span aria-hidden="true" className={styles.metricIcon}>
            {ICON_LABELS[metric.label]}
          </span>
          <div>
            <h3 className={styles.metricLabel}>{metric.label}</h3>
            <p className={styles.metricValue}>
              <AnimatedNumber value={metric.value} formatter={(value) => formatCurrency(value, true)} />
            </p>
          </div>
          <div className={styles.meterTrack} aria-hidden="true">
            <motion.div
              className={styles.meterFill}
              initial={reducedMotion ? false : { inlineSize: 0 }}
              style={{ inlineSize: `${Math.max(metric.share, 4)}%` } as CSSProperties}
              whileInView={{ inlineSize: `${Math.max(metric.share, 4)}%` }}
              viewport={{ amount: 0.4, once: true }}
            />
          </div>
          <p className={styles.metricMeta}>
            <span>{formatPercent(metric.share)} of spend</span>
            <span aria-hidden="true">/</span>
            <span>+{formatPercent(metric.changePercent)} trend</span>
          </p>
        </motion.article>
      ))}
    </motion.div>
  );
}
