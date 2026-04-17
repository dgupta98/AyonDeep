import React, { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { PASTE_PLACEHOLDER } from "@/lib/mockData";
import {
    Upload,
    FileText,
    Calculator,
    ArrowRight,
    ShieldCheck,
    Clock3,
    CheckCircle2,
    Check,
} from "lucide-react";

const PARSE_STEPS = [
    "Revenue found",
    "Expenses parsed",
    "Payroll matched",
    "Building your score",
];

export default function InputScreen({ onDone }) {
    const [tab, setTab] = useState("upload");
    const [dragging, setDragging] = useState(false);
    const [parsing, setParsing] = useState(false);
    const [parseStep, setParseStep] = useState(0);
    const [parseProgress, setParseProgress] = useState(0);
    const [estimate, setEstimate] = useState({
        revenue: "1,820,000",
        payroll: "40,500",
        owner: "180,000",
        overhead: "15,000",
        trend: "up",
    });
    const [pasted, setPasted] = useState("");
    const [fileName, setFileName] = useState(null);
    const fileRef = useRef(null);

    const beginParse = () => {
        if (parsing) return;
        setParsing(true);
        setParseStep(0);
        setParseProgress(0);
    };

    useEffect(() => {
        if (!parsing) return;
        const total = 1400;
        const start = performance.now();
        let rafId;
        const tick = (now) => {
            const t = Math.min(1, (now - start) / total);
            setParseProgress(Math.round(t * 100));
            const step = Math.min(PARSE_STEPS.length - 1, Math.floor(t * PARSE_STEPS.length));
            setParseStep(step);
            if (t < 1) rafId = requestAnimationFrame(tick);
            else setTimeout(() => onDone?.(), 280);
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [parsing, onDone]);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) setFileName(f.name);
    };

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
                        <span className="ml-2 border-l border-neutral-300 pl-3 text-xs uppercase tracking-[0.18em] text-neutral-500">
                            Business Health Dashboard
                        </span>
                    </div>
                    <div className="hidden items-center gap-6 text-xs text-neutral-500 md:flex">
                        <span className="inline-flex items-center gap-2">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Your data stays on your device
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Clock3 className="h-3.5 w-3.5" />
                            ~2 minutes
                        </span>
                    </div>
                </div>
            </header>

            <main className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-12 gap-10 px-10 pb-24 pt-20">
                {/* Left — editorial headline */}
                <section className="col-span-12 lg:col-span-5">
                    <div className="text-xs uppercase tracking-[0.22em] text-neutral-500">
                        For owners, not accountants
                    </div>
                    <h1 className="mt-6 font-serif text-[3.25rem] leading-[1.02] tracking-tight text-neutral-900">
                        See how healthy
                        <br />
                        your business
                        <br />
                        <em className="font-serif italic text-ochre-700">really is.</em>
                    </h1>
                    <p className="mt-8 max-w-md text-base leading-relaxed text-neutral-600">
                        Drop in a P&amp;L and you'll get a single, honest score —
                        plus the three levers that actually move it.
                    </p>

                    <div className="mt-10 space-y-4">
                        {[
                            { icon: Clock3, label: "Takes about 2 minutes" },
                            {
                                icon: CheckCircle2,
                                label: "We read the last 12 months automatically",
                            },
                            {
                                icon: Calculator,
                                label: "No P&L? Start with a quick estimate",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center gap-3 text-sm text-neutral-700"
                            >
                                <item.icon className="h-4 w-4 text-ochre-600" />
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 border-t border-neutral-200 pt-6">
                        <p className="text-xs uppercase tracking-[0.22em] text-neutral-500">
                            Used by
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-500">
                            <span>HVAC &amp; plumbing</span>
                            <span className="h-1 w-1 rounded-full bg-neutral-300" />
                            <span>Restaurants</span>
                            <span className="h-1 w-1 rounded-full bg-neutral-300" />
                            <span>Auto repair</span>
                            <span className="h-1 w-1 rounded-full bg-neutral-300" />
                            <span>Gyms</span>
                        </div>
                    </div>
                </section>

                {/* Right — input card */}
                <section className="col-span-12 lg:col-span-7">
                    <Card className="rounded-2xl border-neutral-200 bg-white p-0 shadow-[0_1px_0_0_rgba(17,24,39,0.04),0_24px_48px_-24px_rgba(17,24,39,0.12)]">
                        <div className="flex items-center justify-between border-b border-neutral-100 px-8 py-5">
                            <div>
                                <div className="text-xs uppercase tracking-[0.22em] text-neutral-500">
                                    Step 1 of 1
                                </div>
                                <div className="mt-1 font-serif text-xl text-neutral-900">
                                    Bring your numbers
                                </div>
                            </div>
                            <div className="hidden items-center gap-2 text-xs text-neutral-500 md:flex">
                                <span className="h-1.5 w-1.5 rounded-full bg-ochre-600 animate-pulse" />
                                Private — nothing is uploaded yet
                            </div>
                        </div>

                        <div className="px-8 py-7">
                            <Tabs value={tab} onValueChange={setTab} className="w-full">
                                <TabsList
                                    className="w-full justify-start gap-1 rounded-lg bg-neutral-100/70 p-1"
                                    data-testid="input-tabs-list"
                                >
                                    <TabsTrigger
                                        value="upload"
                                        className="flex-1 gap-2 data-[state=active]:bg-white data-[state=active]:text-neutral-900"
                                        data-testid="upload-tab"
                                    >
                                        <Upload className="h-4 w-4" />
                                        Upload P&amp;L / CSV
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="paste"
                                        className="flex-1 gap-2 data-[state=active]:bg-white data-[state=active]:text-neutral-900"
                                        data-testid="paste-tab"
                                    >
                                        <FileText className="h-4 w-4" />
                                        Paste numbers
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="estimate"
                                        className="flex-1 gap-2 data-[state=active]:bg-white data-[state=active]:text-neutral-900"
                                        data-testid="estimate-tab"
                                    >
                                        <Calculator className="h-4 w-4" />
                                        Quick estimate
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="upload" className="mt-6">
                                    <div
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setDragging(true);
                                        }}
                                        onDragLeave={() => setDragging(false)}
                                        onDrop={handleDrop}
                                        onClick={() => fileRef.current?.click()}
                                        className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-16 text-center transition-colors ${
                                            dragging
                                                ? "border-ochre-600 bg-ochre-50"
                                                : "border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50"
                                        }`}
                                        data-testid="upload-dropzone"
                                    >
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-transform group-hover:-translate-y-0.5">
                                            <Upload className="h-6 w-6" />
                                        </div>
                                        <div className="mt-5 font-serif text-lg text-neutral-900">
                                            {fileName
                                                ? `Ready: ${fileName}`
                                                : "Drop your P&L here"}
                                        </div>
                                        <div className="mt-2 text-sm text-neutral-500">
                                            CSV, Excel, or pasted P&amp;L from QuickBooks / Xero
                                        </div>
                                        <div className="mt-6 flex items-center gap-3">
                                            <Button
                                                variant="outline"
                                                className="h-9 rounded-full border-neutral-300 bg-white px-5"
                                                data-testid="choose-file-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    fileRef.current?.click();
                                                }}
                                            >
                                                Choose file
                                            </Button>
                                            <span className="text-xs text-neutral-400">
                                                or drag &amp; drop
                                            </span>
                                        </div>
                                        <input
                                            ref={fileRef}
                                            type="file"
                                            accept=".csv,.xlsx,.xls,.pdf,.txt"
                                            className="hidden"
                                            onChange={(e) =>
                                                setFileName(e.target.files?.[0]?.name ?? null)
                                            }
                                        />
                                    </div>
                                </TabsContent>

                                <TabsContent value="paste" className="mt-6">
                                    <Label className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                                        Paste your P&amp;L
                                    </Label>
                                    <Textarea
                                        className="mt-2 h-[280px] resize-none rounded-xl border-neutral-200 bg-neutral-50/60 font-mono text-[13px] leading-relaxed text-neutral-700 placeholder:text-neutral-400 focus-visible:ring-ochre-600"
                                        value={pasted}
                                        onChange={(e) => setPasted(e.target.value)}
                                        placeholder={PASTE_PLACEHOLDER}
                                        data-testid="paste-textarea"
                                    />
                                    <p className="mt-3 text-xs text-neutral-500">
                                        We'll pull revenue, expenses, and owner pay automatically.
                                    </p>
                                </TabsContent>

                                <TabsContent value="estimate" className="mt-6">
                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        {[
                                            {
                                                key: "revenue",
                                                label: "Annual revenue",
                                                prefix: "$",
                                                testId: "estimate-revenue",
                                            },
                                            {
                                                key: "payroll",
                                                label: "Monthly payroll",
                                                prefix: "$",
                                                testId: "estimate-payroll",
                                            },
                                            {
                                                key: "owner",
                                                label: "Owner pay (annual)",
                                                prefix: "$",
                                                testId: "estimate-owner",
                                            },
                                            {
                                                key: "overhead",
                                                label: "Rent & overhead (monthly)",
                                                prefix: "$",
                                                testId: "estimate-overhead",
                                            },
                                        ].map((f) => (
                                            <div key={f.key}>
                                                <Label className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                                                    {f.label}
                                                </Label>
                                                <div className="relative mt-2">
                                                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                                                        {f.prefix}
                                                    </span>
                                                    <Input
                                                        value={estimate[f.key]}
                                                        onChange={(e) =>
                                                            setEstimate({
                                                                ...estimate,
                                                                [f.key]: e.target.value,
                                                            })
                                                        }
                                                        className="h-11 rounded-lg border-neutral-200 bg-white pl-7 text-base tabular focus-visible:ring-ochre-600"
                                                        data-testid={f.testId}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                        <div className="md:col-span-2">
                                            <Label className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                                                Sales are trending…
                                            </Label>
                                            <div
                                                className="mt-2 inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1"
                                                data-testid="estimate-trend"
                                            >
                                                {[
                                                    { k: "up", label: "Up" },
                                                    { k: "flat", label: "Flat" },
                                                    { k: "down", label: "Down" },
                                                ].map((opt) => (
                                                    <button
                                                        key={opt.k}
                                                        onClick={() =>
                                                            setEstimate({
                                                                ...estimate,
                                                                trend: opt.k,
                                                            })
                                                        }
                                                        className={`rounded-full px-5 py-1.5 text-sm transition-colors ${
                                                            estimate.trend === opt.k
                                                                ? "bg-neutral-900 text-white shadow-sm"
                                                                : "text-neutral-600 hover:text-neutral-900"
                                                        }`}
                                                        data-testid={`trend-${opt.k}`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-100 bg-neutral-50/40 px-8 py-5">
                            <div className="flex items-center gap-3 text-xs text-neutral-500">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Nothing is shared. You can delete everything later.
                            </div>
                            <Button
                                className="h-11 gap-2 rounded-full bg-neutral-900 px-6 text-white hover:bg-neutral-800"
                                onClick={beginParse}
                                disabled={parsing}
                                data-testid="analyze-btn"
                            >
                                Analyze business
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </Card>

                    {/* Parsing microstate */}
                    {parsing && (
                        <div
                            className="animate-fade-up mt-6 rounded-2xl border border-neutral-200 bg-white p-6"
                            data-testid="parsing-microstate"
                        >
                            <div className="flex items-center justify-between">
                                <div className="text-sm font-medium text-neutral-900">
                                    Analyzing your business…
                                </div>
                                <div className="font-mono text-xs text-neutral-500 tabular">
                                    {parseProgress}%
                                </div>
                            </div>
                            <Progress
                                value={parseProgress}
                                className="mt-3 h-1 bg-neutral-100 [&>div]:bg-ochre-600"
                            />
                            <ul className="mt-5 grid grid-cols-2 gap-3">
                                {PARSE_STEPS.map((s, i) => {
                                    const done = parseStep > i || parseProgress === 100;
                                    const active = parseStep === i && !done;
                                    return (
                                        <li
                                            key={s}
                                            className={`flex items-center gap-2 text-sm transition-colors ${
                                                done
                                                    ? "text-neutral-900"
                                                    : active
                                                      ? "text-neutral-700"
                                                      : "text-neutral-400"
                                            }`}
                                        >
                                            {done ? (
                                                <Check className="h-4 w-4 text-ochre-600" />
                                            ) : (
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${active ? "bg-ochre-600 animate-pulse" : "bg-neutral-300"}`}
                                                />
                                            )}
                                            {s}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
