"use client";

import { useEffect, useRef, useState } from "react";
import type { PriceWithRetailer } from "@/types";
import { formatPrice } from "@/lib/utils";

const RETAILER_COLORS: Record<string, string> = {
    amazon: "#FF9900",
    flipkart: "#2874F0",
    croma: "#16A34A",
    "reliance-digital": "#8B5CF6",
    "vijay-sales": "#F59E0B",
    "tata-cliq": "#EF4444",
};

interface PriceComparisonChartProps {
    prices: PriceWithRetailer[];
}

export default function PriceComparisonChart({ prices }: PriceComparisonChartProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chartRef = useRef<any>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted || !canvasRef.current || prices.length === 0) return;

        // Dynamically import Chart.js only on the client
        import("chart.js").then(({ Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend }) => {
            Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

            // Destroy previous chart instance if it exists
            if (chartRef.current) {
                chartRef.current.destroy();
            }

            const sortedPrices = [...prices].sort((a, b) => a.amount - b.amount);
            const labels = sortedPrices.map((p) => p.retailer.name);
            const amounts = sortedPrices.map((p) => p.amount);
            const colors = sortedPrices.map((p) => RETAILER_COLORS[p.retailer.slug] || "#6366f1");

            chartRef.current = new Chart(canvasRef.current!, {
                type: "bar",
                data: {
                    labels,
                    datasets: [
                        {
                            label: "Current Price (₹)",
                            data: amounts,
                            backgroundColor: colors.map((c) => c + "CC"),
                            borderColor: colors,
                            borderWidth: 2,
                            borderRadius: 8,
                            barPercentage: 0.6,
                        },
                    ],
                },
                options: {
                    indexAxis: "y" as const,
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: "#1A1A1A",
                            titleFont: { family: "Inter", size: 13 },
                            bodyFont: { family: "Inter", size: 12 },
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: {
                                label: function (context: { parsed: { x: number } }) {
                                    return `₹${context.parsed.x.toLocaleString("en-IN")}`;
                                },
                            },
                        },
                    },
                    scales: {
                        x: {
                            grid: { color: "rgba(0,0,0,0.05)" },
                            ticks: {
                                font: { family: "Inter", size: 11 },
                                color: "#6B6B6B",
                                callback: function (value: number | string) {
                                    const num = typeof value === "string" ? parseFloat(value) : value;
                                    return `₹${(num / 1000).toFixed(0)}K`;
                                },
                            },
                        },
                        y: {
                            grid: { display: false },
                            ticks: {
                                font: { family: "Inter", size: 13, weight: "bold" as const },
                                color: "#333",
                            },
                        },
                    },
                },
            });
        });

        return () => {
            if (chartRef.current) {
                chartRef.current.destroy();
                chartRef.current = null;
            }
        };
    }, [mounted, prices]);

    if (!mounted || prices.length === 0) return null;

    const sortedPrices = [...prices].sort((a, b) => a.amount - b.amount);
    const amounts = sortedPrices.map((p) => p.amount);
    const lowestPrice = amounts[0] ?? 0;

    return (
        <div className="price-bar-chart-section">
            <div className="chart-card">
                <div className="chart-card-header">
                    <h2>Price Comparison</h2>
                    <span className="savings-badge">
                        Save up to {formatPrice(Math.max(...amounts) - lowestPrice)}
                    </span>
                </div>
                <div className="bar-chart-container">
                    <canvas ref={canvasRef} />
                </div>
                <div className="chart-legend-custom">
                    {sortedPrices.map((p, i) => (
                        <div key={p.id} className={`legend-item ${i === 0 ? "best" : ""}`}>
                            <span
                                className="legend-dot"
                                style={{ background: RETAILER_COLORS[p.retailer.slug] || "#6366f1" }}
                            />
                            <span className="legend-name">{p.retailer.name}</span>
                            <span className="legend-price">{formatPrice(p.amount)}</span>
                            {i === 0 && <span className="legend-best-tag">CHEAPEST</span>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
