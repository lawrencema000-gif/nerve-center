import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

// GET /api/agents — list all agents
export async function GET() {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// POST /api/agents — create a new agent
export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getServiceSupabase();

  const { data, error } = await supabase
    .from("agents")
    .insert({
      name: body.name,
      description: body.description || "",
      type: body.type || "general",
      goal: body.goal || "",
      prompt: body.prompt || "",
      status: "idle",
      schedule: body.schedule || null,
      trigger_type: body.trigger_type || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Log the creation
  await supabase.from("logs").insert({
    agent_id: data.id,
    level: "info",
    message: `Agent "${data.name}" created`,
  });

  return NextResponse.json(data, { status: 201 });
}
