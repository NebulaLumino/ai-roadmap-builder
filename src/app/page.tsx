"use client";

import { useState } from "react";

interface Phase { quarter: string; goals: string[]; metrics: string[]; }
interface Roadmap { phases: Phase[]; okrs: { objective: string; keyResults: string[] }[]; risks: string[]; priorities: string[]; }

export default function Home() {
  const [form, setForm] = useState({ product: "", vision: "", timeframe: "12", teamSize: "5" });
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!form.product.trim()) return;
    setLoading(true); setError(""); setRoadmap(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setRoadmap(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally { setLoading(false); }
  };

  const copyAll = () => {
    if (!roadmap) return;
    navigator.clipboard.writeText(JSON.stringify(roadmap, null, 2));
  };

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="bg-slate-800 border-b border-slate-700 py-6 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-amber-400">🗺️ Product Roadmap Builder</h1>
          <p className="text-slate-400 mt-1">Describe your product → get a structured quarterly roadmap with OKRs and priorities</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">🏷️ Product Name / Description</label>
            <textarea className="w-full h-20 bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm resize-none focus:outline-none focus:border-amber-500"
              placeholder="e.g. AI-powered project management tool for remote teams"
              value={form.product} onChange={e => setForm({...form, product: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">🎯 Product Vision</label>
            <textarea className="w-full h-16 bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm resize-none focus:outline-none focus:border-amber-500"
              placeholder="Where do you want this product to be in 2 years?"
              value={form.vision} onChange={e => setForm({...form, vision: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">📅 Timeframe</label>
              <select className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-amber-500"
                value={form.timeframe} onChange={e => setForm({...form, timeframe: e.target.value})}>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="18">18 months</option>
                <option value="24">24 months</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">👥 Team Size</label>
              <select className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-amber-500"
                value={form.teamSize} onChange={e => setForm({...form, teamSize: e.target.value})}>
                <option value="1-2">1-2 people</option>
                <option value="3-5">3-5 people</option>
                <option value="6-10">6-10 people</option>
                <option value="10+">10+ people</option>
              </select>
            </div>
          </div>
          <button onClick={generate} disabled={loading || !form.product.trim()}
            className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors">
            {loading ? "🗺️ Building Roadmap..." : "🗺️ Build My Roadmap"}
          </button>
        </div>

        {error && <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">❌ {error}</div>}

        {roadmap && <RoadmapReport roadmap={roadmap} product={form.product} onCopyAll={copyAll} />}
      </div>
    </main>
  );
}

function RoadmapReport({ roadmap, product, onCopyAll }: { roadmap: Roadmap; product: string; onCopyAll: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Roadmap: {product}</h2>
          <p className="text-slate-400 text-sm">Strategic product roadmap</p>
        </div>
        <button onClick={onCopyAll} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-md">📋 Copy JSON</button>
      </div>

      {/* Phases */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">📅 Quarterly Phases</h3>
        {roadmap.phases.map((phase, i) => (
          <div key={i} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
            <div className="bg-slate-700 px-5 py-3 flex items-center gap-2">
              <span className="text-amber-400 font-bold text-lg">{phase.quarter}</span>
              <span className="text-slate-400 text-sm">{phase.goals.length} goals</span>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-2">Goals</p>
                <ul className="space-y-1.5">{phase.goals.map((g, j) => (
                  <li key={j} className="text-slate-300 text-sm flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">▸</span>{g}
                  </li>
                ))}</ul>
              </div>
              {phase.metrics.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-2">Success Metrics</p>
                  <ul className="space-y-1">{phase.metrics.map((m, j) => (
                    <li key={j} className="text-slate-400 text-xs flex items-start gap-2">
                      <span className="text-emerald-400">📊</span>{m}
                    </li>
                  ))}</ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* OKRs */}
      {roadmap.okrs.length > 0 && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <h3 className="text-base font-semibold text-white mb-4">🎯 OKRs</h3>
          <div className="space-y-4">
            {roadmap.okrs.map((okr, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4">
                <p className="text-amber-300 font-semibold text-sm mb-2">Objective {i+1}: {okr.objective}</p>
                <ul className="space-y-1">{okr.keyResults.map((kr, j) => (
                  <li key={j} className="text-slate-400 text-xs flex items-start gap-2">
                    <span className="text-emerald-400 shrink-0">KR{j+1}</span>{kr}
                  </li>
                ))}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priorities */}
      {roadmap.priorities.length > 0 && (
        <div className="bg-slate-800 rounded-xl border-l-4 border-amber-600 border-r border-t border-b border-slate-700 p-5">
          <h3 className="text-base font-semibold text-white mb-3">⚡ Top Priorities</h3>
          <ol className="space-y-2">{roadmap.priorities.map((p, i) => (
            <li key={i} className="text-slate-300 text-sm flex items-start gap-3">
              <span className="text-amber-400 font-bold shrink-0">{i+1}.</span>{p}
            </li>
          ))}</ol>
        </div>
      )}

      {/* Risks */}
      {roadmap.risks.length > 0 && (
        <div className="bg-slate-800 rounded-xl border-l-4 border-red-700 border-r border-t border-b border-slate-700 p-5">
          <h3 className="text-base font-semibold text-white mb-3">⚠️ Risks & Mitigations</h3>
          <ul className="space-y-2">{roadmap.risks.map((r, i) => (
            <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
              <span className="text-red-400 mt-0.5">▸</span>{r}
            </li>
          ))}</ul>
        </div>
      )}
    </div>
  );
}
