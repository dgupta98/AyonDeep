import React, { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BASELINE, SCENARIOS } from "@/lib/mockData";
import { projectedScore, projectedOutlook } from "@/lib/scoreLogic";
import {
    X,
    RotateCcw,
    Check,
    TrendingUp,
    TrendingDown,
    Percent,
    User,
    Briefcase,
} from "lucide-react";

const LEVER_DEFS = [
    {
        key: "ownerSalary",
        label: "Owner salary",
        helper: "Normalize what the business pays you",
        why: "Buyers value a business that doesn't bleed when you leave.",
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
        why: "Faster growth lifts both score and valuation.",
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
        why: "Each point of cost you trim lifts margin directly.",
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
    const [draft, setDraft] = useState(null); // raw text while editing
    const pct = ((value - def.min) / (def.max - def.min)) * 100;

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
            className={`group rounded-xl border bg-white p-5 transition-all ${
                highlighted || focused
                    ? "border-ochre-400 shadow-[0_0_0_3px_rgba(217,119,6,0.12)]"
                    : "border-neutral-200"
            }`}
            data-testid={`lever-${def.key}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md bg-neutral-100 text-neutral-700">
                        <Icon className="h-4 w-4" />
                    </div>
                    <div>
                        <div className="font-serif text-[15px] text-neutral-900">
                            {def.label}
                        </div>
                        <div className="mt-0.5 text-[12px] leading-snug text-neutral-500">
                            {def.helper}
                        </div>
                    </div>
                </div>

                {delta !== 0 && delta !== undefined && (
                    <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            delta > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-ochre-50 text-ochre-800"
                        }`}
                    >
                        {delta > 0 ? (
                            <TrendingUp className="h-3 w-3" />
                        ) : (
                            <TrendingDown className="h-3 w-3" />
                        )}
                        {delta > 0 ? "+" : ""}
                        {delta} pts
                    </span>
                )}
            </div>

            <div className="mt-5 flex items-end justify-between">
                <div className="font-mono text-[13px] text-neutral-500 tabular">
                    {def.format(def.min)} — {def.format(def.max)}
                </div>
                <div className="flex items-center gap-2">
                    {def.unit === "$" && (
                        <span className="text-neutral-400">$</span>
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
                            if (e.key === "Enter") {
                                e.currentTarget.blur();
                            }
                        }}
                        className="h-8 w-24 rounded-md border-neutral-200 text-right text-sm tabular focus-visible:ring-ochre-600"
                        data-testid={`lever-${def.key}-input`}
                    />
                    {def.unit === "%" && <span className="text-neutral-400">%</span>}
                </div>
            </div>

            <div className="mt-4">
                <Slider
                    value={[value]}
                    min={def.min}
                    max={def.max}
                    step={def.step}
                    onValueChange={(v) => onChange(v[0])}
                    className="[&_[role=slider]]:h-5 [&_[role=slider]]:w-5 [&_[role=slider]]:border-2 [&_[role=slider]]:border-ochre-600 [&_[role=slider]]:bg-white [&_[role=slider]]:shadow [&_span:first-child]:h-1.5 [&_span:first-child]:bg-neutral-200 [&_span:first-child_span]:bg-ochre-600"
                    data-testid={`${def.key}-slider`}
                />
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-400">
                    <span>{def.format(def.min)}</span>
                    <span className="font-mono text-neutral-500 tabular">
                        {def.format(value)}
                    </span>
                    <span>{def.format(def.max)}</span>
                </div>
                {/* Baseline marker */}
                <div className="relative mt-1 h-0">
                    <div
                        className="absolute -top-[22px] h-2 w-px bg-neutral-400"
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

    // Per-lever delta if only that lever moved (vs baseline)
    const leverDeltas = useMemo(() => {
        const out = {};
        LEVER_DEFS.forEach((d) => {
            const onlyThis = { ...BASELINE, [d.key]: levers[d.key] };
            out[d.key] = projectedScore(onlyThis) - 67;
        });
        return out;
    }, [levers]);

    return (
        <Sheet open={open} onOpenChange={(v) => !v && onClose?.()}>
            <SheetContent
                side="right"
                className="w-[460px] p-0 sm:max-w-[460px] bg-white border-l border-neutral-200 flex flex-col"
                data-testid="assumptions-sheet"
            >
                {/* Header */}
                <div className="border-b border-neutral-100 px-6 pb-5 pt-6">
                    <div className="flex items-center justify-between">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                            Simulator
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                            data-testid="close-panel-btn"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <h2 className="mt-2 font-serif text-2xl tracking-tight text-neutral-900">
                        Change the score
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                        Edit a few business levers and see the impact immediately.
                    </p>

                    {/* Projection strip */}
                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
                        <div className="rounded-lg px-3 py-2">
                            <div className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                                Current
                            </div>
                            <div className="mt-1 font-serif text-3xl tabular text-neutral-500">
                                {current}
                                <span className="text-base text-neutral-300">/100</span>
                            </div>
                        </div>
                        <div className="rounded-lg bg-white px-3 py-2 shadow-[inset_0_0_0_1px_#D97706]">
                            <div className="flex items-center justify-between">
                                <div className="text-[10px] uppercase tracking-[0.18em] text-ochre-700">
                                    Projected
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                        delta > 0
                                            ? "bg-emerald-50 text-emerald-700"
                                            : delta < 0
                                              ? "bg-ochre-50 text-ochre-800"
                                              : "bg-neutral-100 text-neutral-500"
                                    }`}
                                    data-testid="projected-delta"
                                >
                                    {delta > 0 ? "+" : ""}
                                    {delta} pts
                                </span>
                            </div>
                            <div
                                className="mt-1 font-serif text-3xl tabular text-ochre-700"
                                data-testid="projected-score"
                            >
                                {projected}
                                <span className="text-base text-ochre-400">/100</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scenario tabs */}
                <div className="px-6 pt-4">
                    <Tabs value={scenario} onValueChange={chooseScenario}>
                        <TabsList
                            className="w-full justify-start gap-1 rounded-lg bg-neutral-100 p-1"
                            data-testid="scenario-tabs"
                        >
                            <TabsTrigger
                                value="current"
                                className="flex-1 data-[state=active]:bg-white"
                                data-testid="scenario-current"
                            >
                                Current
                            </TabsTrigger>
                            <TabsTrigger
                                value="growth"
                                className="flex-1 data-[state=active]:bg-white"
                                data-testid="scenario-growth"
                            >
                                Growth plan
                            </TabsTrigger>
                            <TabsTrigger
                                value="exit"
                                className="flex-1 data-[state=active]:bg-white"
                                data-testid="scenario-exit"
                            >
                                Exit plan
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Levers */}
                <div className="thin-scroll flex-1 space-y-4 overflow-y-auto px-6 pb-6 pt-5">
                    {LEVER_DEFS.map((d) => (
                        <LeverCard
                            key={d.key}
                            def={d}
                            value={levers[d.key]}
                            onChange={(v) =>
                                setLevers({ ...levers, [d.key]: v })
                            }
                            highlighted={highlight === d.key}
                            delta={leverDeltas[d.key]}
                        />
                    ))}

                    <div className="rounded-lg border border-dashed border-neutral-200 p-4 text-xs leading-relaxed text-neutral-500">
                        <Briefcase className="mr-2 inline h-3.5 w-3.5 text-neutral-400" />
                        Projected outlook:{" "}
                        <span className="font-medium text-neutral-900 tabular">
                            {outlook}/100
                        </span>{" "}
                        — moves with growth and margin.
                    </div>
                </div>

                {/* Sticky actions */}
                <div className="flex items-center justify-between gap-3 border-t border-neutral-100 bg-white px-6 py-4">
                    <Button
                        variant="ghost"
                        onClick={() => {
                            resetLevers();
                            setScenario("current");
                        }}
                        className="h-10 gap-2 rounded-full px-4 text-neutral-600 hover:bg-neutral-100"
                        data-testid="reset-btn"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset to baseline
                    </Button>
                    <Button
                        onClick={onClose}
                        className="h-10 gap-2 rounded-full bg-neutral-900 px-5 text-white hover:bg-neutral-800"
                        data-testid="apply-btn"
                    >
                        <Check className="h-4 w-4" />
                        Apply scenario
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
