// ============================================================
// Scheduler — runs the risk check automatically on a cron schedule.
// Default: every day at 07:00, before school day starts.
// Configurable via RISK_CRON_SCHEDULE env var (standard cron syntax).
// ============================================================

import cron from 'node-cron';
import { runRiskCheck } from '../modules/risk/risk.orchestrator.js';

const DEFAULT_SCHEDULE = '0 7 * * *'; // every day at 07:00

export function startRiskScheduler() {
  const schedule = process.env.RISK_CRON_SCHEDULE || DEFAULT_SCHEDULE;

  if (!cron.validate(schedule)) {
    console.error(`[risk-agent] Invalid RISK_CRON_SCHEDULE "${schedule}" — scheduler not started`);
    return;
  }

  cron.schedule(schedule, async () => {
    console.log(`[risk-agent] Scheduled run starting at ${new Date().toISOString()}`);
    try {
      const report = await runRiskCheck();
      console.log(`[risk-agent] Scheduled run complete:`, report);
    } catch (error) {
      console.error('[risk-agent] Scheduled run failed:', error);
    }
  });

  console.log(`[risk-agent] Scheduler started with cron expression "${schedule}"`);
}
