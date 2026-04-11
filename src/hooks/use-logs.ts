"use client";

import { useEffect, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase";
import type { Log } from "@/types/database";

export function useLogs(agentId?: string, limit = 100) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    let query = getSupabase()
      .from("logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (agentId) {
      query = query.eq("agent_id", agentId);
    }

    const { data } = await query;
    if (data) setLogs(data);
    setLoading(false);
  }, [agentId, limit]);

  useEffect(() => {
    fetchLogs();

    const filter = agentId ? `agent_id=eq.${agentId}` : undefined;
    const channel = getSupabase()
      .channel(`logs-${agentId || "all"}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "logs",
          ...(filter ? { filter } : {}),
        },
        (payload) => {
          setLogs((prev) => [payload.new as Log, ...prev].slice(0, limit));
        }
      )
      .subscribe();

    return () => {
      getSupabase().removeChannel(channel);
    };
  }, [agentId, limit, fetchLogs]);

  return { logs, loading, refetch: fetchLogs };
}
