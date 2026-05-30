"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(""); setLoading(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.message || "Login failed"); setLoading(false); return; }
            router.push("/"); router.refresh();
        } catch {
            setError("Something went wrong. Please try again."); setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span className="logo-smart">Smart</span><span className="logo-price">Price</span>
                    </div>
                    <h1>Welcome back</h1>
                    <p>Sign in to track your deals</p>
                    <p className="auth-tagline">Track. Compare. Save.</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" type="email" placeholder="you@example.com"
                            value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" placeholder="••••••••"
                            value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <div className="form-options">
                        <label className="remember-me">
                            <input type="checkbox" defaultChecked />
                            <span>Remember me</span>
                        </label>
                        <a href="#" className="forgot-link">Forgot password?</a>
                    </div>
                    <button type="submit" className="auth-submit-btn" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="auth-divider"><span>or continue with</span></div>

                <button className="auth-google-btn" type="button">
                    <span>G</span> Continue with Google
                </button>

                <div className="auth-footer">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" className="auth-link">Sign up</Link>
                </div>
            </div>
        </div>
    );
}
