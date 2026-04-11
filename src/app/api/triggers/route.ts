import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

// GET /api/triggers
export async function GET() {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from("triggers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// POST /api/triggers — create new trigger
export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getServiceSupabase();

  const { data, error } = await supabase
    .from("triggers")
    .insert({
      agent_id: body.agent_id,
      type: body.type,
      name: body.name,
      config: body.config || {},
      cron_expression: body.cron_expression || null,
      active: body.active ?? true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("logs").insert({
    agent_id: body.agent_id,
    level: "info",
    message: `Trigger "${data.name}" created (${data.type})`,
  });

  return NextResponse.json(data, { status: 201 });
}
