// Sample business data for Phoenix HVAC prototype.
export const BUSINESS = {
    name: "Desert Peak HVAC",
    location: "Phoenix, AZ",
    annualRevenue: 1820000,
    employees: 11,
    revenueMonths: [
        { m: "Mar", v: 135000 },
        { m: "Apr", v: 142000 },
        { m: "May", v: 148000 },
        { m: "Jun", v: 152000 },
        { m: "Jul", v: 158000 },
        { m: "Aug", v: 155000 },
        { m: "Sep", v: 161000 },
        { m: "Oct", v: 149000 },
        { m: "Nov", v: 154000 },
        { m: "Dec", v: 166000 },
        { m: "Jan", v: 173000 },
        { m: "Feb", v: 177000 },
    ],
    grossMargin: 36,
    ownerSalary: 180000,
    ownerSDE: 312000,
    yoyGrowth: 8,
    operatingCostRatio: 59,
    baselineScore: 67,
    outlook: 71,
    interpretation: "Healthy, but too owner-dependent",
    oneLine:
        "You've built a solid business. The biggest risk to future value is that too much still depends on you.",
    strengths: ["steady revenue", "healthy owner earnings"],
    risks: ["owner-heavy operations", "margin pressure", "overhead creep"],
    topDrivers: [
        { label: "Steady revenue", tone: "positive" },
        { label: "Healthy cash generation", tone: "positive" },
        { label: "Owner dependence", tone: "negative" },
        { label: "Overhead creep", tone: "negative" },
    ],
};

export const BASELINE = {
    ownerSalary: 180000,
    growthRate: 8,
    costRatio: 59,
};

export const SCENARIOS = {
    current: { ownerSalary: 180000, growthRate: 8, costRatio: 59 },
    growth: { ownerSalary: 180000, growthRate: 12, costRatio: 57 },
    exit: { ownerSalary: 150000, growthRate: 10, costRatio: 54 },
};

export const PASTE_PLACEHOLDER = `Profit & Loss — Last 12 Months (USD)

Revenue                   1,820,000
Cost of goods sold        1,165,000
Gross profit                655,000  (36%)

Payroll                     486,000
Rent & utilities             72,000
Vehicles & fuel              58,000
Marketing                    24,000
Insurance                    19,000
Other overhead               35,000

Operating profit            (-39,000)
Owner distributions         180,000
Add-backs                   132,000

Seller's Discretionary Earnings   312,000
`;
