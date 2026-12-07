"use client";

import { useState } from "react";
import type { Chart } from "@/data/details";
import styles from "./SizeChart.module.css";

/** Measurements of a piece lying flat, centimetres or inches */
export function SizeChart({ chart, size, soldOut = [] }: { chart: Chart; size?: string | null; soldOut?: string[] }) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const show = (cm: number) => (unit === "cm" ? cm : Math.round((cm / 2.54) * 4) / 4);

  return (
    <div className={styles.chart}>
      <div className={styles.units} role="group" aria-label="Units">
        {(["cm", "in"] as const).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>
            {u === "cm" ? "Centimetres" : "Inches"}
          </button>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Size</th>
            {chart.columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chart.rows.map((r) => (
            <tr key={r.size} data-mine={r.size === size || undefined}>
              <th scope="row">
                {r.size}
                {soldOut.includes(r.size) && <span>sold out</span>}
              </th>
              {r.values.map((v, i) => (
                <td key={i}>{show(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>{chart.how}</p>
    </div>
  );
}
