import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { KeyboardEvent } from "react";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/formatters";
import type { AllocationRow, AllocationView, ResourceKey } from "@/types/costAllocation";
import styles from "./CostOptimizationSection.module.css";

const RESOURCE_COLUMNS: { key: ResourceKey; label: string; isCurrency: boolean }[] = [
  { key: "price", label: "Price", isCurrency: true },
  { key: "weight", label: "Weight", isCurrency: false },
  { key: "stock", label: "Stock", isCurrency: false },
];

type AllocationTableProps = {
  activeRowId: string | null;
  onHighlightChange: (rowId: string | null) => void;
  onRowSelect: (row: AllocationRow) => void;
  view: AllocationView;
};

export function AllocationTable({ activeRowId, onHighlightChange, onRowSelect, view }: AllocationTableProps) {
  return (
    <>
      <LayoutGroup id="allocation-table">
        <table className={styles.dataTable}>
        <caption className="sr-only">{view.label} spend allocation by resource category</caption>
        <thead>
          <tr>
            <th scope="col">{view.label}</th>
            {RESOURCE_COLUMNS.map((resource) => (
              <th key={resource.key} scope="col">
                {resource.label}
              </th>
            ))}
            <th scope="col">Signal</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <AnimatePresence initial={false} mode="wait">
          <motion.tbody 
            key={`${view.level}-${view.parentId ?? "root"}`} 
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {view.rows.map((row, index) => {
              const isActive = activeRowId === row.id;
              const isDrillable = Boolean(row.nextLevelId);

              return (
                <motion.tr
                  className={`${styles.dataRow} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`}
                  data-drillable={isDrillable}
                  data-highlighted={isActive}
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={row.id}
                  layout
                  layoutId={`allocation-table-row-${row.id}`}
                  onBlur={() => onHighlightChange(null)}
                  onClick={() => {
                    if (isDrillable) {
                      onRowSelect(row);
                    }
                  }}
                  onFocus={() => onHighlightChange(row.id)}
                  onKeyDown={(event) => handleRowKeyDown(event, row, onRowSelect)}
                  onMouseEnter={() => onHighlightChange(row.id)}
                  onMouseLeave={() => onHighlightChange(null)}
                  role={isDrillable ? "button" : undefined}
                  tabIndex={isDrillable ? 0 : undefined}
                >
                  <td>
                    <motion.span className={styles.rowTitle} layout layoutId={`allocation-table-title-${row.id}`}>
                      {row.label}
                      <span className={styles.rowDetail}>{row.detail}</span>
                    </motion.span>
                  </td>
                  {RESOURCE_COLUMNS.map((resource) => (
                    <td key={resource.key}>
                      {resource.isCurrency
                        ? formatCurrency(row.breakdown[resource.key])
                        : formatNumber(row.breakdown[resource.key])}
                    </td>
                  ))}
                  <td>{formatPercent(row.efficiency)}</td>
                  <td className={styles.tableTotal}>
                    <motion.span layout layoutId={`allocation-table-total-${row.id}`}>
                      {formatCurrency(row.total)}
                    </motion.span>
                  </td>
                </motion.tr>
              );
            })}
          </motion.tbody>
        </AnimatePresence>
        </table>
      </LayoutGroup>
      <div className={styles.mobileCards} aria-label={`${view.label} allocation cards`}>
        {view.rows.map((row) => {
          const isActive = activeRowId === row.id;
          const isDrillable = Boolean(row.nextLevelId);

          return (
            <article 
              className={`${styles.mobileRow} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`} 
              key={row.id}
              data-drillable={isDrillable}
              data-highlighted={isActive}
              onBlur={() => onHighlightChange(null)}
              onClick={() => {
                if (isDrillable) {
                  onRowSelect(row);
                }
              }}
              onFocus={() => onHighlightChange(row.id)}
              onKeyDown={(event) => handleRowKeyDown(event, row, onRowSelect)}
              onMouseEnter={() => onHighlightChange(row.id)}
              onMouseLeave={() => onHighlightChange(null)}
              role={isDrillable ? "button" : undefined}
              tabIndex={isDrillable ? 0 : undefined}
            >
              <div className={styles.mobileRowHeader}>
              <span className={styles.rowTitle}>
                {row.label}
                <span className={styles.rowDetail}>{row.detail}</span>
              </span>
              <strong className={styles.tableTotal}>{formatCurrency(row.total)}</strong>
            </div>
            <div className={styles.mobileBreakdown}>
              {RESOURCE_COLUMNS.map((resource) => (
                <span key={resource.key}>
                  {resource.label}:{" "}
                  {resource.isCurrency
                    ? formatCurrency(row.breakdown[resource.key], true)
                    : formatNumber(row.breakdown[resource.key])}
                </span>
              ))}
              <span>Signal: {formatPercent(row.efficiency)}</span>
            </div>
          </article>
        );
        })}
      </div>
    </>
  );
}

function handleRowKeyDown(
  event: KeyboardEvent<HTMLElement>,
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
