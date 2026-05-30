"use client";

import { useState } from "react";

interface PriceAlertFormProps {
    productId: string;
    currentBestPrice?: number;
}

export default function PriceAlertForm({ productId, currentBestPrice }: PriceAlertFormProps) {
    const [email, setEmail] = useState("");
    const [targetPrice, setTargetPrice] = useState(
        currentBestPrice ? Math.round(currentBestPrice * 0.9) : 0
    );
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("loading");

        try {
            const res = await fetch("/api/alerts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, productId, targetPrice }),
            });

            const data = await res.json();

            if (res.ok) {
                setStatus("success");
                setMessage(data.message);
            } else {
                setStatus("error");
                setMessage(data.message || "Something went wrong");
            }
        } catch {
            setStatus("error");
            setMessage("Failed to create alert. Please try again.");
        }
    };

    return (
        <div className="price-alert-card">
            <div>
                <h2>🔔 Set a Price Alert</h2>
                <p>Get notified when this product drops below your target price.</p>
                {status === "success" && (
                    <p style={{ color: "var(--color-success)", fontWeight: 600, marginTop: 8 }}>
                        ✓ {message}
                    </p>
                )}
                {status === "error" && (
                    <p style={{ color: "#EF4444", fontWeight: 600, marginTop: 8 }}>
                        ✗ {message}
                    </p>
                )}
            </div>
            <form className="alert-form" onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="number"
                    placeholder="Target ₹"
                    value={targetPrice || ""}
                    onChange={(e) => setTargetPrice(Number(e.target.value))}
                    required
                    min={1}
                />
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={status === "loading"}
                >
                    {status === "loading" ? "Setting..." : "Notify Me"}
                </button>
            </form>
        </div>
    );
}
