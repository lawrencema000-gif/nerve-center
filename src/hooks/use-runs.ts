"use client";

import { useEffect, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase";
import type { AgentRun } from "@/types/database";

export function useRuns(agentId?: string) {
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRuns = useCallback(async () => {
    let query = getSupabase()
      .from("agent_runs")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(50);

    if (agentId) {
      query = query.eq("agent_id", agentId);
    }

    const { data } = await query;
    if (data) setRuns(data);
    setLoading(false);
  }, [agentId]);

  useEffect(() => {
    fetchRuns();

    const filter = agentId ? `agent_id=eq.${agentId}` : undefined;
    const channel = getSupabase()
      .channel(`runs-${agentId || "all"}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "agent_runs",
          ...(filter ? { filter } : {}),
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setRuns((prev) => [payload.new as AgentRun, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setRuns((prev) =>
              prev.map((r) =>
                r.id === (payload.new as AgentRun).id
                  ? (payload.new as AgentRun)
                  : r
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      getSupabase().removeChannel(channel);
    };
  }, [agentId, fetchRuns]);

  return { runs, loading, refetch: fetchRuns };
}
