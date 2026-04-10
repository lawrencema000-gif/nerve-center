"use client";

import { use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AgentStatusBadge,
  RunStatusBadge,
} from "@/components/status-badge";
import {
  mockAgents,
  mockRuns,
  mockLearnings,
  mockTriggers,
} from "@/lib/mock-data";
import {
  ArrowLeft,
  Play,
  Pause,
  Settings,
  Activity,
  Brain,
  Clock,
  Zap,
  Target,
  CheckCircle2,
  XCircle,
  TrendingUp,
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

function formatDuration(ms: number | null) {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

export default function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const agent = mockAgents.find((a) => a.id === id);
  const runs = mockRuns.filter((r) => r.agent_id === id);
  const learnings = mockLearnings.filter((l) => l.agent_id === id);
  const triggers = mockTriggers.filter((t) => t.agent_id === id);

  if (!agent) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Agent not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Link
              href="/agents"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight">
              {agent.name}
            </h1>
            <AgentStatusBadge status={agent.status} />
          </div>
          <p className="text-sm text-muted-foreground ml-7">
            {agent.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Settings className="h-3.5 w-3.5" /> Configure
          </Button>
          <Button size="sm" className="gap-2">
            <Play className="h-3.5 w-3.5" /> Run Now
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Activity className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{agent.total_runs}</p>
              <p className="text-xs text-muted-foreground">Total Runs</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{agent.success_rate}%</p>
              <p className="text-xs text-muted-foreground">Success Rate</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
              <Brain className="h-4 w-4 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{learnings.length}</p>
              <p className="text-xs text-muted-foreground">Learnings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {agent.last_run_at ? formatRelativeTime(agent.last_run_at) : "—"}
              </p>
              <p className="text-xs text-muted-foreground">Last Run</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goal */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Target className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                GOAL
              </p>
              <p className="text-sm">{agent.goal}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="runs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="runs" className="gap-2">
            <Activity className="h-3.5 w-3.5" /> Runs
          </TabsTrigger>
          <TabsTrigger value="learnings" className="gap-2">
            <Brain className="h-3.5 w-3.5" /> Learnings
          </TabsTrigger>
          <TabsTrigger value="triggers" className="gap-2">
            <Zap className="h-3.5 w-3.5" /> Triggers
          </TabsTrigger>
          <TabsTrigger value="config" className="gap-2">
            <Settings className="h-3.5 w-3.5" /> Config
          </TabsTrigger>
        </TabsList>

        {/* Runs tab */}
        <TabsContent value="runs">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Output</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Tokens</TableHead>
                    <TableHead className="text-right">Duration</TableHead>
                    <TableHead>Started</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {runs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No runs yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    runs.map((run) => (
                      <TableRow key={run.id}>
                        <TableCell>
                          <RunStatusBadge status={run.status} />
                        </TableCell>
                        <TableCell className="max-w-[300px]">
                          <p className="text-xs line-clamp-2">
                            {run.output || run.error || "In progress..."}
                          </p>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          {run.score !== null ? (
                            <span
                              className={
                                run.score >= 90
                                  ? "text-emerald-400"
                                  : run.score >= 70
                                  ? "text-amber-400"
                                  : "text-red-400"
                              }
                            >
                              {run.score}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {run.tokens_used?.toLocaleString() || "—"}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {formatDuration(run.duration_ms)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatRelativeTime(run.started_at)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Learnings tab */}
        <TabsContent value="learnings">
          <div className="space-y-3">
            {learnings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No learnings yet — this agent hasn&apos;t self-improved
                </CardContent>
              </Card>
            ) : (
              learnings.map((learning) => (
                <Card key={learning.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          learning.applied
                            ? "bg-emerald-500/10"
                            : "bg-amber-500/10"
                        }`}
                      >
                        {learning.applied ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Clock className="h-4 w-4 text-amber-400" />
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm">{learning.insight}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            {learning.category}
                          </Badge>
                          {learning.impact_score && (
                            <span className="text-[10px] text-muted-foreground">
                              Impact: {learning.impact_score}/10
                            </span>
                          )}
                          <span className="text-[10px] text-muted-foreground">
                            {formatRelativeTime(learning.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Triggers tab */}
        <TabsContent value="triggers">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead>Last Fired</TableHead>
                    <TableHead>Next Fire</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {triggers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No triggers configured
                      </TableCell>
                    </TableRow>
                  ) : (
                    triggers.map((trigger) => (
                      <TableRow key={trigger.id}>
                        <TableCell className="font-medium text-sm">
                          {trigger.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono">
                            {trigger.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs text-muted-foreground">
                            {trigger.cron_expression || "—"}
                          </code>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex h-2 w-2 rounded-full ${
                              trigger.active ? "bg-emerald-500" : "bg-zinc-500"
                            }`}
                          />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {trigger.last_fired_at
                            ? formatRelativeTime(trigger.last_fired_at)
                            : "Never"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {trigger.next_fire_at
                            ? formatRelativeTime(trigger.next_fire_at)
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Config tab */}
        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Agent Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Type
                  </p>
                  <p className="text-sm font-mono">{agent.type}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Schedule
                  </p>
                  <p className="text-sm font-mono">
                    {agent.schedule || "None"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Trigger Type
                  </p>
                  <p className="text-sm font-mono">
                    {agent.trigger_type || "None"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Created
                  </p>
                  <p className="text-sm">
                    {new Date(agent.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  System Prompt
                </p>
                <pre className="rounded-lg bg-muted p-4 text-xs font-mono whitespace-pre-wrap">
                  {agent.prompt}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
