"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AgentStatusBadge,
  LogLevelBadge,
} from "@/components/status-badge";
import { useAgents } from "@/hooks/use-agents";
import { useLogs } from "@/hooks/use-logs";
import { useLearnings } from "@/hooks/use-learnings";
import {
  Bot,
  Zap,
  Activity,
  Brain,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

function formatRelativeTime(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mb-1" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function OverviewPage() {
  const { agents, loading: agentsLoading } = useAgents();
  const { logs, loading: logsLoading } = useLogs(undefined, 50);
  const { learnings, loading: learningsLoading } = useLearnings();

  const activeAgents = agents.filter((a) => a.status === "running").length;
  const totalRuns = agents.reduce((sum, a) => sum + a.total_runs, 0);
  const avgSuccess =
    agents.length > 0
      ? agents.reduce((sum, a) => sum + a.success_rate, 0) / agents.length
      : 0;
  const errorAgents = agents.filter((a) => a.status === "error").length;

  if (agentsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Command Centre
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time overview of all autonomous agents
          </p>
        </div>
        <StatsSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Command Centre
        </h1>
        <p className="text-sm text-muted-foreground">
          Real-time overview of all autonomous agents
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Agents
            </CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{agents.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-emerald-500">{activeAgents} active</span>{" "}
              right now
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Runs
            </CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {totalRuns.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all agents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Success Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgSuccess.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Across all agents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Errors
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">
              {errorAgents}
            </div>
            <p className="text-xs text-muted-foreground">
              Agents need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Agent grid + Recent activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Agent status grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Agent Fleet</h2>
            <Link
              href="/agents"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {agents.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Bot className="mx-auto mb-3 h-8 w-8" />
                <p>No agents yet. Create your first agent to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {agents.slice(0, 6).map((agent) => (
                <Link key={agent.id} href={`/agents/${agent.id}`}>
                  <Card className="transition-colors hover:bg-muted/50 cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-medium">
                              {agent.name}
                            </h3>
                            <AgentStatusBadge status={agent.status} />
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {agent.description}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Activity className="h-3 w-3" />
                          {agent.total_runs} runs
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {agent.success_rate}%
                        </span>
                        {agent.last_run_at && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(agent.last_run_at)}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Recent logs */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Live Feed</h2>
              <Link
                href="/logs"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <Card>
              <CardContent className="p-0">
                {logsLoading ? (
                  <div className="p-4 space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                ) : logs.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">
                    No logs yet
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {logs.slice(0, 6).map((log) => {
                      const agent = agents.find(
                        (a) => a.id === log.agent_id
                      );
                      return (
                        <div
                          key={log.id}
                          className="flex items-start gap-3 p-3"
                        >
                          <LogLevelBadge level={log.level} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs leading-relaxed line-clamp-2">
                              {log.message}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-[10px] text-muted-foreground">
                              {agent && <span>{agent.name}</span>}
                              <span>
                                {formatRelativeTime(log.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent learnings */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4" /> Learnings
            </h2>
            <Card>
              <CardContent className="p-0">
                {learningsLoading ? (
                  <div className="p-4 space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : learnings.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">
                    No learnings yet — run agents to generate insights
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {learnings.slice(0, 4).map((learning) => {
                      const agent = agents.find(
                        (a) => a.id === learning.agent_id
                      );
                      return (
                        <div key={learning.id} className="p-3 space-y-1">
                          <p className="text-xs leading-relaxed">
                            {learning.insight}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="text-[10px] px-1.5 py-0"
                            >
                              {learning.category}
                            </Badge>
                            {agent && (
                              <span className="text-[10px] text-muted-foreground">
                                {agent.name}
                              </span>
                            )}
                            {learning.applied && (
                              <CheckCircle2 className="ml-auto h-3 w-3 text-emerald-500" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
