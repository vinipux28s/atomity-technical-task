import { formatCurrency, formatPercent } from "@/lib/formatters";
import type { AllocationView, ResourceKey } from "@/types/costAllocation";
import styles from "./CostOptimizationSection.module.css";

const RESOURCE_COLUMNS: { key: ResourceKey; label: string }[] = [
  { key: "cpu", label: "CPU" },
  { key: "gpu", label: "GPU" },
  { key: "ram", label: "RAM" },
  { key: "storage", label: "Storage" },
  { key: "network", label: "Network" },
];

type AllocationTableProps = {
  view: AllocationView;
};

export function AllocationTable({ view }: AllocationTableProps) {
  return (
    <>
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
            <th scope="col">Efficiency</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.id}>
              <td>
                <span className={styles.rowTitle}>
                  {row.label}
                  <span className={styles.rowDetail}>{row.detail}</span>
                </span>
              </td>
              {RESOURCE_COLUMNS.map((resource) => (
                <td key={resource.key}>{formatCurrency(row.breakdown[resource.key])}</td>
              ))}
              <td>{formatPercent(row.efficiency)}</td>
              <td className={styles.tableTotal}>{formatCurrency(row.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
              <span>Efficiency: {formatPercent(row.efficiency)}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
