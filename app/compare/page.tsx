"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";

// ─── Types ─────────────────────────────────────────────────────────────────

interface CompareProduct {
    id: string;
    name: string;
    brand: string;
    category: string;
    icon: string;
    bestPrice: number;
    mrp: number;
    bestStore: string;
    discount: number;
    rating: number;
    reviewCount: number;
    specs: Record<string, string>;
    stores: { name: string; price: number }[];
    verdict: string;
}

interface SpecSection {
    id: string;
    label: string;
    rows: { key: string; label: string; type: string }[];
}

// ─── Category Config ────────────────────────────────────────────────────────

const CATEGORIES = [
    { id: "smartphones",  label: "Smartphones",  icon: "📱" },
    { id: "laptops",      label: "Laptops",       icon: "💻" },
    { id: "headphones",   label: "Headphones",    icon: "🎧" },
    { id: "smart-tvs",    label: "Smart TVs",     icon: "📺" },
    { id: "tablets",      label: "Tablets",       icon: "📟" },
    { id: "cameras",      label: "Cameras",       icon: "📷" },
    { id: "smartwatches", label: "Smartwatches",  icon: "⌚" },
    { id: "gaming",       label: "Gaming",        icon: "🎮" },
    { id: "speakers",     label: "Speakers",      icon: "🔊" },
];

// ─── Category-aware Spec Sections ──────────────────────────────────────────

const PRICING_SECTION: SpecSection = {
    id: "pricing", label: "PRICING",
    rows: [
        { key: "bestPrice",   label: "Best Price",       type: "price" },
        { key: "mrp",         label: "MRP",              type: "price_muted" },
        { key: "discount",    label: "Max Discount",     type: "discount" },
        { key: "stores",      label: "Available Stores", type: "stores" },
    ],
};

const RATINGS_SECTION: SpecSection = {
    id: "ratings", label: "RATINGS & REVIEWS",
    rows: [
        { key: "rating",      label: "Rating",           type: "rating" },
        { key: "reviewCount", label: "No. of Reviews",   type: "number" },
        { key: "verdict",     label: "Verdict",          type: "verdict" },
    ],
};

const SPEC_ROWS_BY_CATEGORY: Record<string, { key: string; label: string; type: string }[]> = {
    smartphones: [
        { key: "spec_RAM",       label: "RAM",         type: "spec" },
        { key: "spec_Storage",   label: "Storage",     type: "spec" },
        { key: "spec_Processor", label: "Processor",   type: "spec" },
        { key: "spec_Display",   label: "Display",     type: "spec" },
        { key: "spec_Camera",    label: "Camera",      type: "spec" },
        { key: "spec_Battery",   label: "Battery",     type: "spec" },
        { key: "spec_Charging",  label: "Charging",    type: "spec" },
        { key: "spec_OS",        label: "OS",          type: "spec" },
    ],
    laptops: [
        { key: "spec_Processor", label: "Processor",   type: "spec" },
        { key: "spec_RAM",       label: "RAM",         type: "spec" },
        { key: "spec_Storage",   label: "Storage",     type: "spec" },
        { key: "spec_Display",   label: "Display",     type: "spec" },
        { key: "spec_GPU",       label: "GPU",         type: "spec" },
        { key: "spec_Battery",   label: "Battery Life",type: "spec" },
        { key: "spec_Weight",    label: "Weight",      type: "spec" },
        { key: "spec_OS",        label: "OS",          type: "spec" },
    ],
    headphones: [
        { key: "spec_Type",      label: "Type",        type: "spec" },
        { key: "spec_Driver",    label: "Driver Size", type: "spec" },
        { key: "spec_Battery",   label: "Battery",     type: "spec" },
        { key: "spec_ANC",       label: "ANC",         type: "spec" },
        { key: "spec_Codec",     label: "Codec",       type: "spec" },
        { key: "spec_Range",     label: "Range",       type: "spec" },
        { key: "spec_Charging",  label: "Charging",    type: "spec" },
        { key: "spec_Weight",    label: "Weight",      type: "spec" },
    ],
    "smart-tvs": [
        { key: "spec_Size",      label: "Screen Size", type: "spec" },
        { key: "spec_Panel",     label: "Panel Type",  type: "spec" },
        { key: "spec_Resolution",label: "Resolution",  type: "spec" },
        { key: "spec_RefreshRate",label:"Refresh Rate",type: "spec" },
        { key: "spec_HDR",       label: "HDR",         type: "spec" },
        { key: "spec_OS",        label: "Smart OS",    type: "spec" },
        { key: "spec_Ports",     label: "HDMI Ports",  type: "spec" },
        { key: "spec_Sound",     label: "Sound",       type: "spec" },
    ],
    tablets: [
        { key: "spec_Processor", label: "Processor",   type: "spec" },
        { key: "spec_RAM",       label: "RAM",         type: "spec" },
        { key: "spec_Storage",   label: "Storage",     type: "spec" },
        { key: "spec_Display",   label: "Display",     type: "spec" },
        { key: "spec_Battery",   label: "Battery",     type: "spec" },
        { key: "spec_Camera",    label: "Camera",      type: "spec" },
        { key: "spec_Charging",  label: "Charging",    type: "spec" },
        { key: "spec_OS",        label: "OS",          type: "spec" },
    ],
    cameras: [
        { key: "spec_Sensor",    label: "Sensor",      type: "spec" },
        { key: "spec_Resolution",label: "Resolution",  type: "spec" },
        { key: "spec_ISO",       label: "ISO Range",   type: "spec" },
        { key: "spec_Video",     label: "Video",       type: "spec" },
        { key: "spec_AF",        label: "Autofocus",   type: "spec" },
        { key: "spec_Mount",     label: "Lens Mount",  type: "spec" },
        { key: "spec_Stabilization",label:"Stabilization",type: "spec" },
        { key: "spec_Weight",    label: "Weight",      type: "spec" },
    ],
    smartwatches: [
        { key: "spec_Display",   label: "Display",     type: "spec" },
        { key: "spec_Battery",   label: "Battery Life",type: "spec" },
        { key: "spec_OS",        label: "OS",          type: "spec" },
        { key: "spec_GPS",       label: "GPS",         type: "spec" },
        { key: "spec_Health",    label: "Health Sensors",type:"spec" },
        { key: "spec_Durability",label: "Water Rating",type: "spec" },
        { key: "spec_Charging",  label: "Charging",    type: "spec" },
        { key: "spec_Compatibility",label:"Compatible",type: "spec" },
    ],
    gaming: [
        { key: "spec_CPU",       label: "CPU",         type: "spec" },
        { key: "spec_GPU",       label: "GPU",         type: "spec" },
        { key: "spec_RAM",       label: "RAM",         type: "spec" },
        { key: "spec_Storage",   label: "Storage",     type: "spec" },
        { key: "spec_Resolution",label: "Resolution",  type: "spec" },
        { key: "spec_FPS",       label: "Frame Rate",  type: "spec" },
        { key: "spec_Online",    label: "Online",      type: "spec" },
        { key: "spec_Controllers",label:"Controllers", type: "spec" },
    ],
    speakers: [
        { key: "spec_Output",    label: "Output",      type: "spec" },
        { key: "spec_Drivers",   label: "Drivers",     type: "spec" },
        { key: "spec_Battery",   label: "Battery",     type: "spec" },
        { key: "spec_Waterproof",label: "Waterproof",  type: "spec" },
        { key: "spec_Codec",     label: "Codec",       type: "spec" },
        { key: "spec_Range",     label: "BT Range",    type: "spec" },
        { key: "spec_Charging",  label: "Charging",    type: "spec" },
        { key: "spec_MultiPair", label: "Multi-pair",  type: "spec" },
    ],
};

// ─── Full Product Catalog By Category ─────────────────────────────────────

const PRODUCTS_BY_CATEGORY: Record<string, CompareProduct[]> = {
    smartphones: [
        { id: "s1", name: "Samsung Galaxy S24 5G", brand: "Samsung", category: "smartphones", icon: "📱",
          bestPrice: 54999, mrp: 74999, bestStore: "Flipkart", discount: 27, rating: 4.4, reviewCount: 12400,
          specs: { RAM: "8 GB", Storage: "256 GB", Processor: "Exynos 2400", Display: "6.2\" AMOLED 120Hz", Camera: "50 MP Triple", Battery: "4000 mAh", Charging: "25W", OS: "Android 14" },
          stores: [{ name: "Flipkart", price: 54999 }, { name: "Amazon", price: 56999 }, { name: "Croma", price: 58990 }],
          verdict: "Best for performance & display" },
        { id: "s2", name: "Nothing Phone 2a Plus", brand: "Nothing", category: "smartphones", icon: "📱",
          bestPrice: 22999, mrp: 31999, bestStore: "Amazon", discount: 28, rating: 4.2, reviewCount: 6800,
          specs: { RAM: "12 GB", Storage: "256 GB", Processor: "Dimensity 7350 Pro", Display: "6.7\" AMOLED 120Hz", Camera: "50 MP Dual", Battery: "5000 mAh", Charging: "50W", OS: "Android 14" },
          stores: [{ name: "Amazon", price: 22999 }, { name: "Flipkart", price: 23499 }, { name: "Reliance", price: 24999 }],
          verdict: "Best value under ₹25,000" },
        { id: "s3", name: "iPhone 15", brand: "Apple", category: "smartphones", icon: "📱",
          bestPrice: 61999, mrp: 79900, bestStore: "Amazon", discount: 22, rating: 4.7, reviewCount: 21000,
          specs: { RAM: "6 GB", Storage: "128 GB", Processor: "A16 Bionic", Display: "6.1\" OLED 60Hz", Camera: "48 MP Dual", Battery: "3877 mAh", Charging: "20W", OS: "iOS 17" },
          stores: [{ name: "Amazon", price: 61999 }, { name: "Apple Store", price: 69900 }, { name: "Croma", price: 66990 }],
          verdict: "Best ecosystem & camera" },
        { id: "s4", name: "OnePlus 12R", brand: "OnePlus", category: "smartphones", icon: "📱",
          bestPrice: 34999, mrp: 44999, bestStore: "Amazon", discount: 22, rating: 4.3, reviewCount: 8900,
          specs: { RAM: "8 GB", Storage: "128 GB", Processor: "Snapdragon 8 Gen 1", Display: "6.78\" AMOLED 120Hz", Camera: "50 MP Triple", Battery: "5400 mAh", Charging: "80W", OS: "OxygenOS 14" },
          stores: [{ name: "Amazon", price: 34999 }, { name: "OnePlus Store", price: 36999 }, { name: "Flipkart", price: 35999 }],
          verdict: "Best for fast charging & battery" },
        { id: "s5", name: "Redmi Note 13 Pro+", brand: "Xiaomi", category: "smartphones", icon: "📱",
          bestPrice: 28999, mrp: 38999, bestStore: "Flipkart", discount: 26, rating: 4.1, reviewCount: 14200,
          specs: { RAM: "12 GB", Storage: "256 GB", Processor: "Dimensity 7200 Ultra", Display: "6.67\" AMOLED 120Hz", Camera: "200 MP Triple", Battery: "5000 mAh", Charging: "120W", OS: "MIUI 14" },
          stores: [{ name: "Flipkart", price: 28999 }, { name: "Amazon", price: 29999 }, { name: "Mi Store", price: 29999 }],
          verdict: "Best camera & fastest charging" },
        { id: "s6", name: "Google Pixel 8a", brand: "Google", category: "smartphones", icon: "📱",
          bestPrice: 52999, mrp: 62999, bestStore: "Flipkart", discount: 16, rating: 4.5, reviewCount: 5400,
          specs: { RAM: "8 GB", Storage: "128 GB", Processor: "Google Tensor G3", Display: "6.1\" OLED 120Hz", Camera: "64 MP Dual", Battery: "4492 mAh", Charging: "18W", OS: "Android 14" },
          stores: [{ name: "Flipkart", price: 52999 }, { name: "Amazon", price: 54999 }],
          verdict: "Best pure Android & AI features" },
    ],
    laptops: [
        { id: "l1", name: "MacBook Air M2", brand: "Apple", category: "laptops", icon: "💻",
          bestPrice: 89999, mrp: 114900, bestStore: "Amazon", discount: 22, rating: 4.8, reviewCount: 18600,
          specs: { Processor: "Apple M2", RAM: "8 GB", Storage: "256 GB SSD", Display: "13.6\" Liquid Retina", GPU: "8-core GPU", Battery: "18 hrs", Weight: "1.24 kg", OS: "macOS Sonoma" },
          stores: [{ name: "Amazon", price: 89999 }, { name: "Flipkart", price: 91999 }, { name: "Croma", price: 94990 }],
          verdict: "Best for battery & build quality" },
        { id: "l2", name: "Dell XPS 15", brand: "Dell", category: "laptops", icon: "💻",
          bestPrice: 149999, mrp: 179999, bestStore: "Dell Store", discount: 17, rating: 4.5, reviewCount: 7200,
          specs: { Processor: "Intel Core i7-13700H", RAM: "16 GB", Storage: "512 GB SSD", Display: "15.6\" OLED 3.5K", GPU: "NVIDIA RTX 4060", Battery: "8 hrs", Weight: "1.86 kg", OS: "Windows 11" },
          stores: [{ name: "Dell Store", price: 149999 }, { name: "Amazon", price: 154999 }, { name: "Croma", price: 159990 }],
          verdict: "Best for creative professionals" },
        { id: "l3", name: "ASUS ROG Zephyrus G14", brand: "ASUS", category: "laptops", icon: "💻",
          bestPrice: 109999, mrp: 134999, bestStore: "Flipkart", discount: 19, rating: 4.4, reviewCount: 5800,
          specs: { Processor: "AMD Ryzen 9 8945HS", RAM: "32 GB", Storage: "1 TB SSD", Display: "14\" QHD 165Hz", GPU: "NVIDIA RTX 4070", Battery: "10 hrs", Weight: "1.65 kg", OS: "Windows 11" },
          stores: [{ name: "Flipkart", price: 109999 }, { name: "Amazon", price: 112999 }],
          verdict: "Best gaming & creator laptop" },
        { id: "l4", name: "HP Spectre x360 14", brand: "HP", category: "laptops", icon: "💻",
          bestPrice: 129999, mrp: 159999, bestStore: "Amazon", discount: 19, rating: 4.3, reviewCount: 4100,
          specs: { Processor: "Intel Core Ultra 7-155H", RAM: "16 GB", Storage: "512 GB SSD", Display: "14\" 2.8K OLED Touch", GPU: "Intel Arc", Battery: "12 hrs", Weight: "1.58 kg", OS: "Windows 11" },
          stores: [{ name: "Amazon", price: 129999 }, { name: "HP Store", price: 134999 }, { name: "Croma", price: 139990 }],
          verdict: "Best 2-in-1 premium convertible" },
        { id: "l5", name: "Lenovo ThinkPad X1 Carbon", brand: "Lenovo", category: "laptops", icon: "💻",
          bestPrice: 119999, mrp: 149999, bestStore: "Lenovo Store", discount: 20, rating: 4.6, reviewCount: 9300,
          specs: { Processor: "Intel Core i7-1365U", RAM: "16 GB", Storage: "512 GB SSD", Display: "14\" IPS 2.8K", GPU: "Intel Iris Xe", Battery: "15 hrs", Weight: "1.12 kg", OS: "Windows 11 Pro" },
          stores: [{ name: "Lenovo Store", price: 119999 }, { name: "Amazon", price: 124999 }],
          verdict: "Best business ultrabook" },
        { id: "l6", name: "Acer Aspire 5", brand: "Acer", category: "laptops", icon: "💻",
          bestPrice: 42999, mrp: 59999, bestStore: "Flipkart", discount: 28, rating: 4.0, reviewCount: 21000,
          specs: { Processor: "AMD Ryzen 5 7530U", RAM: "16 GB", Storage: "512 GB SSD", Display: "15.6\" FHD IPS", GPU: "AMD Radeon", Battery: "7 hrs", Weight: "1.8 kg", OS: "Windows 11" },
          stores: [{ name: "Flipkart", price: 42999 }, { name: "Amazon", price: 44999 }, { name: "Croma", price: 45990 }],
          verdict: "Best budget laptop for students" },
    ],
    headphones: [
        { id: "h1", name: "Sony WH-1000XM5", brand: "Sony", category: "headphones", icon: "🎧",
          bestPrice: 24990, mrp: 34990, bestStore: "Amazon", discount: 29, rating: 4.7, reviewCount: 31000,
          specs: { Type: "Over-ear", Driver: "30 mm", Battery: "30 hrs", ANC: "Yes (Industry Best)", Codec: "LDAC, AAC, SBC", Range: "10 m", Charging: "USB-C, 3 min=3 hrs", Weight: "250 g" },
          stores: [{ name: "Amazon", price: 24990 }, { name: "Flipkart", price: 25990 }, { name: "Sony Store", price: 34990 }],
          verdict: "Best ANC & call quality" },
        { id: "h2", name: "Bose QuietComfort 45", brand: "Bose", category: "headphones", icon: "🎧",
          bestPrice: 22990, mrp: 32990, bestStore: "Amazon", discount: 30, rating: 4.6, reviewCount: 14200,
          specs: { Type: "Over-ear", Driver: "40 mm", Battery: "24 hrs", ANC: "Yes (QuietComfort)", Codec: "AAC, SBC", Range: "9 m", Charging: "USB-C", Weight: "238 g" },
          stores: [{ name: "Amazon", price: 22990 }, { name: "Bose Store", price: 32990 }, { name: "Croma", price: 27990 }],
          verdict: "Most comfortable for long use" },
        { id: "h3", name: "Apple AirPods Max", brand: "Apple", category: "headphones", icon: "🎧",
          bestPrice: 44900, mrp: 59900, bestStore: "Amazon", discount: 25, rating: 4.5, reviewCount: 9800,
          specs: { Type: "Over-ear", Driver: "40 mm", Battery: "20 hrs", ANC: "Yes (Adaptive)", Codec: "AAC", Range: "10 m", Charging: "Lightning/USB-C", Weight: "385 g" },
          stores: [{ name: "Amazon", price: 44900 }, { name: "Apple Store", price: 59900 }, { name: "Flipkart", price: 46900 }],
          verdict: "Best for Apple ecosystem" },
        { id: "h4", name: "JBL Live 770NC", brand: "JBL", category: "headphones", icon: "🎧",
          bestPrice: 7999, mrp: 14999, bestStore: "Flipkart", discount: 47, rating: 4.1, reviewCount: 7400,
          specs: { Type: "Over-ear", Driver: "40 mm", Battery: "65 hrs", ANC: "Yes (Adaptive)", Codec: "AAC, SBC", Range: "10 m", Charging: "USB-C", Weight: "259 g" },
          stores: [{ name: "Flipkart", price: 7999 }, { name: "Amazon", price: 8999 }, { name: "Reliance", price: 9990 }],
          verdict: "Best battery life under ₹10K" },
        { id: "h5", name: "Sennheiser Momentum 4", brand: "Sennheiser", category: "headphones", icon: "🎧",
          bestPrice: 19990, mrp: 29990, bestStore: "Amazon", discount: 33, rating: 4.6, reviewCount: 5200,
          specs: { Type: "Over-ear", Driver: "42 mm", Battery: "60 hrs", ANC: "Yes", Codec: "aptX Adaptive, AAC, SBC", Range: "10 m", Charging: "USB-C", Weight: "293 g" },
          stores: [{ name: "Amazon", price: 19990 }, { name: "Croma", price: 22990 }],
          verdict: "Best audio quality & battery combo" },
        { id: "h6", name: "boAt Rockerz 550", brand: "boAt", category: "headphones", icon: "🎧",
          bestPrice: 1499, mrp: 4990, bestStore: "Amazon", discount: 70, rating: 3.9, reviewCount: 52000,
          specs: { Type: "Over-ear", Driver: "50 mm", Battery: "20 hrs", ANC: "No", Codec: "SBC", Range: "10 m", Charging: "Micro-USB", Weight: "230 g" },
          stores: [{ name: "Amazon", price: 1499 }, { name: "Flipkart", price: 1599 }],
          verdict: "Best budget option" },
    ],
    "smart-tvs": [
        { id: "tv1", name: "Samsung QLED 65\" Q70C", brand: "Samsung", category: "smart-tvs", icon: "📺",
          bestPrice: 94999, mrp: 149900, bestStore: "Amazon", discount: 37, rating: 4.5, reviewCount: 8200,
          specs: { Size: "65\"", Panel: "QLED", Resolution: "4K UHD", RefreshRate: "120 Hz", HDR: "HDR10+, HLG", OS: "Tizen", Ports: "4 HDMI 2.1", Sound: "40W 2.1ch" },
          stores: [{ name: "Amazon", price: 94999 }, { name: "Flipkart", price: 97999 }, { name: "Reliance", price: 99990 }],
          verdict: "Best QLED with gaming features" },
        { id: "tv2", name: "LG C3 OLED 55\"", brand: "LG", category: "smart-tvs", icon: "📺",
          bestPrice: 139999, mrp: 199999, bestStore: "Amazon", discount: 30, rating: 4.8, reviewCount: 6700,
          specs: { Size: "55\"", Panel: "OLED EX", Resolution: "4K UHD", RefreshRate: "120 Hz", HDR: "Dolby Vision IQ, HDR10", OS: "webOS 23", Ports: "4 HDMI 2.1", Sound: "60W 2.2ch" },
          stores: [{ name: "Amazon", price: 139999 }, { name: "Flipkart", price: 144999 }, { name: "Croma", price: 149990 }],
          verdict: "Best picture quality overall" },
        { id: "tv3", name: "Sony Bravia XR 65\" X90L", brand: "Sony", category: "smart-tvs", icon: "📺",
          bestPrice: 129999, mrp: 169999, bestStore: "Sony Store", discount: 24, rating: 4.6, reviewCount: 4300,
          specs: { Size: "65\"", Panel: "LCD Full Array", Resolution: "4K UHD", RefreshRate: "120 Hz", HDR: "Dolby Vision, HDR10", OS: "Google TV", Ports: "4 HDMI 2.1", Sound: "50W Acoustic Multi-Audio" },
          stores: [{ name: "Sony Store", price: 129999 }, { name: "Amazon", price: 134999 }, { name: "Reliance", price: 139990 }],
          verdict: "Best for movie watching" },
        { id: "tv4", name: "Xiaomi TV A Pro 55\"", brand: "Xiaomi", category: "smart-tvs", icon: "📺",
          bestPrice: 34999, mrp: 54999, bestStore: "Flipkart", discount: 36, rating: 4.1, reviewCount: 18600,
          specs: { Size: "55\"", Panel: "VA LCD", Resolution: "4K UHD", RefreshRate: "60 Hz", HDR: "HDR10, HLG", OS: "Android TV", Ports: "3 HDMI", Sound: "30W 2.0ch" },
          stores: [{ name: "Flipkart", price: 34999 }, { name: "Amazon", price: 36999 }, { name: "Mi Store", price: 37999 }],
          verdict: "Best budget 4K TV" },
    ],
    tablets: [
        { id: "t1", name: "iPad Pro 11\" M4", brand: "Apple", category: "tablets", icon: "📟",
          bestPrice: 99900, mrp: 119900, bestStore: "Apple Store", discount: 17, rating: 4.8, reviewCount: 11200,
          specs: { Processor: "Apple M4", RAM: "8 GB", Storage: "256 GB", Display: "11\" Ultra Retina XDR OLED", Battery: "10 hrs", Camera: "12 MP + LiDAR", Charging: "USB-C 45W", OS: "iPadOS 17" },
          stores: [{ name: "Apple Store", price: 99900 }, { name: "Amazon", price: 101900 }, { name: "Flipkart", price: 103900 }],
          verdict: "Best tablet overall" },
        { id: "t2", name: "Samsung Galaxy Tab S9+", brand: "Samsung", category: "tablets", icon: "📟",
          bestPrice: 79999, mrp: 109999, bestStore: "Samsung Store", discount: 27, rating: 4.6, reviewCount: 7800,
          specs: { Processor: "Snapdragon 8 Gen 2", RAM: "12 GB", Storage: "256 GB", Display: "12.4\" Dynamic AMOLED 2X", Battery: "10090 mAh", Camera: "13 MP", Charging: "45W", OS: "Android 13" },
          stores: [{ name: "Samsung Store", price: 79999 }, { name: "Amazon", price: 82999 }, { name: "Flipkart", price: 81999 }],
          verdict: "Best Android tablet" },
        { id: "t3", name: "OnePlus Pad 2", brand: "OnePlus", category: "tablets", icon: "📟",
          bestPrice: 39999, mrp: 49999, bestStore: "Amazon", discount: 20, rating: 4.3, reviewCount: 4200,
          specs: { Processor: "Snapdragon 8 Gen 3", RAM: "12 GB", Storage: "256 GB", Display: "12.1\" IPS LCD 144Hz", Battery: "9510 mAh", Camera: "13 MP", Charging: "67W", OS: "OxygenOS 14" },
          stores: [{ name: "Amazon", price: 39999 }, { name: "OnePlus Store", price: 42999 }, { name: "Flipkart", price: 40999 }],
          verdict: "Best Android tablet for gaming" },
    ],
    cameras: [
        { id: "c1", name: "Sony Alpha A7 IV", brand: "Sony", category: "cameras", icon: "📷",
          bestPrice: 189999, mrp: 254990, bestStore: "Amazon", discount: 25, rating: 4.8, reviewCount: 5400,
          specs: { Sensor: "33MP Full-Frame BSI CMOS", Resolution: "33 MP", ISO: "100-51200", Video: "4K 60fps", AF: "759-point Phase Detect", Mount: "Sony E-Mount", Stabilization: "5-axis IBIS", Weight: "659 g" },
          stores: [{ name: "Amazon", price: 189999 }, { name: "Flipkart", price: 194999 }, { name: "Sony Store", price: 254990 }],
          verdict: "Best all-around mirrorless" },
        { id: "c2", name: "Canon EOS R6 Mark II", brand: "Canon", category: "cameras", icon: "📷",
          bestPrice: 169999, mrp: 219990, bestStore: "Amazon", discount: 23, rating: 4.7, reviewCount: 3800,
          specs: { Sensor: "24.2MP Full-Frame CMOS", Resolution: "24.2 MP", ISO: "100-102400", Video: "4K 60fps RAW", AF: "6072-point Dual Pixel", Mount: "Canon RF", Stabilization: "8-stop IBIS", Weight: "598 g" },
          stores: [{ name: "Amazon", price: 169999 }, { name: "Canon Store", price: 219990 }],
          verdict: "Best for video & sports photography" },
        { id: "c3", name: "Nikon Z6 III", brand: "Nikon", category: "cameras", icon: "📷",
          bestPrice: 179999, mrp: 239990, bestStore: "Flipkart", discount: 25, rating: 4.6, reviewCount: 2100,
          specs: { Sensor: "24.5MP Partially Stacked CMOS", Resolution: "24.5 MP", ISO: "100-64000", Video: "6K 60fps RAW", AF: "299-point Phase Detect", Mount: "Nikon Z", Stabilization: "6-stop IBIS", Weight: "760 g" },
          stores: [{ name: "Flipkart", price: 179999 }, { name: "Nikon Store", price: 239990 }],
          verdict: "Best for hybrid shooters" },
    ],
    smartwatches: [
        { id: "w1", name: "Apple Watch Series 9", brand: "Apple", category: "smartwatches", icon: "⌚",
          bestPrice: 41900, mrp: 49900, bestStore: "Amazon", discount: 16, rating: 4.7, reviewCount: 19800,
          specs: { Display: "1.9\" LTPO OLED Always-On", Battery: "18 hrs", OS: "watchOS 10", GPS: "Yes (Dual-freq)", Health: "ECG, Blood O2, Temp", Durability: "WR 50m", Charging: "Magnetic Fast", Compatibility: "iPhone only" },
          stores: [{ name: "Amazon", price: 41900 }, { name: "Apple Store", price: 49900 }, { name: "Flipkart", price: 43900 }],
          verdict: "Best for iPhone users" },
        { id: "w2", name: "Samsung Galaxy Watch 6", brand: "Samsung", category: "smartwatches", icon: "⌚",
          bestPrice: 22999, mrp: 34999, bestStore: "Amazon", discount: 34, rating: 4.4, reviewCount: 12300,
          specs: { Display: "1.5\" Super AMOLED Always-On", Battery: "30 hrs", OS: "Wear OS 4", GPS: "Yes", Health: "ECG, Blood O2, Body Comp", Durability: "WR 5ATM + IP68", Charging: "Wireless Fast Charge", Compatibility: "Android & iOS" },
          stores: [{ name: "Amazon", price: 22999 }, { name: "Samsung Store", price: 29999 }, { name: "Flipkart", price: 23999 }],
          verdict: "Best for Android users" },
        { id: "w3", name: "Garmin Fenix 7", brand: "Garmin", category: "smartwatches", icon: "⌚",
          bestPrice: 69999, mrp: 89999, bestStore: "Amazon", discount: 22, rating: 4.6, reviewCount: 6200,
          specs: { Display: "1.3\" MIP Transflective Always-On", Battery: "18 days (GPS 57 hrs)", OS: "Garmin OS", GPS: "Multi-band (GPS+GLONASS)", Health: "HRV, Blood O2, Stress", Durability: "MIL-STD-810, 10ATM", Charging: "Solar + USB-C", Compatibility: "Android & iOS" },
          stores: [{ name: "Amazon", price: 69999 }, { name: "Garmin Store", price: 89999 }],
          verdict: "Best for outdoor & fitness athletes" },
        { id: "w4", name: "boAt Wave Flex Connect", brand: "boAt", category: "smartwatches", icon: "⌚",
          bestPrice: 1499, mrp: 6990, bestStore: "Amazon", discount: 79, rating: 3.8, reviewCount: 34000,
          specs: { Display: "1.83\" TFT LCD", Battery: "7 days", OS: "Custom RTOS", GPS: "Tethered GPS", Health: "SpO2, Heart Rate", Durability: "IP68", Charging: "Magnetic", Compatibility: "Android & iOS" },
          stores: [{ name: "Amazon", price: 1499 }, { name: "Flipkart", price: 1699 }],
          verdict: "Best budget smartwatch" },
    ],
    gaming: [
        { id: "g1", name: "PlayStation 5", brand: "Sony", category: "gaming", icon: "🎮",
          bestPrice: 49990, mrp: 54990, bestStore: "Amazon", discount: 9, rating: 4.8, reviewCount: 28000,
          specs: { CPU: "AMD Zen 2 (8-core, 3.5GHz)", GPU: "AMD RDNA 2 (10.28 TFLOPS)", RAM: "16 GB GDDR6", Storage: "825 GB SSD", Resolution: "Up to 8K", FPS: "Up to 120 FPS", Online: "PlayStation Network", Controllers: "DualSense" },
          stores: [{ name: "Amazon", price: 49990 }, { name: "Flipkart", price: 51990 }, { name: "Reliance", price: 54990 }],
          verdict: "Best exclusive games library" },
        { id: "g2", name: "Xbox Series X", brand: "Microsoft", category: "gaming", icon: "🎮",
          bestPrice: 52990, mrp: 54990, bestStore: "Amazon", discount: 4, rating: 4.7, reviewCount: 18400,
          specs: { CPU: "AMD Zen 2 (8-core, 3.8GHz)", GPU: "AMD RDNA 2 (12 TFLOPS)", RAM: "16 GB GDDR6", Storage: "1 TB SSD", Resolution: "Up to 8K", FPS: "Up to 120 FPS", Online: "Xbox Game Pass", Controllers: "Xbox Controller" },
          stores: [{ name: "Amazon", price: 52990 }, { name: "Flipkart", price: 54990 }],
          verdict: "Best for Game Pass value" },
        { id: "g3", name: "Nintendo Switch OLED", brand: "Nintendo", category: "gaming", icon: "🎮",
          bestPrice: 29999, mrp: 34999, bestStore: "Amazon", discount: 14, rating: 4.6, reviewCount: 22100,
          specs: { CPU: "ARM Cortex-A57 (4-core)", GPU: "NVIDIA Maxwell (256 CUDA)", RAM: "4 GB", Storage: "64 GB (expandable)", Resolution: "1080p (TV) / 720p (handheld)", FPS: "Up to 60 FPS", Online: "Nintendo Online", Controllers: "Joy-Con" },
          stores: [{ name: "Amazon", price: 29999 }, { name: "Flipkart", price: 31999 }],
          verdict: "Best handheld gaming experience" },
    ],
    speakers: [
        { id: "sp1", name: "JBL Charge 5", brand: "JBL", category: "speakers", icon: "🔊",
          bestPrice: 9999, mrp: 17999, bestStore: "Amazon", discount: 44, rating: 4.5, reviewCount: 24600,
          specs: { Output: "40W", Drivers: "1 Woofer + 2 Tweeters", Battery: "20 hrs", Waterproof: "IP67", Codec: "SBC, AAC", Range: "30 ft", Charging: "USB-C", MultiPair: "PartyBoost" },
          stores: [{ name: "Amazon", price: 9999 }, { name: "Flipkart", price: 10999 }, { name: "JBL Store", price: 17999 }],
          verdict: "Best rugged outdoor speaker" },
        { id: "sp2", name: "Sony SRS-XB33", brand: "Sony", category: "speakers", icon: "🔊",
          bestPrice: 7999, mrp: 14990, bestStore: "Amazon", discount: 47, rating: 4.3, reviewCount: 14200,
          specs: { Output: "30W", Drivers: "1 Woofer + 2 Passive Radiators", Battery: "24 hrs", Waterproof: "IP67", Codec: "SBC, AAC, LDAC", Range: "30 ft", Charging: "USB-C", MultiPair: "Party Connect" },
          stores: [{ name: "Amazon", price: 7999 }, { name: "Flipkart", price: 8499 }, { name: "Sony Store", price: 14990 }],
          verdict: "Best for bass lovers" },
        { id: "sp3", name: "Bose SoundLink Flex", brand: "Bose", category: "speakers", icon: "🔊",
          bestPrice: 11990, mrp: 14900, bestStore: "Amazon", discount: 20, rating: 4.6, reviewCount: 9800,
          specs: { Output: "Not disclosed", Drivers: "Single Transducer", Battery: "12 hrs", Waterproof: "IP67", Codec: "SBC, AAC", Range: "30 ft", Charging: "USB-C", MultiPair: "Bose SimpleSync" },
          stores: [{ name: "Amazon", price: 11990 }, { name: "Bose Store", price: 14900 }, { name: "Croma", price: 13990 }],
          verdict: "Best audio quality & portability" },
        { id: "sp4", name: "boAt Stone 1400", brand: "boAt", category: "speakers", icon: "🔊",
          bestPrice: 2499, mrp: 6990, bestStore: "Flipkart", discount: 64, rating: 3.9, reviewCount: 41000,
          specs: { Output: "14W", Drivers: "Dual Passive Radiators", Battery: "7 hrs", Waterproof: "IPX5", Codec: "SBC", Range: "33 ft", Charging: "Micro-USB", MultiPair: "No" },
          stores: [{ name: "Flipkart", price: 2499 }, { name: "Amazon", price: 2799 }],
          verdict: "Best budget speaker" },
    ],
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmt(n: number) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function isWinner(key: string, type: string, products: CompareProduct[], productIndex: number): boolean {
    if (products.length < 2) return false;
    const p = products[productIndex];
    if (type === "price") return p.bestPrice === Math.min(...products.map(x => x.bestPrice));
    if (type === "discount") return p.discount === Math.max(...products.map(x => x.discount));
    if (type === "rating") return p.rating === Math.max(...products.map(x => x.rating));
    if (type === "number" && key === "reviewCount") return p.reviewCount === Math.max(...products.map(x => x.reviewCount));
    if (type === "spec") {
        const specKey = key.replace("spec_", "");
        const getNum = (s: string) => parseFloat(s.replace(/[^0-9.]/g, "")) || 0;
        const vals = products.map(x => getNum(x.specs[specKey] || "0"));
        const current = getNum(p.specs[specKey] || "0");
        if (current === 0) return false;
        return current === Math.max(...vals);
    }
    return false;
}

function getCellValue(rowKey: string, type: string, product: CompareProduct): React.ReactNode {
    if (type === "price") return fmt(product.bestPrice);
    if (type === "price_muted") return product.mrp ? fmt(product.mrp) : "—";
    if (type === "discount") return `${product.discount}% off`;
    if (type === "stores") return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {product.stores.map(s => <span key={s.name} className="cmp-store-pill">{s.name}</span>)}
        </div>
    );
    if (type === "rating") return (
        <span>
            <span style={{ color: "#f59e0b" }}>{"★".repeat(Math.round(product.rating))}</span>
            {" "}<span style={{ color: "#7a9bc4" }}>{product.rating.toFixed(1)}</span>
        </span>
    );
    if (type === "number") return product.reviewCount.toLocaleString("en-IN");
    if (type === "verdict") return <span style={{ fontSize: 12, fontStyle: "italic" }}>{product.verdict}</span>;
    if (type === "spec") {
        const specKey = rowKey.replace("spec_", "");
        return product.specs[specKey] || "—";
    }
    return "—";
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function ComparePage() {
    const [activeCategory, setActiveCategory] = useState<string>("smartphones");
    const [selected, setSelected] = useState<(CompareProduct | null)[]>([null, null, null]);
    const [search, setSearch] = useState("");
    const [searchSlot, setSearchSlot] = useState<number | null>(null);
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const [showProductBrowser, setShowProductBrowser] = useState(false);

    const activeProducts = selected.filter(Boolean) as CompareProduct[];
    const catInfo = CATEGORIES.find(c => c.id === activeCategory)!;
    const allProducts = PRODUCTS_BY_CATEGORY[activeCategory] || [];

    // Switch category → reset slots
    const switchCategory = (catId: string) => {
        setActiveCategory(catId);
        setSelected([null, null, null]);
        setSearchSlot(null);
        setSearch("");
        setCollapsed({});
        setShowProductBrowser(false);
    };

    const toggleCollapse = (id: string) => setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

    const addProduct = useCallback((slot: number, product: CompareProduct) => {
        setSelected(prev => { const n = [...prev]; n[slot] = product; return n; });
        setSearchSlot(null);
        setSearch("");
    }, []);

    const removeProduct = (slot: number) => {
        setSelected(prev => { const n = [...prev]; n[slot] = null; return n; });
    };

    const filteredProducts = useMemo(() =>
        search.length > 0
            ? allProducts.filter(p =>
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.brand.toLowerCase().includes(search.toLowerCase())
            )
            : allProducts
    , [search, allProducts]);

    // Category-aware spec sections
    const specSections: SpecSection[] = [
        PRICING_SECTION,
        RATINGS_SECTION,
        {
            id: "specs",
            label: `KEY SPECS — ${catInfo.label.toUpperCase()}`,
            rows: SPEC_ROWS_BY_CATEGORY[activeCategory] || [],
        },
    ];

    return (
        <div className="cmp-page">
            {/* ── Page Header ── */}
            <div className="cmp-header">
                <div className="container">
                    <div className="cmp-header-inner">
                        <div>
                            <h1 className="cmp-title">Compare Products</h1>
                            <p className="cmp-subtitle">Choose a category, pick up to 3 products, and compare specs side‑by‑side</p>
                        </div>
                        <Link href="/search" className="btn btn-outline" style={{ fontSize: 12, padding: "8px 16px" }}>
                            ← Back to Search
                        </Link>
                    </div>
                </div>
            </div>

            <div className="container">
                {/* ── Category Tabs ── */}
                <div className="cmp-cat-tabs">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            className={`cmp-cat-tab${activeCategory === cat.id ? " cmp-cat-tab--active" : ""}`}
                            onClick={() => switchCategory(cat.id)}
                        >
                            <span className="cmp-cat-tab-icon">{cat.icon}</span>
                            <span className="cmp-cat-tab-label">{cat.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── Product Slots ── */}
                <div className="cmp-selector-grid">
                    {selected.map((product, slotIdx) => (
                        <div key={slotIdx} className={`cmp-slot${product ? " cmp-slot--filled" : " cmp-slot--empty"}`}>
                            {product ? (
                                <>
                                    <button className="cmp-slot-remove" onClick={() => removeProduct(slotIdx)}>×</button>
                                    <div className="cmp-slot-icon">{product.icon}</div>
                                    <div className="cmp-slot-brand">{product.brand}</div>
                                    <div className="cmp-slot-name">{product.name}</div>
                                    <div className="cmp-slot-price">{fmt(product.bestPrice)}</div>
                                    <div className="cmp-slot-store">at {product.bestStore}</div>
                                    <div className="cmp-slot-discount">↓ {product.discount}% off MRP</div>
                                </>
                            ) : searchSlot === slotIdx ? (
                                <div className="cmp-slot-search" onClick={e => e.stopPropagation()}>
                                    <input
                                        autoFocus
                                        className="cmp-search-input"
                                        placeholder={`Search ${catInfo.label}...`}
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                    <div className="cmp-suggestions">
                                        {filteredProducts.length === 0 ? (
                                            <div className="cmp-no-results">No results found</div>
                                        ) : (
                                            filteredProducts.map(p => (
                                                <div key={p.id} className="cmp-suggestion-item" onClick={() => addProduct(slotIdx, p)}>
                                                    <span className="cmp-sug-icon">{p.icon}</span>
                                                    <div>
                                                        <div className="cmp-sug-name">{p.name}</div>
                                                        <div className="cmp-sug-price">{fmt(p.bestPrice)} · {p.brand}</div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    <button className="cmp-cancel-btn" onClick={() => { setSearchSlot(null); setSearch(""); }}>
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button className="cmp-add-btn" onClick={() => setSearchSlot(slotIdx)}>
                                    <span className="cmp-plus-icon">+</span>
                                    <span className="cmp-add-label">Add {catInfo.label}</span>
                                    <span className="cmp-add-hint">Search or browse below</span>
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* ── Product Browser ── */}
                <div className="cmp-browser-bar">
                    <div className="cmp-browser-title">
                        {catInfo.icon} {catInfo.label} — {allProducts.length} products available
                    </div>
                    <button
                        className="cmp-browser-toggle"
                        onClick={() => setShowProductBrowser(prev => !prev)}
                    >
                        {showProductBrowser ? "Hide Products ▴" : "Browse All Products ▾"}
                    </button>
                </div>

                {showProductBrowser && (
                    <div className="cmp-browser-grid">
                        {allProducts.map(p => {
                            const isSelected = selected.some(s => s?.id === p.id);
                            const firstEmpty = selected.findIndex(s => s === null);
                            return (
                                <div key={p.id} className={`cmp-browser-card${isSelected ? " cmp-browser-card--selected" : ""}`}>
                                    <div className="cmp-browser-icon">{p.icon}</div>
                                    <div className="cmp-browser-brand">{p.brand}</div>
                                    <div className="cmp-browser-name">{p.name}</div>
                                    <div className="cmp-browser-price">{fmt(p.bestPrice)}</div>
                                    <div className="cmp-browser-rating">
                                        <span style={{ color: "#f59e0b" }}>★</span> {p.rating} · {p.reviewCount.toLocaleString("en-IN")} reviews
                                    </div>
                                    {isSelected ? (
                                        <div className="cmp-browser-added">✓ Added</div>
                                    ) : firstEmpty !== -1 ? (
                                        <button className="cmp-browser-add-btn" onClick={() => addProduct(firstEmpty, p)}>
                                            + Add to Compare
                                        </button>
                                    ) : (
                                        <div className="cmp-browser-full">Slots full</div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ── Empty State ── */}
                {activeProducts.length < 2 && (
                    <div className="cmp-empty-state">
                        <div className="cmp-empty-icon">⚖️</div>
                        <div className="cmp-empty-title">Add at least 2 {catInfo.label} to start comparing</div>
                        <div className="cmp-empty-sub">Click a slot above to search, or browse all products</div>
                        <div className="cmp-empty-slots">
                            <div className="cmp-empty-slot-card"><span className="cmp-empty-slot-plus">+</span></div>
                            <div className="cmp-empty-vs">VS</div>
                            <div className="cmp-empty-slot-card"><span className="cmp-empty-slot-plus">+</span></div>
                        </div>
                    </div>
                )}

                {/* ── Comparison Table ── */}
                {activeProducts.length >= 2 && (
                    <div className="cmp-table-wrap">
                        <div className="cmp-table-scroll">
                            <div className="cmp-table">
                                {/* Table header */}
                                <div className="cmp-row cmp-thead">
                                    <div className="cmp-cell cmp-cell--label cmp-cell--head" />
                                    {selected.map((product, si) => product && (
                                        <div key={si} className="cmp-cell cmp-cell--head">
                                            <div className="cmp-th-icon">{product.icon}</div>
                                            <div className="cmp-th-name">{product.name}</div>
                                            <div className="cmp-th-brand">{product.brand}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Sections */}
                                {specSections.map(section => (
                                    <div key={section.id} className="cmp-section">
                                        <div className="cmp-row cmp-section-header" onClick={() => toggleCollapse(section.id)}>
                                            <div className="cmp-cell cmp-cell--label cmp-section-label">{section.label}</div>
                                            {selected.map((product, si) => product && <div key={si} className="cmp-cell cmp-section-spacer" />)}
                                            <span className="cmp-collapse-icon">{collapsed[section.id] ? "▸" : "▾"}</span>
                                        </div>

                                        {!collapsed[section.id] && section.rows.map((row, rowIdx) => (
                                            <div key={row.key} className={`cmp-row cmp-data-row${rowIdx % 2 === 0 ? " cmp-row--alt" : ""}`}>
                                                <div className="cmp-cell cmp-cell--label cmp-spec-label">{row.label}</div>
                                                {selected.map((product, si) => {
                                                    if (!product) return null;
                                                    const win = isWinner(row.key, row.type, activeProducts, activeProducts.indexOf(product));
                                                    return (
                                                        <div key={si} className={`cmp-cell cmp-cell--value${win ? " cmp-cell--win" : ""}`}>
                                                            {win
                                                                ? <span className="cmp-win-pill">{getCellValue(row.key, row.type, product)}</span>
                                                                : getCellValue(row.key, row.type, product)
                                                            }
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ))}
                                    </div>
                                ))}

                                {/* Buy row */}
                                <div className="cmp-row cmp-buy-row">
                                    <div className="cmp-cell cmp-cell--label" />
                                    {selected.map((product, si) => product && (
                                        <div key={si} className="cmp-cell cmp-buy-cell">
                                            <a href="#" className="cmp-buy-btn">Buy at {product.bestStore} →</a>
                                            <div className="cmp-buy-sub">{fmt(product.bestPrice)}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
