"use client";

import { motion, useReducedMotion } from "framer-motion";
import { formatCurrency } from "@/lib/formatters";
import type { AllocationScope, AllocationView } from "@/types/costAllocation";
import { AllocationChart } from "./AllocationChart";
import { AllocationTable } from "./AllocationTable";
import styles from "./CostOptimizationSection.module.css";

type AllocationPanelProps = {
  activeScope: AllocationScope;
  projectedSavings: number;
  setActiveScope: (scope: AllocationScope) => void;
  views: AllocationView[];
};

export function AllocationPanel({
  activeScope,
  projectedSavings,
  setActiveScope,
  views,
}: AllocationPanelProps) {
  const reducedMotion = useReducedMotion();
  const activeView = views.find((view) => view.scope === activeScope) ?? views[0];
  const activeTotal = activeView.rows.reduce((sum, row) => sum + row.total, 0);

  return (
    <div className={styles.panelShell}>
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                opacity: 1,
                scale: 1,
                transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
                y: 0,
              }
        }
        className={styles.panel}
        initial={reducedMotion ? false : { opacity: 0, y: 34, scale: 0.98 }}
      >
        <div className={styles.toolbar}>
          <div className={styles.pill}>Last 30 Days</div>
          <div aria-label="Allocation grouping" className={styles.viewTabs} role="tablist">
            {views.map((view) => (
              <button
                aria-selected={view.scope === activeScope}
                className={styles.tabButton}
                key={view.scope}
                onClick={() => setActiveScope(view.scope)}
                role="tab"
                type="button"
              >
                {view.label}
              </button>
            ))}
          </div>
        </div>
        <AllocationChart projectedSavings={projectedSavings} view={activeView} />
        <AllocationTable view={activeView} />
        <p className={styles.drillLabel} aria-live="polite">
          Showing {activeView.rows.length} {activeView.label.toLowerCase()} groups with{" "}
          {formatCurrency(activeTotal)} allocated spend.
        </p>
      </motion.div>
    </div>
  );
}
