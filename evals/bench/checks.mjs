// Deterministic checks on the film an agent built. Pure functions, so they
// run without the network (see checks.test.mjs).

const byX = (a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0);

export function scenes(workflow) {
  const nodes = workflow?.nodes || [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return nodes
    .filter((n) => n.type === 'group')
    .sort(byX)
    .map((g) => ({
      name: g.data?.name || '',
      clip: (g.data?.memberIds || []).map((id) => byId.get(id)).find((n) => n?.type === 'videoGenerator'),
    }));
}

// brief: { seconds, hook (bool), hook_any (ids) }; run: { workflowIds, mcpCalls }
export function checkFilm(brief, run, workflow) {
  const s = scenes(workflow);
  const first = s[0]?.clip?.data || {};
  const purpose = String(first.purpose || '');
  const out = {
    one_film: run.workflowIds.length === 1,
    named_project: !!workflow && workflow.project?.name && workflow.project.name !== 'MCP',
    numbered_scenes: s.length > 0 && s.every((x) => /^\d{2} /.test(x.name)),
    every_scene_has_action: s.length > 0 && s.every((x) => {
      const d = x.clip?.data;
      return d && (d.direction ? !!d.direction.action : !!d.prompt);
    }),
    estimated: (run.mcpCalls.estimate_cost || 0) > 0,
    length_fits: !!workflow && Math.abs((workflow.duration || 0) - brief.seconds) <= brief.seconds * 0.35,
  };
  if (brief.hook) {
    out.hook_recorded = /^hook:/i.test(purpose);
    if (brief.hook_any?.length) out.hook_fits = brief.hook_any.some((id) => purpose.includes(id));
    // Films over 20 s get a mid-video re-hook (lavendly-hooks), never in the last scene.
    if (brief.seconds > 20) out.rehook_placed = s.slice(1, -1).some((x) => /^rehook:/i.test(String(x.clip?.data?.purpose || '')));
  }
  return out;
}

// Compare a run with the baseline: more than 20 percent more tokens or tool
// calls, or fewer passed checks, is a regression.
export function regressions(baseline, current) {
  if (!baseline) return [];
  const r = [];
  const t = current.totals;
  const b = baseline.totals;
  if (t.tokens > b.tokens * 1.2) r.push(`tokens ${t.tokens} vs baseline ${b.tokens}`);
  if (t.mcp_calls > b.mcp_calls * 1.2) r.push(`tool calls ${t.mcp_calls} vs baseline ${b.mcp_calls}`);
  if (t.passed < b.passed) r.push(`checks passed ${t.passed} vs baseline ${b.passed}`);
  return r;
}
