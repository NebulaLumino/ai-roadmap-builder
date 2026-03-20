import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16",
});

export async function POST(req: NextRequest) {
  try {
    const { product, vision, timeframe, teamSize } = await req.json();
    if (!product?.trim()) {
      return NextResponse.json({ error: "Product description is required" }, { status: 400 });
    }

    const numQuarters = Math.ceil(parseInt(timeframe) / 3);
    const prompt = `You are a senior product strategist. Build a detailed product roadmap based on the following inputs.

Product: "${product}"
Vision: "${vision || 'Not specified'}"
Timeframe: ${timeframe} months (${numQuarters} quarter${numQuarters > 1 ? 's' : ''})
Team Size: ${teamSize}

Respond ONLY with valid JSON (no markdown, no text outside the JSON):
{
  "phases": [
    {
      "quarter": "Q1 2026",
      "goals": ["specific goal 1", "specific goal 2", "specific goal 3"],
      "metrics": ["how to measure this", "success indicator for this phase"]
    }
  ],
  "okrs": [
    {
      "objective": "clear ambitious objective statement",
      "keyResults": ["KR1: measurable result", "KR2: measurable result", "KR3: measurable result"]
    }
  ],
  "priorities": ["priority 1 — with brief justification", "priority 2", "priority 3", "priority 4"],
  "risks": ["risk or blocker description with mitigation approach", "another risk with mitigation"]
}`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 1500,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, ""));
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Generate error:", err);
    return NextResponse.json({ error: "Failed to generate roadmap. Please try again." }, { status: 500 });
  }
}
