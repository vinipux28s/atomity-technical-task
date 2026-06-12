"use client";

import { motion } from "framer-motion";
import styles from "./CostOptimizationSection.module.css";

type AsyncStateProps =
  | {
      type: "loading";
    }
  | {
      error: string;
      onRetry: () => void;
      type: "error";
    };

export function AsyncState(props: AsyncStateProps) {
  if (props.type === "loading") {
    return (
      <motion.div
        aria-busy="true"
        aria-live="polite"
        className={styles.asyncPanel}
        initial={false}
      >
        <div className={styles.skeletonToolbar} />
        <div className={styles.skeletonChart} />
        <div className={styles.skeletonLine} />
        <div className={styles.skeletonLine} />
        <span className="sr-only">Loading cost allocation data</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      aria-live="assertive"
      className={styles.asyncPanel}
      initial={false}
    >
      <p className={styles.eyebrow}>Data source unavailable</p>
      <h2 className={styles.errorTitle}>Cost data did not load</h2>
      <p className={styles.errorText}>{props.error}</p>
      <button className={styles.retryButton} onClick={props.onRetry} type="button">
        Retry fetch
      </button>
    </motion.div>
  );
}
