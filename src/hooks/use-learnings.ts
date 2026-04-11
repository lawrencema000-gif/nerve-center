"use client";

import { useEffect, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase";
import type { AgentLearning } from "@/types/database";

export function useLearnings(agentId?: string) {
  const [learnings, setLearnings] = useState<AgentLearning[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLearnings = useCallback(async () => {
    let query = getSupabase()
      .from("agent_learnings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (agentId) {
      query = query.eq("agent_id", agentId);
    }

    const { data } = await query;
    if (data) setLearnings(data);
    setLoading(false);
  }, [agentId]);

  useEffect(() => {
    fetchLearnings();
  }, [fetchLearnings]);

  return { learnings, loading, refetch: fetchLearnings };
}
