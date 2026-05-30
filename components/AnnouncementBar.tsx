export default function AnnouncementBar() {
    const deals = [
        { name: "iPhone 15", drop: "₹61,999" },
        { name: "Samsung Galaxy S24", drop: "₹54,999" },
        { name: "Sony WH-1000XM5", drop: "₹24,990" },
        { name: "MacBook Air M2", drop: "₹89,999" },
        { name: "AirPods Pro 2", drop: "₹18,999" },
        { name: "Nothing Phone 2a", drop: "₹22,999" },
        { name: "Samsung 65\" QLED TV", drop: "₹32,499" },
        { name: "boAt Airdopes 141", drop: "₹999" },
    ];
    // duplicate for seamless loop
    const all = [...deals, ...deals];
    return (
        <div className="announcement-bar">
            <div className="ticker-track">
                {all.map((d, i) => (
                    <span key={i} className="ticker-item">
                        {d.name} ↓ <span>{d.drop}</span>
                        <span style={{ color: "#1a2640", marginLeft: 16 }}>•</span>
                    </span>
                ))}
            </div>
        </div>
    );
}
