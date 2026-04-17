import React, { useState, useMemo, useCallback } from "react";
import "@/App.css";
import InputScreen from "@/screens/InputScreen";
import ScoreRevealScreen from "@/screens/ScoreRevealScreen";
import DashboardScreen from "@/screens/DashboardScreen";
import { BASELINE } from "@/lib/mockData";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
    const [screen, setScreen] = useState("input"); // input | score | dashboard
    const [panelOpen, setPanelOpen] = useState(false);
    const [focusLever, setFocusLever] = useState(null);
    const [levers, setLevers] = useState(BASELINE);

    const goToScore = useCallback(() => setScreen("score"), []);
    const goToDashboard = useCallback(() => setScreen("dashboard"), []);
    const restart = useCallback(() => {
        setLevers(BASELINE);
        setPanelOpen(false);
        setScreen("input");
    }, []);

    const openPanel = useCallback((lever = null) => {
        setFocusLever(lever);
        setPanelOpen(true);
    }, []);

    const closePanel = useCallback(() => setPanelOpen(false), []);

    const resetLevers = useCallback(() => setLevers(BASELINE), []);

    const value = useMemo(
        () => ({ levers, setLevers, resetLevers, openPanel, closePanel, focusLever, setFocusLever }),
        [levers, resetLevers, openPanel, closePanel, focusLever]
    );

    return (
        <div className="App min-h-screen grain bg-background text-foreground font-sans">
            {screen === "input" && (
                <InputScreen onDone={goToScore} data-testid="screen-input" />
            )}
            {screen === "score" && (
                <ScoreRevealScreen
                    onContinue={goToDashboard}
                    onTryAssumptions={() => {
                        setScreen("dashboard");
                        setTimeout(() => openPanel(), 350);
                    }}
                    data-testid="screen-score"
                />
            )}
            {screen === "dashboard" && (
                <DashboardScreen
                    panelOpen={panelOpen}
                    onOpenPanel={openPanel}
                    onClosePanel={closePanel}
                    focusLever={focusLever}
                    levers={levers}
                    setLevers={setLevers}
                    resetLevers={resetLevers}
                    onRestart={restart}
                    data-testid="screen-dashboard"
                />
            )}
            <Toaster position="top-center" />
        </div>
    );
}
