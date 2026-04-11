import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

// POST /api/agents/:id/run — execute an agent
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getServiceSupabase();

  // 1. Fetch agent
  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select("*")
    .eq("id", id)
    .single();

  if (agentError || !agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  // 2. Set agent status to running
  await supabase.from("agents").update({ status: "running" }).eq("id", id);

  // 3. Create a run record
  const { data: run } = await supabase
    .from("agent_runs")
    .insert({
      agent_id: id,
      status: "running",
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (!run) {
    return NextResponse.json({ error: "Failed to create run" }, { status: 500 });
  }

  // 4. Log run start
  await supabase.from("logs").insert({
    agent_id: id,
    run_id: run.id,
    level: "info",
    message: `Agent "${agent.name}" run started`,
  });

  // 5. Fetch agent's past learnings for self-improvement context
  const { data: learnings } = await supabase
    .from("agent_learnings")
    .select("insight")
    .eq("agent_id", id)
    .eq("applied", true)
    .order("impact_score", { ascending: false })
    .limit(10);

  const learningsContext = learnings?.length
    ? `\n\nPast learnings to apply:\n${learnings.map((l) => `- ${l.insight}`).join("\n")}`
    : "";

  // 6. Fetch agent memory
  const { data: memory } = await supabase
    .from("agent_memory")
    .select("key, value")
    .eq("agent_id", id);

  const memoryContext = memory?.length
    ? `\n\nAgent memory:\n${memory.map((m) => `${m.key}: ${m.value}`).join("\n")}`
    : "";

  // 7. Execute via Anthropic API
  const startTime = Date.now();
  let output = "";
  let error = "";
  let score: number | null = null;
  let tokensUsed = 0;
  let runStatus: "completed" | "failed" = "completed";

  try {
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      throw new Error(
        "ANTHROPIC_API_KEY not configured — add it in Settings"
      );
    }

    const systemPrompt = `You are an autonomous AI agent named "${agent.name}".
Your type: ${agent.type}
Your goal: ${agent.goal}
${learningsContext}${memoryContext}

Execute your task and report results concisely. At the end, evaluate your own performance on a scale of 0-100 and suggest one improvement for next time.

Format your response as:
RESULT: <your task output>
SCORE: <0-100>
LEARNING: <one actionable improvement for next time>`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: "user", content: agent.prompt }],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Anthropic API error: ${response.status} — ${errBody}`);
    }

    const result = await response.json();
    const content = result.content?.[0]?.text || "";
    tokensUsed =
      (result.usage?.input_tokens || 0) + (result.usage?.output_tokens || 0);

    // Parse structured output
    const resultMatch = content.match(/RESULT:\s*([\s\S]*?)(?=SCORE:|$)/);
    const scoreMatch = content.match(/SCORE:\s*(\d+)/);
    const learningMatch = content.match(/LEARNING:\s*([\s\S]*?)$/);

    output = resultMatch?.[1]?.trim() || content;
    score = scoreMatch ? parseInt(scoreMatch[1], 10) : null;

    // 8. Self-improvement: save learning if found
    const learningInsight = learningMatch?.[1]?.trim();
    if (learningInsight) {
      await supabase.from("agent_learnings").insert({
        agent_id: id,
        run_id: run.id,
        insight: learningInsight,
        category: agent.type,
        applied: false,
        impact_score: score ? score / 10 : null,
      });

      await supabase.from("logs").insert({
        agent_id: id,
        run_id: run.id,
        level: "info",
        message: `New learning: ${learningInsight.slice(0, 100)}`,
      });
    }
  } catch (e) {
    runStatus = "failed";
    error = e instanceof Error ? e.message : String(e);
    await supabase.from("logs").insert({
      agent_id: id,
      run_id: run.id,
      level: "error",
      message: `Run failed: ${error}`,
    });
  }

  const durationMs = Date.now() - startTime;
  const endedAt = new Date().toISOString();

  // 9. Update run record
  await supabase
    .from("agent_runs")
    .update({
      status: runStatus,
      output: output || null,
      error: error || null,
      score,
      tokens_used: tokensUsed,
      duration_ms: durationMs,
      ended_at: endedAt,
    })
    .eq("id", run.id);

  // 10. Update agent stats
  const { data: allRuns } = await supabase
    .from("agent_runs")
    .select("status")
    .eq("agent_id", id)
    .neq("status", "running");

  const totalRuns = allRuns?.length || 0;
  const successRuns = allRuns?.filter((r) => r.status === "completed").length || 0;
  const successRate = totalRuns > 0 ? (successRuns / totalRuns) * 100 : 0;

  await supabase
    .from("agents")
    .update({
      status: runStatus === "failed" ? "error" : "idle",
      total_runs: totalRuns,
      success_rate: Math.round(successRate * 10) / 10,
      last_run_at: endedAt,
    })
    .eq("id", id);

  // 11. Log completion
  await supabase.from("logs").insert({
    agent_id: id,
    run_id: run.id,
    level: runStatus === "failed" ? "error" : "info",
    message: `Agent "${agent.name}" run ${runStatus} in ${durationMs}ms (score: ${score ?? "N/A"})`,
    metadata: { duration_ms: durationMs, tokens_used: tokensUsed, score },
  });

  return NextResponse.json({
    run_id: run.id,
    status: runStatus,
    output,
    error: error || null,
    score,
    tokens_used: tokensUsed,
    duration_ms: durationMs,
    learning: null,
  });
}
