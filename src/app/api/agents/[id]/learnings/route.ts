import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

// GET /api/agents/:id/learnings
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getServiceSupabase();

  const { data, error } = await supabase
    .from("agent_learnings")
    .select("*")
    .eq("agent_id", id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// PATCH /api/agents/:id/learnings — apply or dismiss a learning
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const supabase = getServiceSupabase();

  const { data, error } = await supabase
    .from("agent_learnings")
    .update({ applied: body.applied })
    .eq("id", body.learning_id)
    .eq("agent_id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("logs").insert({
    agent_id: id,
    level: "info",
    message: `Learning ${body.applied ? "applied" : "dismissed"}: ${data.insight.slice(0, 80)}`,
  });

  return NextResponse.json(data);
}
