-- Nerve Center: Agent Command Centre Database Schema

-- Agents registry
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'general',
  goal TEXT NOT NULL DEFAULT '',
  prompt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'running', 'error', 'stopped')),
  schedule TEXT,
  trigger_type TEXT CHECK (trigger_type IN ('cron', 'event', 'webhook', 'manual')),
  total_runs INTEGER NOT NULL DEFAULT 0,
  success_rate REAL NOT NULL DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Agent run history
CREATE TABLE agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'cancelled')),
  output TEXT,
  error TEXT,
  score REAL,
  tokens_used INTEGER,
  duration_ms INTEGER,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Self-improvement learnings
CREATE TABLE agent_learnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  run_id UUID REFERENCES agent_runs(id) ON DELETE SET NULL,
  insight TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  applied BOOLEAN NOT NULL DEFAULT false,
  impact_score REAL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Agent persistent memory (key-value)
CREATE TABLE agent_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(agent_id, key)
);

-- Triggers (cron, event, webhook)
CREATE TABLE triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('cron', 'event', 'webhook', 'manual')),
  name TEXT NOT NULL,
  config JSONB NOT NULL DEFAULT '{}',
  cron_expression TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  last_fired_at TIMESTAMPTZ,
  next_fire_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Global logs
CREATE TABLE logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  run_id UUID REFERENCES agent_runs(id) ON DELETE SET NULL,
  level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'warn', 'error', 'debug')),
  message TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_agent_runs_agent_id ON agent_runs(agent_id);
CREATE INDEX idx_agent_runs_status ON agent_runs(status);
CREATE INDEX idx_agent_learnings_agent_id ON agent_learnings(agent_id);
CREATE INDEX idx_agent_memory_agent_id ON agent_memory(agent_id);
CREATE INDEX idx_triggers_agent_id ON triggers(agent_id);
CREATE INDEX idx_logs_agent_id ON logs(agent_id);
CREATE INDEX idx_logs_created_at ON logs(created_at DESC);

-- Auto-update updated_at on agents
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Enable realtime for live dashboard updates
ALTER PUBLICATION supabase_realtime ADD TABLE agents;
ALTER PUBLICATION supabase_realtime ADD TABLE agent_runs;
ALTER PUBLICATION supabase_realtime ADD TABLE logs;

-- Seed: Example agents
INSERT INTO agents (name, description, type, goal, status, schedule, trigger_type, total_runs, success_rate) VALUES
  ('Code Reviewer', 'Automatically reviews PRs for quality, security, and best practices', 'code-review', 'Catch bugs and enforce code standards before merge', 'idle', '0 */2 * * *', 'cron', 47, 94.5),
  ('SEO Monitor', 'Tracks rankings, crawl errors, and content performance', 'seo', 'Maintain top-3 rankings for target keywords', 'running', '0 6 * * *', 'cron', 182, 88.2),
  ('Content Writer', 'Generates blog posts and social media content', 'content', 'Publish 3 high-quality articles per week', 'idle', '0 9 * * 1,3,5', 'cron', 36, 91.0),
  ('Infra Watchdog', 'Monitors server health, uptime, and resource usage', 'monitoring', 'Zero downtime, alert on anomalies within 60s', 'running', '*/5 * * * *', 'cron', 1024, 99.8),
  ('Sales Outreach', 'Manages lead scoring and automated follow-ups', 'sales', 'Convert 15% of qualified leads per month', 'stopped', '0 8 * * 1-5', 'cron', 89, 72.5),
  ('Data Pipeline', 'ETL jobs for analytics and reporting', 'data', 'Process daily data within 30 minutes', 'idle', '0 2 * * *', 'cron', 365, 97.3);
