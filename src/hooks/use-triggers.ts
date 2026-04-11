"use client";

import { useEffect, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase";
import type { Trigger } from "@/types/database";

export function useTriggers(agentId?: string) {
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTriggers = useCallback(async () => {
    let query = getSupabase()
      .from("triggers")
      .select("*")
      .order("created_at", { ascending: false });

    if (agentId) {
      query = query.eq("agent_id", agentId);
    }

    const { data } = await query;
    if (data) setTriggers(data);
    setLoading(false);
  }, [agentId]);

  useEffect(() => {
    fetchTriggers();
  }, [fetchTriggers]);

  return { triggers, loading, refetch: fetchTriggers };
}
