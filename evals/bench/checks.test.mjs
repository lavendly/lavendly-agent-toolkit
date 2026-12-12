// node evals/bench/checks.test.mjs: the checks, on a film shaped like the
// one create_workflow returned live on 2026-12-12.
import assert from 'node:assert/strict';
import { checkFilm, regressions, scenes } from './checks.mjs';

const clip = (id, x, purpose, action) => ({
  id, type: 'videoGenerator', position: { x, y: 320 },
  data: { purpose, direction: { action }, prompt: 'One continuous take.' },
});
const group = (id, x, name, member) => ({ id, type: 'group', position: { x: x - 24, y: 28 }, data: { name, memberIds: [member] } });

const film = {
  duration: 30,
  project: { name: 'Kitchen science' },
  nodes: [
    group('g1', 760, '02 Glass', 'v1'), clip('v1', 760, 'rehook: cliffhanger, paid off in 03', 'A second cube cracks.'),
    group('g0', 0, '01 Hook', 'v0'), clip('v0', 0, 'hook: curiosity-gap + pattern-interrupt', 'A cube splits.'),
    group('g2', 1520, '03 Payoff', 'v2'), clip('v2', 1520, 'payoff', 'The glass is clear.'),
  ],
};
const brief = { seconds: 30, hook: true, hook_any: ['curiosity-gap', 'mistake-warning'] };
const run = { workflowIds: ['wf_a'], mcpCalls: { estimate_cost: 1 } };

assert.deepEqual(scenes(film).map((s) => s.name), ['01 Hook', '02 Glass', '03 Payoff'], 'scenes sort by canvas x');
assert.ok(Object.values(checkFilm(brief, run, film)).every(Boolean), 'a good film passes every check');

const camFirst = structuredClone(film);
camFirst.nodes[1].data.direction.action = '';
assert.equal(checkFilm(brief, run, camFirst).every_scene_has_action, false, 'a dropped action fails');

const tooMany = structuredClone(film);
tooMany.nodes[5].data.purpose = 'rehook: pattern-interrupt';
assert.equal(checkFilm(brief, run, tooMany).rehooks_sparing, false, 'a re-hook in the last scene of a 30 s film fails');
assert.equal(checkFilm({ ...brief, seconds: 20 }, run, film).rehooks_sparing, false, 'a re-hook in a 20 s film fails');
const none = structuredClone(film);
none.nodes[1].data.purpose = 'bridge: second crack';
assert.equal(checkFilm(brief, run, none).rehooks_sparing, true, 'no re-hook is fine');

const mcp = { ...film, project: { name: 'MCP' } };
assert.equal(checkFilm(brief, run, mcp).named_project, false, 'the catch-all project fails');

assert.equal(checkFilm({ ...brief, hook_any: ['humor'] }, run, film).hook_fits, false, 'a hook outside the list fails');
assert.equal(checkFilm(brief, { ...run, workflowIds: [] }, null).one_film, false, 'no film fails');

const base = { totals: { tokens: 100, mcp_calls: 10, passed: 8 } };
assert.deepEqual(regressions(base, { totals: { tokens: 119, mcp_calls: 12, passed: 8 } }), []);
assert.equal(regressions(base, { totals: { tokens: 130, mcp_calls: 13, passed: 7 } }).length, 3);
assert.deepEqual(regressions(null, { totals: {} }), []);

console.log('bench checks: ok');
