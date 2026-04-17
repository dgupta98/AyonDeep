// Pure demo-score functions exactly per spec.
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function projectedScore({ ownerSalary, growthRate, costRatio }) {
    return clamp(
        Math.round(
            67 +
                ((180000 - ownerSalary) / 10000) * 0.6 +
                (growthRate - 8) * 0.8 +
                (59 - costRatio) * 1.2
        ),
        0,
        100
    );
}

export function projectedOutlook(values) {
    const s = projectedScore(values);
    return clamp(Math.round(s + 4 + (values.growthRate - 8) * 0.3), 0, 100);
}

export function projectedGrossMargin({ costRatio }) {
    return Math.round(36 + (59 - costRatio) * 0.6);
}

export function projectedSDE({ ownerSalary, costRatio }) {
    return Math.round(312000 + (180000 - ownerSalary) + (59 - costRatio) * 8000);
}

export function projectedGrowth({ growthRate }) {
    return growthRate;
}

export function formatCurrency(n) {
    if (Math.abs(n) >= 1000) {
        return `$${(n / 1000).toFixed(0)}k`;
    }
    return `$${n}`;
}

export function formatFullCurrency(n) {
    return n.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    });
}
