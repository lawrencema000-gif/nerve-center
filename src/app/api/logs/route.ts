import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

// GET /api/logs
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const agentId = url.searchParams.get("agent_id");
  const level = url.searchParams.get("level");
  const limit = parseInt(url.searchParams.get("limit") || "100", 10);

  const supabase = getServiceSupabase();
  let query = supabase
    .from("logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (agentId) query = query.eq("agent_id", agentId);
  if (level) query = query.eq("level", level);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
