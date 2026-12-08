"use client";

import { PieChart } from "echarts/charts";
import { TooltipComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { useEffect, useMemo, useRef } from "react";

echarts.use([PieChart, TooltipComponent, CanvasRenderer]);

export type CostSlice = { name: string; value: number; color: string };

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 });

/**
 * "Where the money goes" donut for the cost calculator, drawn with Apache
 * ECharts. The numbers already exist as accessible HTML beside it; the canvas
 * is decorative and re-renders only when the stack or plans change.
 */
export function CostBreakdownChart({ slices, total }: { slices: CostSlice[]; total: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  const option = useMemo(
    () => ({
      animationDuration: 550,
      animationEasing: "cubicOut" as const,
      tooltip: {
        trigger: "item" as const,
        backgroundColor: "#fffdf6",
        borderColor: "#14110d",
        borderWidth: 2,
        padding: [7, 10],
        textStyle: { color: "#14110d", fontSize: 12 },
        extraCssText: "border-radius:6px;box-shadow:3px 3px 0 #14110d;",
        valueFormatter: (value: unknown) => usd(Number(value)),
      },
      series: [
        {
          type: "pie" as const,
          radius: ["64%", "92%"],
          center: ["50%", "50%"],
          startAngle: 90,
          avoidLabelOverlap: true,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: { borderColor: "#14110d", borderWidth: 2 },
          emphasis: { scale: true, scaleSize: 4 },
          data: slices.map((slice) => ({
            name: slice.name,
            value: slice.value,
            itemStyle: { color: slice.color },
          })),
        },
      ],
    }),
    [slices],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const chart = echarts.init(host, undefined, { renderer: "canvas" });
    chart.setOption(option, { notMerge: true });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(host);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option]);

  return (
    <div className="mt-4">
      <div className="relative mx-auto h-[188px] w-full max-w-[240px]">
        <div
          ref={hostRef}
          role="img"
          aria-label={`Monthly cost split: ${slices.map((s) => `${s.name} ${usd(s.value)}`).join(", ")}.`}
          className="h-full w-full"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <p className="font-display text-2xl font-bold leading-none text-text">{usd(total)}</p>
          <p className="label mt-1.5 text-[0.5625rem] text-muted">base / month</p>
        </div>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t-2 border-line pt-3">
        {slices.map((slice) => (
          <li key={slice.name} className="flex min-w-0 items-center gap-1.5 text-[0.6875rem]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-text" style={{ background: slice.color }} aria-hidden="true" />
            <span className="truncate text-muted">{slice.name}</span>
            <span className="ml-auto shrink-0 font-semibold tabular-nums">{usd(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
