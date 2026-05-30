import Link from "next/link";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-col footer-brand">
                        <div className="brand-name">
                            <span className="logo-smart">Smart</span>
                            <span className="logo-price">Price</span>
                        </div>
                        <p>
                            India&apos;s smartest electronics price comparison platform. We scan 10+
                            retailers so you don&apos;t have to. Save money, shop smarter.
                        </p>
                    </div>
                    <div className="footer-col">
                        <h3>Quick Links</h3>
                        <ul>
                            <li><Link href="/">Home</Link></li>
                            <li><Link href="/search">Search Products</Link></li>
                            <li><Link href="/categories">All Categories</Link></li>
                            <li><Link href="/#alerts">Price Alerts</Link></li>
                        </ul>
                    </div>
                    <div className="footer-col">
                        <h3>Categories</h3>
                        <ul>
                            <li><Link href="/search?category=smartphones">Smartphones</Link></li>
                            <li><Link href="/search?category=laptops">Laptops</Link></li>
                            <li><Link href="/search?category=headphones">Audio</Link></li>
                            <li><Link href="/search?category=smart-tvs">Smart TVs</Link></li>
                        </ul>
                    </div>
                    <div className="footer-col">
                        <h3>Connect</h3>
                        <ul>
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Contact</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    © 2026 SmartPrice. All rights reserved. Prices shown are indicative and may vary.
                </div>
            </div>
        </footer>
    );
}
