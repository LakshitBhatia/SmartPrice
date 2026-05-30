"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface SearchBarProps {
    defaultValue?: string;
    fullWidth?: boolean;
}

export default function SearchBar({ defaultValue = "", fullWidth = false }: SearchBarProps) {
    const [query, setQuery] = useState(defaultValue);
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };

    return (
        <form
            className="search-bar-wrapper"
            onSubmit={handleSubmit}
            style={fullWidth ? { maxWidth: "100%" } : undefined}
        >
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for iPhone 15, Samsung TV, Sony Headphones..."
                autoComplete="off"
            />
            <button type="submit" className="btn-search">
                🔍 Search
            </button>
        </form>
    );
}
