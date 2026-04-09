import React, { useMemo } from "react";
import Plot from "react-plotly.js";

export default function EfuSankey({ data }) {
  const sankeyData = useMemo(() => {
    const total = Number(data?.totalEFU ?? data?.totalEfu ?? 0);
    if (!data || total <= 0) {
      return null;
    }

    const maintenance = Number(data?.maintenanceEFU ?? data?.maintenanceEfu ?? data?.maintenance ?? 0);
    const flrPercent = Number(data?.flr ?? 0);
    const flrValue = Math.max(0, total * (flrPercent > 1 ? flrPercent / 100 : flrPercent));
    const useful = Math.max(0, total - maintenance - flrValue);

    return {
      type: "sankey",
      node: {
        pad: 15,
        thickness: 20,
        line: { color: "#00d9ff", width: 1 },
        color: ["#00d9ff", "#ffaa00", "#00ff88", "#ff3366"],
        label: ["Total EFU Input", "Metabolic Maintenance", "Useful Output", "Frictional Loss (FLR)"],
      },
      link: {
        source: [0, 0, 0],
        target: [1, 2, 3],
        value: [maintenance, useful, flrValue],
        color: ["#ffaa0044", "#00ff8844", "#ff336644"],
      },
    };
  }, [data]);

  if (!sankeyData) {
    return null;
  }

  return (
    <Plot
      data={[sankeyData]}
      layout={{
        title: false,
        font: { color: "#e0e6ff", family: "monospace", size: 11 },
        plot_bgcolor: "transparent",
        paper_bgcolor: "transparent",
        margin: { l: 0, r: 0, t: 0, b: 0 },
        height: 260,
      }}
      config={{ responsive: true, displayModeBar: false }}
      style={{ width: "100%", height: "100%" }}
      useResizeHandler
    />
  );
}
