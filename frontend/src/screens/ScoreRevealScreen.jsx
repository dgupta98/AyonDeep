import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import ScoreRing from "@/components/ScoreRing";
import { BUSINESS } from "@/lib/mockData";
import { ArrowRight, TrendingUp, AlertTriangle, Sparkles, LineChart } from "lucide-react";

const DRIVERS = [
    {
        label: "Revenue trend",
        value: "Strong",
        tone: "positive",
        icon: TrendingUp,
    },
    {
        label: "Gross margin",
        value: "Watch",
        tone: "watch",
        icon: AlertTriangle,
    },
    {
        label: "Owner earnings",
        value: "Strong",
        tone: "positive",
        icon: Sparkles,
    },
    {
        label: "12-month outlook",
        value: "Improving",
        tone: "positive",
        icon: LineChart,
    },
];

export default function ScoreRevealScreen({ onContinue, onTryAssumptions }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 60);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="relative min-h-screen">
            {/* Top hairline bar */}
            <header className="border-b border-neutral-200/80">
                <div className="mx-auto flex max-w-[1440px] items-center justify-between px-10 py-5">
                    <div className="flex items-center gap-3">
                        <div className="h-6 w-6 rounded-sm border border-neutral-900 bg-neutral-900" />
                        <span className="font-serif text-lg tracking-tight text-neutral-900">
                            Contrarian Thinking
                        </span>
                    </div>
                    <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                        {BUSINESS.name} · {BUSINESS.location}
                    </div>
                </div>
            </header>

            <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-[1100px] flex-col items-center justify-center px-10 pb-20 pt-10">
                <div
                    className={`text-xs uppercase tracking-[0.28em] text-neutral-500 transition-opacity duration-700 ${
                        mounted ? "opacity-100" : "opacity-0"
                    }`}
                >
                    Your business health score
                </div>

                <div className="mt-8">
                    <ScoreRing value={BUSINESS.baselineScore} size={320} stroke={14} />
                </div>

                <h1
                    className={`mt-10 max-w-2xl text-center font-serif text-[2.5rem] leading-[1.1] tracking-tight text-neutral-900 transition-all duration-700 ${
                        mounted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                    }`}
                    style={{ transitionDelay: "600ms" }}
                    data-testid="score-interpretation"
                >
                    {BUSINESS.interpretation}
                    <span className="text-ochre-700">.</span>
                </h1>
                <p
                    className={`mt-5 max-w-xl text-center text-base leading-relaxed text-neutral-600 transition-all duration-700 ${
                        mounted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                    }`}
                    style={{ transitionDelay: "800ms" }}
                >
                    {BUSINESS.oneLine}
                </p>

                {/* Driver chips */}
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                    {DRIVERS.map((d, i) => {
                        const Icon = d.icon;
                        const toneStyles =
                            d.tone === "positive"
                                ? "border-neutral-200 bg-white text-neutral-900"
                                : d.tone === "watch"
                                  ? "border-ochre-200 bg-ochre-50 text-ochre-800"
                                  : "border-neutral-200 bg-white text-neutral-700";
                        const iconTone =
                            d.tone === "watch" ? "text-ochre-600" : "text-neutral-500";
                        return (
                            <div
                                key={d.label}
                                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-500 ${toneStyles} ${
                                    mounted
                                        ? "translate-y-0 opacity-100"
                                        : "translate-y-3 opacity-0"
                                }`}
                                style={{ transitionDelay: `${1000 + i * 120}ms` }}
                                data-testid={`driver-chip-${i}`}
                            >
                                <Icon className={`h-3.5 w-3.5 ${iconTone}`} />
                                <span className="text-neutral-500">{d.label}</span>
                                <span className="font-medium text-neutral-900">{d.value}</span>
                            </div>
                        );
                    })}
                </div>

                {/* CTAs */}
                <div
                    className={`mt-14 flex items-center gap-5 transition-all duration-700 ${
                        mounted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                    }`}
                    style={{ transitionDelay: "1600ms" }}
                >
                    <Button
                        onClick={onContinue}
                        className="h-12 gap-2 rounded-full bg-neutral-900 px-7 text-base text-white hover:bg-neutral-800"
                        data-testid="see-drivers-btn"
                    >
                        See what's driving this
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                    <button
                        onClick={onTryAssumptions}
                        className="text-sm text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-ochre-700 hover:decoration-ochre-400"
                        data-testid="try-assumptions-link"
                    >
                        Try different assumptions →
                    </button>
                </div>
            </main>
        </div>
    );
}
