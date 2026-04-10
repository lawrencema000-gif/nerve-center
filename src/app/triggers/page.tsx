"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockTriggers, mockAgents } from "@/lib/mock-data";
import { Plus, Zap, Clock, Webhook, MousePointerClick } from "lucide-react";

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

const typeIcons = {
  cron: Clock,
  event: Zap,
  webhook: Webhook,
  manual: MousePointerClick,
};

export default function TriggersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Triggers</h1>
          <p className="text-sm text-muted-foreground">
            Manage cron schedules, webhooks, and event triggers
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Trigger
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
              <Zap className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockTriggers.filter((t) => t.active).length}
              </p>
              <p className="text-xs text-muted-foreground">Active Triggers</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Clock className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockTriggers.filter((t) => t.type === "cron").length}
              </p>
              <p className="text-xs text-muted-foreground">Cron Jobs</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
              <Webhook className="h-4 w-4 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockTriggers.filter((t) => t.type === "webhook").length}
              </p>
              <p className="text-xs text-muted-foreground">Webhooks</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Triggers table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trigger</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Last Fired</TableHead>
                <TableHead>Next Fire</TableHead>
                <TableHead className="text-center">Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTriggers.map((trigger) => {
                const agent = mockAgents.find((a) => a.id === trigger.agent_id);
                const TypeIcon = typeIcons[trigger.type];
                return (
                  <TableRow key={trigger.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TypeIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">
                          {trigger.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-mono">
                        {trigger.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {agent?.name || "Unknown"}
                    </TableCell>
                    <TableCell>
                      <code className="text-xs text-muted-foreground">
                        {trigger.cron_expression || "—"}
                      </code>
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
                    <TableCell className="text-center">
                      <Switch checked={trigger.active} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
