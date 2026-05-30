"use client";

import { useEffect, useRef, useState } from "react";
import type { PriceHistoryWithRetailer } from "@/types";

const RETAILER_COLORS: Record<string, string> = {
    amazon: "#FF9900",
    flipkart: "#2874F0",
    croma: "#16A34A",
    "reliance-digital": "#8B5CF6",
    "vijay-sales": "#F59E0B",
    "tata-cliq": "#EF4444",
};

interface PriceChartProps {
    productId: string;
}

export default function PriceChart({ productId }: PriceChartProps) {
    const [history, setHistory] = useState<PriceHistoryWithRetailer[]>([]);
    const [loading, setLoading] = useState(true);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chartRef = useRef<any>(null);

    useEffect(() => {
        fetch(`/api/prices/${productId}`)
            .then((res) => res.json())
            .then((data) => {
                setHistory(data.history || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [productId]);

    useEffect(() => {
        if (loading || history.length === 0 || !canvasRef.current) return;

        import("chart.js").then(({
            Chart,
            CategoryScale,
            LinearScale,
            PointElement,
            LineElement,
            Title,
            Tooltip,
            Legend,
            Filler,
        }) => {
            Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

            if (chartRef.current) {
                chartRef.current.destroy();
            }

            // Group by retailer
            const retailerGroups: Record<string, { name: string; slug: string; data: { date: string; amount: number }[] }> = {};
            history.forEach((h) => {
                const slug = h.retailer.slug;
                if (!retailerGroups[slug]) {
                    retailerGroups[slug] = { name: h.retailer.name, slug, data: [] };
                }
                retailerGroups[slug].data.push({
                    date: new Date(h.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
                    amount: h.amount,
                });
            });

            const allDates = [...new Set(history.map((h) =>
                new Date(h.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
            ))];

            const datasets = Object.values(retailerGroups).map((group) => ({
                label: group.name,
                data: allDates.map((date) => {
                    const entry = group.data.find((d) => d.date === date);
                    return entry ? entry.amount : null;
                }),
                borderColor: RETAILER_COLORS[group.slug] || "#999",
                backgroundColor: `${RETAILER_COLORS[group.slug] || "#999"}20`,
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.4,
                fill: false,
                spanGaps: true,
            }));

            chartRef.current = new Chart(canvasRef.current!, {
                type: "line",
                data: { labels: allDates, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: "index" as const, intersect: false },
                    plugins: {
                        legend: {
                            position: "bottom" as const,
                            labels: { usePointStyle: true, padding: 20, font: { family: "Inter", size: 12 } },
                        },
                        tooltip: {
                            backgroundColor: "#1A1A1A",
                            titleFont: { family: "Inter", size: 13 },
                            bodyFont: { family: "Inter", size: 12 },
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: {
                                label: function (context: { dataset: { label?: string }; parsed: { y: number | null } }) {
                                    const val = context.parsed.y;
                                    if (val === null) return "";
                                    return `${context.dataset.label}: ₹${val.toLocaleString("en-IN")}`;
                                },
                            },
                        },
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: { maxTicksLimit: 8, font: { family: "Inter", size: 11 }, color: "#6B6B6B" },
                        },
                        y: {
                            grid: { color: "rgba(0,0,0,0.05)" },
                            ticks: {
                                font: { family: "Inter", size: 11 },
                                color: "#6B6B6B",
                                callback: function (value: number | string) {
                                    const num = typeof value === "string" ? parseFloat(value) : value;
                                    return `₹${(num / 1000).toFixed(1)}K`;
                                },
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
    }, [loading, history]);

    if (loading) {
        return (
            <div className="price-history-section">
                <div className="chart-card">
                    <h2>Price History (Last 90 Days)</h2>
                    <div className="chart-container" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p style={{ color: "var(--color-text-secondary)" }}>Loading chart...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (history.length === 0) {
        return (
            <div className="price-history-section">
                <div className="chart-card">
                    <h2>Price History (Last 90 Days)</h2>
                    <div className="chart-container" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <p style={{ color: "var(--color-text-secondary)" }}>No price history available yet.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="price-history-section">
            <div className="chart-card">
                <h2>Price History (Last 90 Days)</h2>
                <div className="chart-container">
                    <canvas ref={canvasRef} />
                </div>
            </div>
        </div>
    );
}
