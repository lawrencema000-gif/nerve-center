"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { LogLevelBadge } from "@/components/status-badge";
import { useAgents } from "@/hooks/use-agents";
import { useLogs } from "@/hooks/use-logs";
import { Search, RefreshCw } from "lucide-react";
import type { LogLevel } from "@/types/database";

function formatTimestamp(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

const levelFilters: { label: string; value: LogLevel | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Info", value: "info" },
  { label: "Warn", value: "warn" },
  { label: "Error", value: "error" },
  { label: "Debug", value: "debug" },
];

export default function LogsPage() {
  const { agents } = useAgents();
  const { logs, loading, refetch } = useLogs(undefined, 200);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<LogLevel | "all">("all");

  const filtered = logs.filter((log) => {
    const matchesSearch = log.message
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesLevel = levelFilter === "all" || log.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Logs</h1>
          <p className="text-sm text-muted-foreground">
            Live log stream across all agents
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={refetch}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1">
          {levelFilters.map((filter) => (
            <Button
              key={filter.value}
              variant={levelFilter === filter.value ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setLevelFilter(filter.value)}
              className="text-xs"
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Log stream */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 space-y-2">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground text-sm">
              {logs.length === 0
                ? "No logs yet — logs appear when agents run"
                : "No logs match your filters"}
            </div>
          ) : (
            <div className="divide-y divide-border font-mono text-xs">
              {filtered.map((log) => {
                const agent = agents.find((a) => a.id === log.agent_id);
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 px-4 py-2.5 hover:bg-muted/50 transition-colors"
                  >
                    <span className="shrink-0 text-muted-foreground w-[140px]">
                      {formatTimestamp(log.created_at)}
                    </span>
                    <LogLevelBadge level={log.level} />
                    <span className="shrink-0 w-[120px] text-muted-foreground truncate">
                      {agent?.name || "System"}
                    </span>
                    <span className="flex-1">{log.message}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
