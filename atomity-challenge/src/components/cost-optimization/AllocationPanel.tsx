"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { formatCurrency } from "@/lib/formatters";
import type { AllocationLevel, AllocationRow, AllocationView, DateRangeKey } from "@/types/costAllocation";
import { AllocationChart } from "./AllocationChart";
import { AllocationTable } from "./AllocationTable";
import styles from "./CostOptimizationSection.module.css";

type BreadcrumbItem = {
  label: string;
  level: AllocationLevel;
};

type AllocationPanelProps = {
  breadcrumbs: BreadcrumbItem[];
  dateRange: DateRangeKey;
  dateRangeOptions: Array<{
    ariaLabel: string;
    key: DateRangeKey;
    label: string;
  }>;
  onNavigate: (level: AllocationLevel) => void;
  onDateRangeChange: (range: DateRangeKey) => void;
  onRowSelect: (row: AllocationRow) => void;
  projectedSavings: number;
  view: AllocationView;
};

export function AllocationPanel({
  breadcrumbs,
  dateRange,
  dateRangeOptions,
  onNavigate,
  onDateRangeChange,
  onRowSelect,
  projectedSavings,
  view,
}: AllocationPanelProps) {
  const reducedMotion = useReducedMotion();
  const viewScope = `${view.level}-${view.parentId ?? "root"}`;
  const [highlightState, setHighlightState] = useState<{ rowId: string | null; scope: string }>({
    rowId: null,
    scope: viewScope,
  });
  const activeRowId = highlightState.scope === viewScope ? highlightState.rowId : null;
  const activeTotal = view.rows.reduce((sum, row) => sum + row.total, 0);
  const nextHint =
    view.level === "category"
      ? "Select a category column to inspect its products."
      : view.level === "product"
        ? "Select a product column to inspect mapped product metrics."
        : "Metric mapping is the lowest hierarchy level.";

  function handleHighlightChange(rowId: string | null) {
    setHighlightState({ rowId, scope: viewScope });
  }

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
          <div aria-label="Date range" className={styles.dateRangeGroup} role="group">
            {dateRangeOptions.map((option) => (
              <button
                aria-label={option.ariaLabel}
                aria-pressed={dateRange === option.key}
                className={`${styles.dateRangeButton} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`}
                key={option.key}
                onClick={() => onDateRangeChange(option.key)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onDateRangeChange(option.key);
                  }
                }}
                title={option.ariaLabel}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
          <nav aria-label="Allocation hierarchy" className={styles.breadcrumbs}>
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <span className={styles.breadcrumbItem} key={`${item.level}-${item.label}`}>
                  {index > 0 ? <span aria-hidden="true">/</span> : null}
                  {isLast ? (
                    <span aria-current="page" className={styles.breadcrumbCurrent}>
                      {item.label}
                    </span>
                  ) : (
                    <button
                      className={`${styles.breadcrumbButton} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`}
                      onClick={() => onNavigate(item.level)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onNavigate(item.level);
                        }
                      }}
                      type="button"
                    >
                      {item.label}
                    </button>
                  )}
                </span>
              );
            })}
          </nav>
        </div>
        <AllocationChart
          activeRowId={activeRowId}
          onHighlightChange={handleHighlightChange}
          onRowSelect={onRowSelect}
          projectedSavings={projectedSavings}
          view={view}
        />
        <AllocationTable
          activeRowId={activeRowId}
          onHighlightChange={handleHighlightChange}
          onRowSelect={onRowSelect}
          view={view}
        />
        <p className={styles.drillLabel} aria-live="polite">
          Showing {view.rows.length} {view.label.toLowerCase()} with {formatCurrency(activeTotal)} total
          value. {nextHint}
        </p>
      </motion.div>
    </div>
  );
}
