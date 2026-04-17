import React, { useEffect, useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BASELINE, SCENARIOS } from "@/lib/mockData";
import { projectedScore, projectedOutlook } from "@/lib/scoreLogic";
import {
    X,
    RotateCcw,
    TrendingUp,
    TrendingDown,
    Percent,
    User,
    Info,
} from "lucide-react";

const LEVER_DEFS = [
    {
        key: "ownerSalary",
        label: "Owner salary",
        helper: "Normalize what the business pays you",
        icon: User,
        min: 100000,
        max: 250000,
        step: 1000,
        unit: "$",
        format: (v) => `$${(v / 1000).toFixed(0)}k`,
    },
    {
        key: "growthRate",
        label: "Growth rate",
        helper: "Model a slower or faster next 12 months",
        icon: TrendingUp,
        min: -5,
        max: 20,
        step: 1,
        unit: "%",
        format: (v) => `${v >= 0 ? "+" : ""}${v}%`,
    },
    {
        key: "costRatio",
        label: "Operating cost ratio",
        helper: "See what leaner overhead does to health",
        icon: Percent,
        min: 45,
        max: 70,
        step: 1,
        unit: "%",
        format: (v) => `${v}%`,
    },
];

function LeverCard({ def, value, onChange, highlighted, delta }) {
    const Icon = def.icon;
    const [focused, setFocused] = useState(false);
    const [draft, setDraft] = useState(null);

    const displayed =
        draft !== null
            ? draft
            : def.unit === "$"
              ? Math.round(value).toLocaleString("en-US")
              : value;

    const commitDraft = () => {
        if (draft === null) return;
        const raw = String(draft).replace(/[^\d.-]/g, "");
        const n = Number(raw);
        if (!Number.isNaN(n) && raw !== "") {
            onChange(Math.max(def.min, Math.min(def.max, n)));
        }
        setDraft(null);
    };

    return (
        <div
            className={`group rounded-xl border bg-white p-4 transition-all ${
                highlighted || focused
                    ? "border-ochre-400 shadow-[0_0_0_3px_rgba(217,119,6,0.12)]"
                    : "border-neutral-200"
            }`}
            data-testid={`lever-${def.key}`}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-md bg-neutral-100 text-neutral-700">
                        <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                        <div className="font-serif text-[14px] leading-tight text-neutral-900">
                            {def.label}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                            {def.helper}
                        </div>
                    </div>
                </div>

                {delta !== 0 && delta !== undefined && (
                    <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                            delta > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-ochre-50 text-ochre-800"
                        }`}
                    >
                        {delta > 0 ? (
                            <TrendingUp className="h-2.5 w-2.5" />
                        ) : (
                            <TrendingDown className="h-2.5 w-2.5" />
                        )}
                        {delta > 0 ? "+" : ""}
                        {delta}
                    </span>
                )}
            </div>

            <div className="mt-4 flex items-center justify-between">
                <div className="font-mono text-[11px] text-neutral-400 tabular">
                    {def.format(def.min)} – {def.format(def.max)}
                </div>
                <div className="flex items-center gap-1">
                    {def.unit === "$" && (
                        <span className="text-xs text-neutral-400">$</span>
                    )}
                    <Input
                        value={displayed}
                        onChange={(e) => setDraft(e.target.value)}
                        onFocus={() => setFocused(true)}
                        onBlur={() => {
                            setFocused(false);
                            commitDraft();
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        className="h-7 w-20 rounded-md border-neutral-200 text-right text-[13px] tabular focus-visible:ring-ochre-600"
                        data-testid={`lever-${def.key}-input`}
                    />
                    {def.unit === "%" && (
                        <span className="text-xs text-neutral-400">%</span>
                    )}
                </div>
            </div>

            <div className="mt-3">
                <Slider
                    value={[value]}
                    min={def.min}
                    max={def.max}
                    step={def.step}
                    onValueChange={(v) => onChange(v[0])}
                    className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4 [&_[role=slider]]:border-2 [&_[role=slider]]:border-ochre-600 [&_[role=slider]]:bg-white [&_[role=slider]]:shadow [&_span:first-child]:h-1.5 [&_span:first-child]:bg-neutral-200 [&_span:first-child_span]:bg-ochre-600"
                    data-testid={`${def.key}-slider`}
                />
                {/* Baseline marker */}
                <div className="relative h-0">
                    <div
                        className="absolute -top-[10px] h-2 w-px bg-neutral-400/70"
                        style={{
                            left: `${((BASELINE[def.key] - def.min) / (def.max - def.min)) * 100}%`,
                        }}
                        title={`Baseline: ${def.format(BASELINE[def.key])}`}
                    />
                </div>
            </div>
        </div>
    );
}

/**
 * Inline simulator rail — slides in from the right, no dark overlay.
 * The dashboard compresses to make room via padding on the parent.
 */
export default function AssumptionsPanel({
    open,
    onClose,
    levers,
    setLevers,
    resetLevers,
    focusLever,
}) {
    const [scenario, setScenario] = useState("current");
    const [highlight, setHighlight] = useState(focusLever);

    useEffect(() => {
        if (open && focusLever) {
            setHighlight(focusLever);
            const t = setTimeout(() => setHighlight(null), 1400);
            return () => clearTimeout(t);
        }
    }, [open, focusLever]);

    const projected = useMemo(() => projectedScore(levers), [levers]);
    const outlook = useMemo(() => projectedOutlook(levers), [levers]);
    const current = 67;
    const delta = projected - current;

    const chooseScenario = (key) => {
        setScenario(key);
        setLevers(SCENARIOS[key]);
    };

    const leverDeltas = useMemo(() => {
        const out = {};
        LEVER_DEFS.forEach((d) => {
            const onlyThis = { ...BASELINE, [d.key]: levers[d.key] };
            out[d.key] = projectedScore(onlyThis) - 67;
        });
        return out;
    }, [levers]);

    return (
        <aside
            aria-hidden={!open}
            aria-label="Scenario simulator"
            className={`fixed right-0 top-0 z-40 flex h-screen w-[360px] flex-col border-l border-neutral-200 bg-[#FBF8F1] shadow-[-14px_0_36px_-24px_rgba(17,24,39,0.14)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? "translate-x-0" : "translate-x-full pointer-events-none"
            }`}
            data-testid="assumptions-sheet"
        >
            {/* Header */}
            <div className="border-b border-neutral-200/70 px-5 pb-4 pt-5">
                <div className="flex items-center justify-between">
                    <div className="text-[10px] uppercase tracking-[0.22em] text-ochre-700">
                        Simulator
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-white hover:text-neutral-900"
                        data-testid="close-panel-btn"
                        aria-label="Close simulator"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <h2 className="mt-1.5 font-serif text-[22px] leading-tight tracking-tight text-neutral-900">
                    Change the score
                </h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-500">
                    Edit a few business levers and see the impact immediately.
                </p>

                {/* Score comparison — compact */}
                <div className="mt-4 flex items-stretch gap-2 rounded-lg border border-neutral-200 bg-white p-2">
                    <div className="flex-1 rounded-md px-2.5 py-1.5">
                        <div className="text-[9px] uppercase tracking-[0.2em] text-neutral-400">
                            Current
                        </div>
                        <div className="mt-0.5 font-serif text-[26px] leading-none tabular text-neutral-500">
                            {current}
                            <span className="text-[13px] text-neutral-300">/100</span>
                        </div>
                    </div>
                    <div className="w-px self-stretch bg-neutral-200" />
                    <div className="flex-1 rounded-md bg-ochre-50/60 px-2.5 py-1.5 ring-1 ring-inset ring-ochre-200">
                        <div className="flex items-center justify-between">
                            <div className="text-[9px] uppercase tracking-[0.2em] text-ochre-700">
                                Projected
                            </div>
                            <span
                                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                    delta > 0
                                        ? "bg-emerald-100 text-emerald-700"
                                        : delta < 0
                                          ? "bg-white text-ochre-800 ring-1 ring-inset ring-ochre-200"
                                          : "bg-white/60 text-neutral-500"
                                }`}
                                data-testid="projected-delta"
                            >
                                {delta > 0 ? "+" : ""}
                                {delta} pts
                            </span>
                        </div>
                        <div
                            className="mt-0.5 font-serif text-[26px] leading-none tabular text-ochre-700"
                            data-testid="projected-score"
                        >
                            {projected}
                            <span className="text-[13px] text-ochre-400">/100</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Scenario tabs */}
            <div className="px-5 pt-3">
                <Tabs value={scenario} onValueChange={chooseScenario}>
                    <TabsList
                        className="w-full justify-start gap-1 rounded-lg bg-neutral-100/70 p-0.5"
                        data-testid="scenario-tabs"
                    >
                        <TabsTrigger
                            value="current"
                            className="flex-1 text-[12px] data-[state=active]:bg-white"
                            data-testid="scenario-current"
                        >
                            Current
                        </TabsTrigger>
                        <TabsTrigger
                            value="growth"
                            className="flex-1 text-[12px] data-[state=active]:bg-white"
                            data-testid="scenario-growth"
                        >
                            Growth plan
                        </TabsTrigger>
                        <TabsTrigger
                            value="exit"
                            className="flex-1 text-[12px] data-[state=active]:bg-white"
                            data-testid="scenario-exit"
                        >
                            Exit plan
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Levers */}
            <div className="thin-scroll flex-1 space-y-3 overflow-y-auto px-5 pb-4 pt-4">
                {LEVER_DEFS.map((d) => (
                    <LeverCard
                        key={d.key}
                        def={d}
                        value={levers[d.key]}
                        onChange={(v) => setLevers({ ...levers, [d.key]: v })}
                        highlighted={highlight === d.key}
                        delta={leverDeltas[d.key]}
                    />
                ))}

                <div className="flex items-start gap-2 rounded-lg bg-white/70 px-3 py-2.5 text-[11px] leading-relaxed text-neutral-500 ring-1 ring-inset ring-neutral-200/80">
                    <Info className="mt-0.5 h-3 w-3 flex-shrink-0 text-neutral-400" />
                    <span>
                        12-month outlook{" "}
                        <span className="font-medium text-neutral-900 tabular">
                            {outlook}/100
                        </span>{" "}
                        — moves with growth and margin.
                    </span>
                </div>
            </div>

            {/* Sticky bottom — Reset only (changes are live, no Apply) */}
            <div className="border-t border-neutral-200/70 bg-[#FBF8F1] px-5 py-3">
                <Button
                    variant="ghost"
                    onClick={() => {
                        resetLevers();
                        setScenario("current");
                    }}
                    className="h-9 w-full gap-2 rounded-lg border border-neutral-200 bg-white text-[12.5px] font-medium text-neutral-700 hover:bg-neutral-50"
                    data-testid="reset-btn"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset to baseline
                </Button>
            </div>
        </aside>
    );
}
