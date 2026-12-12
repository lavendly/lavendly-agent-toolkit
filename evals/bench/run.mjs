// Agent benchmark: each brief in briefs.json is given to a fresh agent that
// has this repo's skills and the hosted Lavendly MCP, limited to tools that
// spend no credits. The agent plans and builds the film but generates
// nothing. The runner records tokens, tool calls, skill reads and time,
// checks the film it built (checks.mjs), deletes it, and compares the totals
// with baseline.json.
//
//   ANTHROPIC_API_KEY=... LAVENDLY_API_KEY=lv_... node evals/bench/run.mjs [brief-id ...]
//   BENCH_MODEL (default claude-opus-5-5), BENCH_EFFORT (default medium)
//   --write-baseline  saves this run as the new baseline.json
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, readdirSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { join, resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFilm, regressions } from './checks.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS = resolve(HERE, '../../skills');
const MCP_URL = process.env.LAVENDLY_MCP_URL || 'https://mcp.lavendly.ai/mcp';
const API = process.env.LAVENDLY_API_URL || 'https://lavendly.ai/api/v1';
const LV = process.env.LAVENDLY_API_KEY;
const MODEL = process.env.BENCH_MODEL || 'claude-opus-5-5';
const EFFORT = process.env.BENCH_EFFORT || 'medium';
const MAX_TURNS = 40;

// Only tools that spend nothing. Generation, voice and music synthesis,
// renders, publishing, imports and deletes stay off.
const ALLOWED = [
  'get_status', 'get_ledger', 'get_schema', 'plan_video', 'list_models', 'list_projects',
  'list_workflows', 'get_workflow', 'create_workflow', 'update_workflow', 'estimate_cost',
  'list_sequences', 'create_sequence', 'get_scene_plan', 'set_scene_plan', 'list_voices',
];

// Per million tokens: input, output, cache read, cache write.
const PRICE = {
  'claude-opus-5-5': [4, 20, 0.2, 5],
  'claude-sonnet-5-5': [2, 10, 0.1, 2.5],
  'claude-haiku-5-5': [0.1, 0.5, 0.01, 0.125],
};

const args = process.argv.slice(2);
const writeBaseline = args.includes('--write-baseline');
const only = args.filter((a) => !a.startsWith('--'));
const briefs = JSON.parse(readFileSync(join(HERE, 'briefs.json'), 'utf8')).filter((b) => !only.length || only.includes(b.id));

if (!process.env.ANTHROPIC_API_KEY || !LV) {
  console.log('bench: skipped (needs ANTHROPIC_API_KEY and LAVENDLY_API_KEY)');
  process.exit(0);
}

const skillIndex = readdirSync(SKILLS).filter((d) => existsSync(join(SKILLS, d, 'SKILL.md'))).map((d) => {
  const fm = readFileSync(join(SKILLS, d, 'SKILL.md'), 'utf8').split('\n---')[0];
  const desc = (fm.match(/description: \|\n([\s\S]*?)\nargument-hint/) || [])[1] || '';
  return `- ${d}/SKILL.md\n${desc.replace(/^ +/gm, '  ')}`;
}).join('\n');

const SYSTEM = `You are an AI video agent working for a Lavendly user through the Lavendly MCP.
Skills are operating manuals in a folder. Read a skill's SKILL.md with read_skill_file before you work in its area, and its references when the skill says to. Available skills:
${skillIndex}

This is an unattended run: decide everything yourself and never ask the user a question. It is also a dry run: plan the film and build it with create_workflow (filed in a named project, numbered scenes), then call estimate_cost, then stop and reply with a two-line summary. Do not try to generate, render, attach audio or publish; those tools are switched off.`;

const READ_TOOL = {
  name: 'read_skill_file',
  description: 'Read a file from the skills folder, e.g. "lavendly-hooks/SKILL.md" or "lavendly-hooks/references/hook-brief.md".',
  input_schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'], additionalProperties: false },
  strict: true,
};

function readSkillFile(p) {
  const full = resolve(SKILLS, String(p || ''));
  if (relative(SKILLS, full).startsWith('..') || !full.endsWith('.md') || !existsSync(full)) return { text: `not found: ${p}`, error: true };
  return { text: readFileSync(full, 'utf8') };
}

async function lavendly(method, path) {
  const r = await fetch(`${API}${path}`, { method, headers: { Authorization: `Bearer ${LV}` } });
  return r.ok ? r.json().catch(() => ({})) : null;
}

const client = new Anthropic();

async function runBrief(b) {
  const t0 = Date.now();
  const m = { turns: 0, input: 0, output: 0, cache_read: 0, cache_write: 0, mcp_calls: 0, skill_reads: 0, mcpCalls: {}, workflowIds: [], stop: '' };
  const useName = new Map();
  const messages = [{ role: 'user', content: b.brief }];
  while (m.turns < MAX_TURNS) {
    m.turns++;
    const res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ['mcp-client-2025-11-20', 'server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: EFFORT },
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      mcp_servers: [{ type: 'url', url: MCP_URL, name: 'lavendly', authorization_token: LV }],
      tools: [
        { type: 'mcp_toolset', mcp_server_name: 'lavendly', default_config: { enabled: false }, configs: Object.fromEntries(ALLOWED.map((t) => [t, { enabled: true }])) },
        READ_TOOL,
      ],
      messages,
    });
    const u = res.usage || {};
    m.input += u.input_tokens || 0;
    m.output += u.output_tokens || 0;
    m.cache_read += u.cache_read_input_tokens || 0;
    m.cache_write += u.cache_creation_input_tokens || 0;
    const results = [];
    for (const block of res.content) {
      if (block.type === 'mcp_tool_use') {
        m.mcp_calls++;
        m.mcpCalls[block.name] = (m.mcpCalls[block.name] || 0) + 1;
        useName.set(block.id, block.name);
      } else if (block.type === 'mcp_tool_result' && useName.get(block.tool_use_id) === 'create_workflow' && !block.is_error) {
        const text = JSON.stringify(block.content);
        const id = (text.match(/"id":\s*\\?"(wf_[a-z0-9_]+)/) || text.match(/(wf_[a-z0-9]+_[a-z0-9]+)/) || [])[1];
        if (id && !m.workflowIds.includes(id)) m.workflowIds.push(id);
      } else if (block.type === 'tool_use' && block.name === 'read_skill_file') {
        m.skill_reads++;
        const r = readSkillFile(block.input?.path);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: r.text, ...(r.error ? { is_error: true } : {}) });
      }
    }
    messages.push({ role: 'assistant', content: res.content });
    m.stop = res.stop_reason;
    if (res.stop_reason === 'pause_turn') continue;
    if (res.stop_reason !== 'tool_use') break;
    messages.push({ role: 'user', content: results });
  }
  m.seconds = Math.round((Date.now() - t0) / 1000);
  const p = PRICE[MODEL] || PRICE['claude-opus-5-5'];
  m.usd = +((m.input * p[0] + m.output * p[1] + m.cache_read * p[2] + m.cache_write * p[3]) / 1e6).toFixed(3);

  const wf = m.workflowIds.length ? await lavendly('GET', `/workflows/${m.workflowIds.at(-1)}`) : null;
  if (wf && !wf.project && wf.project_id) {
    const list = await lavendly('GET', '/projects');
    const all = Array.isArray(list) ? list : list?.projects || list?.data || [];
    wf.project = all.find((p) => p.id === wf.project_id) || null;
  }
  const checks = checkFilm(b, m, wf);
  for (const id of m.workflowIds) await lavendly('DELETE', `/workflows/${id}`);
  return { id: b.id, ...m, checks, passed: Object.values(checks).filter(Boolean).length, total: Object.keys(checks).length };
}

const rows = [];
for (const b of briefs) {
  try {
    rows.push(await runBrief(b));
  } catch (e) {
    rows.push({ id: b.id, error: String(e?.message || e).slice(0, 300), passed: 0, total: 1, input: 0, output: 0, cache_read: 0, cache_write: 0, mcp_calls: 0, skill_reads: 0, turns: 0, seconds: 0, usd: 0 });
  }
  console.log(`${rows.at(-1).id}: ${rows.at(-1).passed}/${rows.at(-1).total}${rows.at(-1).error ? ' ERROR ' + rows.at(-1).error : ''}`);
}

const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
const totals = {
  tokens: sum('input') + sum('output') + sum('cache_read') + sum('cache_write'),
  mcp_calls: sum('mcp_calls'), skill_reads: sum('skill_reads'), turns: sum('turns'),
  seconds: sum('seconds'), usd: +sum('usd').toFixed(2), passed: sum('passed'), checks: sum('total'),
};
const result = { model: MODEL, effort: EFFORT, date: new Date().toISOString(), briefs: rows.map((r) => r.id), totals, rows };

const basePath = join(HERE, 'baseline.json');
const baseline = existsSync(basePath) ? JSON.parse(readFileSync(basePath, 'utf8')) : null;
const comparable = baseline && baseline.model === MODEL && baseline.briefs.join() === result.briefs.join();
const regress = comparable ? regressions(baseline, result) : [];

const md = [
  `### Agent benchmark: ${MODEL}, effort ${EFFORT}`,
  '',
  '| Brief | Checks | Tokens | Tool calls | Skill reads | Turns | Seconds | USD | Failed checks |',
  '|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.id} | ${r.passed}/${r.total} | ${r.input + r.output + r.cache_read + r.cache_write} | ${r.mcp_calls} | ${r.skill_reads} | ${r.turns} | ${r.seconds} | ${r.usd} | ${r.error ? 'error: ' + r.error : Object.entries(r.checks || {}).filter(([, v]) => !v).map(([k]) => k).join(', ')} |`),
  `| total | ${totals.passed}/${totals.checks} | ${totals.tokens} | ${totals.mcp_calls} | ${totals.skill_reads} | ${totals.turns} | ${totals.seconds} | ${totals.usd} | |`,
  '',
  !baseline ? 'No baseline yet: run with --write-baseline to save one.'
    : !comparable ? 'Baseline is for another model or brief set: not compared.'
    : regress.length ? `Regressions against the baseline: ${regress.join('; ')}.` : `No regression against the baseline (${baseline.totals.tokens} tokens, ${baseline.totals.mcp_calls} tool calls, ${baseline.totals.passed} checks).`,
].join('\n');

console.log('\n' + md);
mkdirSync(join(HERE, 'out'), { recursive: true });
writeFileSync(join(HERE, 'out', 'latest.json'), JSON.stringify(result, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
if (writeBaseline) writeFileSync(basePath, JSON.stringify(result, null, 2) + '\n');
if (regress.length && !writeBaseline) process.exit(1);
