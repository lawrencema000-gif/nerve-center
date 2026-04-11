export type AgentStatus = "idle" | "running" | "error" | "stopped";
export type RunStatus = "running" | "completed" | "failed" | "cancelled";
export type TriggerType = "cron" | "event" | "webhook" | "manual";
export type LogLevel = "info" | "warn" | "error" | "debug";

export interface Agent {
  id: string;
  name: string;
  description: string;
  type: string;
  goal: string;
  prompt: string;
  status: AgentStatus;
  schedule: string | null;
  trigger_type: TriggerType | null;
  total_runs: number;
  success_rate: number;
  last_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentRun {
  id: string;
  agent_id: string;
  status: RunStatus;
  output: string | null;
  error: string | null;
  score: number | null;
  tokens_used: number | null;
  duration_ms: number | null;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}

export interface AgentLearning {
  id: string;
  agent_id: string;
  run_id: string | null;
  insight: string;
  category: string;
  applied: boolean;
  impact_score: number | null;
  created_at: string;
}

export interface AgentMemory {
  id: string;
  agent_id: string;
  key: string;
  value: string;
  updated_at: string;
}

export interface Trigger {
  id: string;
  agent_id: string;
  type: TriggerType;
  name: string;
  config: Record<string, unknown>;
  cron_expression: string | null;
  active: boolean;
  last_fired_at: string | null;
  next_fire_at: string | null;
  created_at: string;
}

export interface Log {
  id: string;
  agent_id: string | null;
  run_id: string | null;
  level: LogLevel;
  message: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

// Use a simplified type - we cast at the boundary instead
export type Database = Record<string, never>;
