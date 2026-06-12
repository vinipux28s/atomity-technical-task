import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { KeyboardEvent } from "react";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import type { AllocationRow, AllocationView, ResourceKey } from "@/types/costAllocation";
import styles from "./CostOptimizationSection.module.css";

const RESOURCE_COLUMNS: { key: ResourceKey; label: string }[] = [
  { key: "cpu", label: "CPU" },
  { key: "ram", label: "RAM" },
  { key: "storage", label: "Storage" },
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
        <AnimatePresence initial={false} mode="popLayout">
          <motion.tbody key={`${view.level}-${view.parentId ?? "root"}`} layout>
            {view.rows.map((row, index) => {
              const isActive = activeRowId === row.id;
              const isDrillable = Boolean(row.nextLevelId);

              return (
                <motion.tr
                  className={styles.dataRow}
                  data-drillable={isDrillable}
                  data-highlighted={isActive}
                  key={row.id}
                  layout
                  layoutId={`allocation-table-row-${index}`}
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
                    <motion.span className={styles.rowTitle} layout layoutId={`allocation-table-title-${index}`}>
                      {row.label}
                      <span className={styles.rowDetail}>{row.detail}</span>
                    </motion.span>
                  </td>
                  {RESOURCE_COLUMNS.map((resource) => (
                    <td key={resource.key}>{formatCurrency(row.breakdown[resource.key])}</td>
                  ))}
                  <td>{formatPercent(row.efficiency)}</td>
                  <td className={styles.tableTotal}>
                    <motion.span layout layoutId={`allocation-table-total-${index}`}>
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
        {view.rows.map((row) => (
          <article className={styles.mobileRow} key={row.id}>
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
                  {resource.label}: {formatCurrency(row.breakdown[resource.key], true)}
                </span>
              ))}
              <span>Signal: {formatPercent(row.efficiency)}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function handleRowKeyDown(
  event: KeyboardEvent<HTMLTableRowElement>,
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
