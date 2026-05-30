"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AuthUser { id: string; name: string; email: string; }

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [user, setUser] = useState<AuthUser | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        fetch("/api/auth/me")
            .then((r) => r.json())
            .then((d) => { if (d.user) setUser(d.user); })
            .catch(() => {});
    }, [pathname]);

    const handleLogout = async () => {
        await fetch("/api/auth/me", { method: "DELETE" });
        setUser(null); setShowDropdown(false); router.refresh();
    };

    const links = [
        { href: "/", label: "Home" },
        { href: "/#deals", label: "Deals" },
        { href: "/categories", label: "Categories" },
        { href: "/compare", label: "Compare" },
        { href: "/#alerts", label: "Alerts" },
    ];

    return (
        <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
            <div className="container">
                <Link href="/" className="nav-logo">
                    <span className="logo-smart">Smart</span>
                    <span className="logo-price">Price</span>
                </Link>

                <div className={`nav-links ${mobileOpen ? "mobile-open" : ""}`}>
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={pathname === link.href ? "active" : ""}
                            onClick={() => setMobileOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="nav-icons">
                    <Link href="/search" aria-label="Search">🔍</Link>
                    <button aria-label="Alerts" style={{ position: "relative" }}>
                        🔔<span className="alert-badge"></span>
                    </button>

                    {user ? (
                        <div className="user-menu" style={{ position: "relative" }}>
                            <button
                                className="user-avatar-btn"
                                onClick={() => setShowDropdown(!showDropdown)}
                                aria-label="User menu"
                            >
                                <span className="user-avatar-circle">
                                    {(user.name || user.email).charAt(0).toUpperCase()}
                                </span>
                            </button>
                            {showDropdown && (
                                <div className="user-dropdown">
                                    <div className="dropdown-header">
                                        <span className="dropdown-name">{user.name || "User"}</span>
                                        <span className="dropdown-email">{user.email}</span>
                                    </div>
                                    <button onClick={handleLogout} className="dropdown-logout">Sign Out</button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link href="/login" className="nav-login-btn">Sign In</Link>
                    )}
                </div>

                <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </nav>
    );
}
