import React, { useEffect, useRef, useState } from "react";

/**
 * Animated SVG ring + count-up number.
 * Props:
 *  - value: target score (0-100)
 *  - size, stroke
 *  - label, animate
 */
export default function ScoreRing({
    value = 67,
    size = 280,
    stroke = 14,
    animate = true,
    instant = false,
    label,
    testId = "score-ring",
}) {
    const [display, setDisplay] = useState(instant ? value : 0);
    const raf = useRef(null);

    useEffect(() => {
        if (instant) {
            setDisplay(value);
            return;
        }
        if (!animate) {
            setDisplay(value);
            return;
        }
        const duration = 1500;
        const start = performance.now();
        const from = 0;
        const to = value;
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const v = Math.round(from + (to - from) * ease(t));
            setDisplay(v);
            if (t < 1) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [value, animate, instant]);

    // If value changes after mount (slider updates), smooth tween
    useEffect(() => {
        if (!instant) return;
        const from = display;
        const to = value;
        if (from === to) return;
        const duration = 350;
        const start = performance.now();
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const v = Math.round(from + (to - from) * ease(t));
            setDisplay(v);
            if (t < 1) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, display)) / 100;
    const dash = c * pct;

    return (
        <div className="relative inline-flex items-center justify-center" data-testid={testId}>
            <svg width={size} height={size} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="#F1EFEA"
                    strokeWidth={stroke}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c}`}
                    style={{ transition: "stroke-dasharray 350ms cubic-bezier(0.16, 1, 0.3, 1)" }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div
                    className="font-serif text-[6.5rem] leading-none tracking-tight text-neutral-900 tabular"
                    data-testid="score-ring-value"
                >
                    {display}
                </div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-neutral-500">
                    {label ?? "out of 100"}
                </div>
            </div>
        </div>
    );
}
