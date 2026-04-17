import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { BUSINESS } from "@/lib/mockData";
import { projectedScore } from "@/lib/scoreLogic";
import MetricCards from "@/components/MetricCards";
import AssumptionsPanel from "@/components/AssumptionsPanel";
import {
    SlidersHorizontal,
    RotateCcw,
    Sparkles,
    Check,
    AlertCircle,
} from "lucide-react";

function MiniRing({ value, size = 44, stroke = 4 }) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const dash = c * (value / 100);
    return (
        <div className="relative inline-flex items-center justify-center">
            <svg width={size} height={size} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1EFEA" strokeWidth={stroke} />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c}`}
                    style={{ transition: "stroke-dasharray 400ms ease-out" }}
                />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-serif text-[13px] text-neutral-900 tabular">
                {value}
            </span>
        </div>
    );
}

export default function DashboardScreen({
    panelOpen,
    onOpenPanel,
    onClosePanel,
    focusLever,
    levers,
    setLevers,
    resetLevers,
    onRestart,
}) {
    const projected = useMemo(() => projectedScore(levers), [levers]);
    const delta = projected - 67;
    const isModified = delta !== 0;

    return (
        <>
            {/* Dashboard wrapper — compresses when panel opens */}
            <div
                className={`relative min-h-screen transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    panelOpen ? "pr-[360px]" : ""
                }`}
            >
                {/* Top app bar */}
                <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-between px-10 py-3.5">
                        <div className="flex items-center gap-3">
                            <div className="h-6 w-6 rounded-sm border border-neutral-900 bg-neutral-900" />
                            <span className="font-serif text-base tracking-tight text-neutral-900">
                                Contrarian Thinking
                            </span>
                            <span className="ml-2 border-l border-neutral-300 pl-3 text-[11px] uppercase tracking-[0.18em] text-neutral-500">
                                Health Dashboard
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                            <span>{BUSINESS.name}</span>
                            <span className="h-1 w-1 rounded-full bg-neutral-300" />
                            <span>{BUSINESS.location}</span>
                            <span className="h-1 w-1 rounded-full bg-neutral-300" />
                            <button
                                onClick={onRestart}
                                className="text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900"
                                data-testid="restart-btn"
                            >
                                Start over
                            </button>
                        </div>
                    </div>
                </header>

                {/* Sticky summary bar */}
                <section className="sticky top-[57px] z-20 border-b border-neutral-200/80 bg-background/95 backdrop-blur">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-10 py-5">
                        <div className="flex items-center gap-5">
                            <div className="flex items-center gap-3">
                                <MiniRing value={projected} size={52} stroke={5} />
                                <div>
                                    <div className="flex items-baseline gap-2">
                                        <span
                                            className="font-serif text-2xl leading-none text-neutral-900 tabular"
                                            data-testid="summary-score"
                                        >
                                            {projected}
                                            <span className="text-sm text-neutral-400">/100</span>
                                        </span>
                                        {isModified && (
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    delta > 0
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-ochre-50 text-ochre-800"
                                                }`}
                                                data-testid="summary-delta"
                                            >
                                                {delta > 0 ? "+" : ""}
                                                {delta} vs baseline
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">
                                        Business health
                                    </div>
                                </div>
                            </div>

                            <div className="hidden h-8 w-px bg-neutral-200 md:block" />

                            <div className="hidden max-w-md md:block">
                                <div className="font-serif text-[15px] text-neutral-900">
                                    {BUSINESS.interpretation}
                                    <span className="text-ochre-700">.</span>
                                </div>
                                <div className="text-xs text-neutral-500">
                                    Too much of this business still depends on you.
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {isModified && (
                                <Button
                                    variant="ghost"
                                    onClick={resetLevers}
                                    className="h-9 gap-2 rounded-full text-neutral-600 hover:bg-neutral-100"
                                    data-testid="summary-reset"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Reset
                                </Button>
                            )}
                            <Button
                                onClick={() => (panelOpen ? onClosePanel() : onOpenPanel())}
                                className={`h-10 gap-2 rounded-full px-5 text-white shadow-sm ${
                                    panelOpen
                                        ? "bg-neutral-900 hover:bg-neutral-800"
                                        : "bg-ochre-600 hover:bg-ochre-700"
                                }`}
                                data-testid="adjust-levers-btn"
                            >
                                <SlidersHorizontal className="h-4 w-4" />
                                {panelOpen ? "Close simulator" : "Test scenarios"}
                            </Button>
                        </div>
                    </div>
                </section>

                <main className="relative z-10 mx-auto max-w-[1440px] px-10 pb-20 pt-10">
                    {/* Section header */}
                    <div className="mb-6 flex items-end justify-between gap-6">
                        <div>
                            <div className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                                What we found
                            </div>
                            <h2 className="mt-2 font-serif text-[1.75rem] leading-tight tracking-tight text-neutral-900">
                                Five things that decide your valuation.
                            </h2>
                        </div>
                        <div className="hidden max-w-sm text-right text-xs leading-relaxed text-neutral-500 md:block">
                            Click any weak metric to jump straight to the lever that fixes it.
                        </div>
                    </div>

                    {/* Top drivers strip */}
                    <div
                        className="mb-8 flex flex-wrap items-center gap-2"
                        data-testid="top-drivers-strip"
                    >
                        <span className="mr-1 text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                            Top drivers
                        </span>
                        {BUSINESS.topDrivers.map((d) => {
                            const pos = d.tone === "positive";
                            return (
                                <span
                                    key={d.label}
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                                        pos
                                            ? "border-emerald-100 bg-emerald-50 text-emerald-800"
                                            : "border-ochre-200 bg-ochre-50 text-ochre-800"
                                    }`}
                                >
                                    {pos ? (
                                        <Check className="h-3 w-3" />
                                    ) : (
                                        <AlertCircle className="h-3 w-3" />
                                    )}
                                    {d.label}
                                </span>
                            );
                        })}
                    </div>

                    <MetricCards levers={levers} onOpenPanel={onOpenPanel} compressed={panelOpen} />

                    {/* Footer note */}
                    <div className="mt-14 flex items-center justify-between border-t border-neutral-200 pt-6 text-xs text-neutral-500">
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-3.5 w-3.5 text-ochre-600" />
                            Ready to stress-test this?
                            <button
                                onClick={() => onOpenPanel()}
                                className="ml-1 inline-flex items-center gap-1 text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-ochre-400"
                            >
                                Open simulator
                            </button>
                        </div>
                        <div>Based on the last 12 months · figures rounded</div>
                    </div>
                </main>
            </div>

            {/* Inline simulator rail — no backdrop, slides in alongside dashboard */}
            <AssumptionsPanel
                open={panelOpen}
                onClose={onClosePanel}
                levers={levers}
                setLevers={setLevers}
                resetLevers={resetLevers}
                focusLever={focusLever}
            />
        </>
    );
}
