import React, { useEffect, useRef, useState } from "react";
import {
    AreaChart,
    Area,
    ResponsiveContainer,
    XAxis,
    YAxis,
    LineChart,
    Line,
    Tooltip,
    CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/card";
import {
    Tooltip as UiTooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { BUSINESS } from "@/lib/mockData";
import {
    projectedGrossMargin,
    projectedSDE,
    projectedGrowth,
    projectedOutlook,
} from "@/lib/scoreLogic";
import { TrendingUp, TrendingDown, Info } from "lucide-react";

/* ---------- Shared helpers ---------- */
const statusTone = {
    Strong: "text-emerald-700 bg-emerald-50 border-emerald-100",
    Stable: "text-neutral-700 bg-neutral-100 border-neutral-200",
    Healthy: "text-emerald-700 bg-emerald-50 border-emerald-100",
    Watch: "text-ochre-800 bg-ochre-50 border-ochre-200",
    Improving: "text-emerald-700 bg-emerald-50 border-emerald-100",
};

function StatusBadge({ status }) {
    const cls =
        statusTone[status] || "text-neutral-700 bg-neutral-100 border-neutral-200";
    const dotCls =
        {
            Strong: "bg-emerald-500",
            Stable: "bg-neutral-400",
            Healthy: "bg-emerald-500",
            Watch: "bg-ochre-600",
            Improving: "bg-emerald-500",
        }[status] || "bg-neutral-400";
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide ${cls}`}
            data-testid={`status-${status.toLowerCase()}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
            {status}
        </span>
    );
}

function Label({ children }) {
    return (
        <div className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
            {children}
        </div>
    );
}

function useTween(value, dur = 450) {
    const [out, setOut] = useState(value);
    const prev = useRef(value);
    useEffect(() => {
        const from = prev.current;
        const to = value;
        if (from === to) return;
        const start = performance.now();
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        let raf;
        const tick = (now) => {
            const t = Math.min(1, (now - start) / dur);
            setOut(from + (to - from) * ease(t));
            if (t < 1) raf = requestAnimationFrame(tick);
            else prev.current = to;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value, dur]);
    return out;
}

function usePulseOnChange(value) {
    const [pulse, setPulse] = useState(false);
    const prev = useRef(value);
    useEffect(() => {
        if (prev.current !== value) {
            setPulse(true);
            prev.current = value;
            const t = setTimeout(() => setPulse(false), 900);
            return () => clearTimeout(t);
        }
    }, [value]);
    return pulse;
}

function DeltaPill({ delta, suffix = "" }) {
    if (delta === 0 || delta === undefined) return null;
    const positive = delta > 0;
    const Icon = positive ? TrendingUp : TrendingDown;
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                positive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-ochre-50 text-ochre-800"
            }`}
        >
            <Icon className="h-3 w-3" />
            {positive ? "+" : ""}
            {delta}
            {suffix}
        </span>
    );
}

/* ---------- Cards ---------- */

function RevenueCard({ levers, stagger }) {
    const data = BUSINESS.revenueMonths.map((d, i) => ({
        m: d.m,
        v: Math.round(d.v * (1 + (levers.growthRate - BUSINESS.yoyGrowth) * 0.008 * i)),
    }));
    return (
        <Card
            className="animate-fade-up group relative col-span-12 cursor-default rounded-2xl border-neutral-200 bg-white p-6 transition-shadow hover:shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_18px_32px_-20px_rgba(17,24,39,0.15)] md:col-span-6 lg:col-span-8"
            style={{ animationDelay: `${stagger}ms` }}
            data-testid="card-revenue"
        >
            <div className="flex items-start justify-between">
                <div>
                    <Label>Revenue trend</Label>
                    <div className="mt-2 flex items-baseline gap-3">
                        <div className="font-serif text-3xl tracking-tight text-neutral-900 tabular">
                            ${(BUSINESS.annualRevenue / 1e6).toFixed(2)}M
                        </div>
                        <span className="text-xs text-neutral-500">
                            last 12 months
                        </span>
                    </div>
                </div>
                <StatusBadge status="Stable" />
            </div>

            <div className="mt-6 h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.28} />
                                <stop offset="60%" stopColor="#FDE68A" stopOpacity={0.22} />
                                <stop offset="100%" stopColor="#FDE68A" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        {/* Faint vertical month grid lines */}
                        <CartesianGrid
                            vertical
                            horizontal={false}
                            stroke="#F3F1EC"
                            strokeDasharray="2 4"
                        />
                        <XAxis
                            dataKey="m"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: "#9CA3AF", fontSize: 11 }}
                            dy={6}
                        />
                        <YAxis hide domain={["dataMin - 5000", "dataMax + 5000"]} />
                        <Tooltip
                            cursor={{ stroke: "#E5E7EB", strokeDasharray: "4 4" }}
                            contentStyle={{
                                borderRadius: 8,
                                border: "1px solid #E5E7EB",
                                fontSize: 12,
                                fontFamily: "Inter",
                                boxShadow: "0 4px 12px -4px rgba(17,24,39,0.1)",
                            }}
                            formatter={(v) => [`$${(v / 1000).toFixed(0)}k`, "Revenue"]}
                        />
                        <Area
                            type="monotone"
                            dataKey="v"
                            stroke="#D97706"
                            strokeWidth={2.5}
                            fill="url(#revFill)"
                            dot={false}
                            activeDot={{
                                r: 4,
                                fill: "#D97706",
                                stroke: "#fff",
                                strokeWidth: 2,
                            }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
}

function GrossMarginCard({ levers, onOpenPanel, stagger }) {
    const margin = projectedGrossMargin(levers);
    const animMargin = useTween(margin);
    const pulse = usePulseOnChange(margin);
    const delta = margin - BUSINESS.grossMargin;

    return (
        <Card
            onClick={() => onOpenPanel("costRatio")}
            className={`animate-fade-up group relative col-span-12 cursor-pointer rounded-2xl border bg-white p-6 transition-all hover:shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_18px_32px_-20px_rgba(17,24,39,0.15)] md:col-span-6 lg:col-span-4 ${
                pulse ? "border-ochre-400 ring-border-pulse" : "border-neutral-200"
            }`}
            style={{ animationDelay: `${stagger}ms` }}
            data-testid="card-gross-margin"
        >
            <div className="flex items-start justify-between">
                <div>
                    <Label>Gross margin</Label>
                    <div className="mt-2 flex items-baseline gap-2 tabular">
                        <div className="font-serif text-4xl tracking-tight text-neutral-900">
                            {animMargin.toFixed(0)}%
                        </div>
                        <DeltaPill delta={delta} suffix="%" />
                    </div>
                </div>
                <StatusBadge status="Watch" />
            </div>

            {/* Benchmark band */}
            <div className="mt-8">
                <div className="relative h-2 overflow-hidden rounded-full bg-neutral-100">
                    <div
                        className="h-full bg-ochre-600 transition-all duration-500"
                        style={{ width: `${Math.min(100, animMargin * 2)}%` }}
                    />
                    <div className="absolute inset-y-0 left-[50%] w-px bg-neutral-300" />
                    <div className="absolute inset-y-0 left-[80%] w-px bg-neutral-300" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-400">
                    <span>Low</span>
                    <span className="text-neutral-500">Industry 25–40%</span>
                    <span>High</span>
                </div>
            </div>

            <div className="mt-5 text-xs text-neutral-500">
                Under pressure from overhead creep.
            </div>
        </Card>
    );
}

function SDECard({ levers, onOpenPanel, stagger }) {
    const sde = projectedSDE(levers);
    const anim = useTween(sde);
    const pulse = usePulseOnChange(sde);
    const delta = Math.round((sde - BUSINESS.ownerSDE) / 1000);

    // Benchmark visualization: $0 — $500k range, peer range 200–350k highlighted
    const markerPct = Math.max(2, Math.min(98, (anim / 500000) * 100));

    return (
        <Card
            onClick={() => onOpenPanel("ownerSalary")}
            className={`animate-fade-up group col-span-12 cursor-pointer rounded-2xl border bg-white p-6 transition-all hover:shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_18px_32px_-20px_rgba(17,24,39,0.15)] md:col-span-6 lg:col-span-4 ${
                pulse ? "border-ochre-400 ring-border-pulse" : "border-neutral-200"
            }`}
            style={{ animationDelay: `${stagger}ms` }}
            data-testid="card-sde"
        >
            <div className="flex items-start justify-between">
                <div>
                    <Label>
                        <span className="inline-flex items-center gap-1">
                            Owner earnings
                            <TooltipProvider delayDuration={150}>
                                <UiTooltip>
                                    <TooltipTrigger
                                        asChild
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <span className="inline-flex cursor-help items-center gap-0.5 text-neutral-400 hover:text-neutral-600">
                                            (SDE)
                                            <Info className="h-2.5 w-2.5" />
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent
                                        side="top"
                                        className="max-w-[240px] bg-neutral-900 text-[11px] leading-relaxed text-white"
                                    >
                                        <strong>Seller's Discretionary Earnings</strong>
                                        <br />
                                        What an owner actually takes home — profit plus
                                        owner pay plus perks.
                                    </TooltipContent>
                                </UiTooltip>
                            </TooltipProvider>
                        </span>
                    </Label>
                    <div className="mt-2 flex items-baseline gap-2 tabular">
                        <div className="font-serif text-4xl tracking-tight text-neutral-900">
                            ${(anim / 1000).toFixed(0)}k
                        </div>
                        <DeltaPill delta={delta} suffix="k" />
                    </div>
                </div>
                <StatusBadge status="Strong" />
            </div>

            {/* Benchmark range */}
            <div className="mt-8">
                <div className="relative h-3 rounded-full bg-neutral-100">
                    {/* Peer range 200–350k (40% — 70%) */}
                    <div
                        className="absolute inset-y-0 rounded-full bg-ochre-100/80 ring-1 ring-inset ring-ochre-200"
                        style={{ left: "40%", width: "30%" }}
                    />
                    {/* Marker */}
                    <div
                        className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ochre-600 shadow-md transition-all duration-500"
                        style={{ left: `${markerPct}%` }}
                        data-testid="sde-marker"
                    />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-400">
                    <span>$0</span>
                    <span className="text-ochre-700">Peers $200–350k</span>
                    <span>$500k</span>
                </div>
            </div>

            <div className="mt-5 text-xs text-neutral-500">
                What you'd actually take home as the owner.
            </div>
        </Card>
    );
}

/* Growth card — 6-year mini bar chart */
const GROWTH_HISTORY = [
    { y: 2020, v: -3 },
    { y: 2021, v: 6 },
    { y: 2022, v: 9 },
    { y: 2023, v: 4 },
    { y: 2024, v: 7 },
    { y: 2025, v: 8 },
];

function GrowthCard({ levers, stagger }) {
    const g = projectedGrowth(levers);
    const anim = useTween(g);
    const pulse = usePulseOnChange(g);
    const delta = g - BUSINESS.yoyGrowth;
    const status = g >= 10 ? "Strong" : g >= 5 ? "Healthy" : g >= 0 ? "Stable" : "Watch";

    // Build series: historical + current (projected) year highlighted
    const series = [...GROWTH_HISTORY, { y: 2026, v: anim, current: true }];
    const max = Math.max(...series.map((s) => Math.max(0, s.v)), 10);
    const min = Math.min(...series.map((s) => Math.min(0, s.v)), -3);
    const range = max - min;

    return (
        <Card
            className={`animate-fade-up col-span-12 rounded-2xl border bg-white p-6 transition-all hover:shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_18px_32px_-20px_rgba(17,24,39,0.15)] md:col-span-6 lg:col-span-4 ${
                pulse ? "border-ochre-400 ring-border-pulse" : "border-neutral-200"
            }`}
            style={{ animationDelay: `${stagger}ms` }}
            data-testid="card-growth"
        >
            <div className="flex items-start justify-between">
                <div>
                    <Label>Growth vs previous years</Label>
                    <div className="mt-2 flex items-baseline gap-2 tabular">
                        <div className="font-serif text-4xl tracking-tight text-neutral-900">
                            {g >= 0 ? "+" : ""}
                            {anim.toFixed(1)}%
                        </div>
                        <DeltaPill delta={Number(delta.toFixed(1))} suffix="%" />
                    </div>
                </div>
                <StatusBadge status={status} />
            </div>

            {/* 6-year mini bar chart */}
            <div className="mt-6">
                <div className="flex h-[78px] items-end gap-2">
                    {series.map((s) => {
                        const posFrac = max > 0 ? Math.max(0, s.v) / max : 0;
                        const negFrac = min < 0 ? Math.min(0, s.v) / min : 0;
                        const isCurrent = s.current;
                        return (
                            <div
                                key={s.y}
                                className="flex flex-1 flex-col items-center justify-end"
                            >
                                <div className="relative flex h-full w-full flex-col items-center justify-end">
                                    {s.v >= 0 ? (
                                        <div
                                            className={`w-full rounded-sm transition-all duration-500 ${
                                                isCurrent
                                                    ? "bg-ochre-600"
                                                    : "bg-neutral-200"
                                            }`}
                                            style={{
                                                height: `${Math.max(4, posFrac * 64)}px`,
                                            }}
                                        />
                                    ) : (
                                        <div
                                            className={`absolute top-1/2 w-full rounded-sm ${
                                                isCurrent
                                                    ? "bg-ochre-600"
                                                    : "bg-neutral-300"
                                            }`}
                                            style={{
                                                height: `${Math.max(4, negFrac * 14)}px`,
                                            }}
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="mt-1.5 flex gap-2">
                    {series.map((s) => (
                        <div
                            key={s.y}
                            className={`flex-1 text-center font-mono text-[10px] tabular ${
                                s.current ? "font-medium text-ochre-700" : "text-neutral-400"
                            }`}
                        >
                            {String(s.y).slice(2)}
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}

function OutlookCard({ levers, stagger }) {
    const o = projectedOutlook(levers);
    const anim = useTween(o);
    const pulse = usePulseOnChange(o);
    const delta = o - BUSINESS.outlook;

    const trend = Array.from({ length: 12 }, (_, i) => ({
        m: i,
        v: 67 + (o - 67) * (i / 11),
    }));

    return (
        <Card
            className={`animate-fade-up col-span-12 rounded-2xl border bg-white p-6 transition-all hover:shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_18px_32px_-20px_rgba(17,24,39,0.15)] md:col-span-6 lg:col-span-4 ${
                pulse ? "border-ochre-400 ring-border-pulse" : "border-neutral-200"
            }`}
            style={{ animationDelay: `${stagger}ms` }}
            data-testid="card-outlook"
        >
            <div className="flex items-start justify-between">
                <div>
                    <Label>12-month outlook</Label>
                    <div className="mt-2 flex items-baseline gap-2 tabular">
                        <div className="font-serif text-4xl tracking-tight text-neutral-900">
                            {anim.toFixed(0)}
                            <span className="text-base text-neutral-400">/100</span>
                        </div>
                        <DeltaPill delta={Math.round(delta)} />
                    </div>
                </div>
                <StatusBadge status="Improving" />
            </div>

            <div className="mt-6 h-[58px]">
                <ResponsiveContainer>
                    <LineChart data={trend} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                        <Line
                            type="monotone"
                            dataKey="v"
                            stroke="#D97706"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={true}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 text-xs text-neutral-500">
                If current trends hold through next year.
            </div>
        </Card>
    );
}

export default function MetricCards({ levers, onOpenPanel }) {
    return (
        <div className="grid grid-cols-12 gap-6" data-testid="metric-grid">
            <RevenueCard levers={levers} onOpenPanel={onOpenPanel} stagger={60} />
            <GrossMarginCard levers={levers} onOpenPanel={onOpenPanel} stagger={140} />
            <SDECard levers={levers} onOpenPanel={onOpenPanel} stagger={220} />
            <GrowthCard levers={levers} stagger={300} />
            <OutlookCard levers={levers} stagger={380} />
        </div>
    );
}
