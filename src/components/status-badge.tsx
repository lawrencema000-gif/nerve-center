import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AgentStatus, RunStatus, LogLevel } from "@/types/database";

const agentStatusConfig: Record<AgentStatus, { label: string; className: string }> = {
  idle: { label: "Idle", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  running: { label: "Running", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  error: { label: "Error", className: "bg-red-500/10 text-red-400 border-red-500/20" },
  stopped: { label: "Stopped", className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
};

const runStatusConfig: Record<RunStatus, { label: string; className: string }> = {
  running: { label: "Running", className: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  completed: { label: "Completed", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  failed: { label: "Failed", className: "bg-red-500/10 text-red-400 border-red-500/20" },
  cancelled: { label: "Cancelled", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

const logLevelConfig: Record<LogLevel, { label: string; className: string }> = {
  info: { label: "INFO", className: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  warn: { label: "WARN", className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  error: { label: "ERROR", className: "bg-red-500/10 text-red-400 border-red-500/20" },
  debug: { label: "DEBUG", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  const config = agentStatusConfig[status];
  return (
    <Badge variant="outline" className={cn("font-mono text-xs", config.className)}>
      {status === "running" && (
        <span className="mr-1.5 flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
      )}
      {config.label}
    </Badge>
  );
}

export function RunStatusBadge({ status }: { status: RunStatus }) {
  const config = runStatusConfig[status];
  return (
    <Badge variant="outline" className={cn("font-mono text-xs", config.className)}>
      {config.label}
    </Badge>
  );
}

export function LogLevelBadge({ level }: { level: LogLevel }) {
  const config = logLevelConfig[level];
  return (
    <Badge variant="outline" className={cn("font-mono text-[10px] px-1.5 py-0", config.className)}>
      {config.label}
    </Badge>
  );
}
