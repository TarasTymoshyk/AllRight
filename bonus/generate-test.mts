/**
 * Pipeline: manual test case (text) -> Playwright test that runs.
 *
 *   node bonus/generate-test.mts bonus/cases/01-cart-badge.md [--max-attempts 3]
 *
 * 1. Claude Code runs headless (`claude -p`) with a narrow tool set: it can read the repo,
 *    write a single file under tests/ui/generated/ and call bonus/dom-snapshot.mts to read
 *    the live site's data-test attributes. It cannot run tests or touch src/.
 * 2. The pipeline type-checks the project and runs the generated spec.
 * 3. On failure the output goes back into the same agent session (--resume), up to N attempts.
 * Every attempt is logged in bonus/runs/<case>/: prompt, agent reply, spec, run output.
 *
 * CLAUDE_BIN points at the Claude Code executable when `claude` is not on PATH.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const CLAUDE_BIN = process.env.CLAUDE_BIN ?? 'claude';

const args = process.argv.slice(2);
const casePath = args.find((a) => !a.startsWith('--'));
const maxIdx = args.indexOf('--max-attempts');
const maxAttempts = maxIdx >= 0 ? Number(args[maxIdx + 1]) : 3;
if (!casePath || !existsSync(casePath)) {
  console.error('usage: node bonus/generate-test.mts <case.md> [--max-attempts N]');
  process.exit(2);
}

const slug = basename(casePath, extname(casePath));
const specPath = `tests/ui/generated/${slug}.spec.ts`;
const runDir = join('bonus', 'runs', slug);
const caseText = readFileSync(casePath, 'utf8').trim();

rmSync(runDir, { recursive: true, force: true });
rmSync(specPath, { force: true });
mkdirSync(runDir, { recursive: true });

const ALLOWED_TOOLS = [
  'Read',
  'Glob',
  'Grep',
  'Write(./tests/ui/generated/**)',
  'Edit(./tests/ui/generated/**)',
  // On Windows Claude Code runs shell commands through its PowerShell tool, elsewhere through Bash.
  'Bash(node bonus/dom-snapshot.mts:*)',
  'PowerShell(node bonus/dom-snapshot.mts:*)',
];

const firstPrompt = `You are turning a manual test case into one Playwright test.

Test case written by a QA engineer:
<test-case>
${caseText}
</test-case>

Write the test to \`${specPath}\`. Create or change only that file.

Requirements:
- Follow CLAUDE.md in this repository.
- Import \`test\` and \`expect\` from '../../../src/ui/fixtures'. Read src/ui/fixtures.ts and the page objects in src/ui/pages/ first and use them. Do not change anything under src/.
- If you need a selector or text that the page objects do not cover, take it from the live site: \`node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product name>"]\`, where <page> has no leading slash (\`login\`, \`inventory.html\`, \`cart.html\`). Do not guess selectors.
- Every expected result in the test case must become an assertion.
- Do not run the test yourself. The pipeline runs it when you finish and sends you the output if it fails.

When you are done, reply in a few lines: which page objects you used, and which selectors or texts you took from dom-snapshot.`;

type AgentResult = {
  result?: string;
  session_id?: string;
  total_cost_usd?: number;
  num_turns?: number;
  is_error?: boolean;
  permission_denials?: unknown[];
};

function runAgent(prompt: string, sessionId?: string): AgentResult {
  const cliArgs = [
    '-p',
    '--output-format', 'json',
    '--permission-mode', 'default',
    '--max-turns', '40',
    ...(sessionId ? ['--resume', sessionId] : []),
    '--allowedTools', ...ALLOWED_TOOLS,
  ];
  const res = spawnSync(CLAUDE_BIN, cliArgs, { input: prompt, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw res.error;
  try {
    return JSON.parse(res.stdout) as AgentResult;
  } catch {
    throw new Error(`claude returned non-JSON output (exit ${res.status}):\n${res.stdout}\n${res.stderr}`);
  }
}

function sh(command: string): { ok: boolean; output: string } {
  const res = spawnSync(command, {
    shell: true,
    encoding: 'utf8',
    env: { ...process.env, FORCE_COLOR: '0', CI: '' },
    maxBuffer: 64 * 1024 * 1024,
  });
  return { ok: res.status === 0, output: `${res.stdout}${res.stderr}`.trim() };
}

function check(): { ok: boolean; report: string; command: string } {
  const tsc = sh('npx tsc --noEmit');
  if (!tsc.ok) return { ok: false, command: 'npx tsc --noEmit', report: tsc.output };
  const command = `npx playwright test ${specPath} --project=ui --reporter=line`;
  const pw = sh(command);
  return { ok: pw.ok, command, report: pw.output };
}

const attempts: Array<Record<string, unknown>> = [];
let sessionId: string | undefined;
let prompt = firstPrompt;
let passed = false;
let totalCost = 0;

for (let n = 1; n <= maxAttempts; n++) {
  console.log(`[${slug}] attempt ${n}/${maxAttempts}: generating...`);
  writeFileSync(join(runDir, `attempt-${n}.prompt.md`), prompt);

  const agent = runAgent(prompt, sessionId);
  sessionId = agent.session_id ?? sessionId;
  totalCost += agent.total_cost_usd ?? 0;
  writeFileSync(
    join(runDir, `attempt-${n}.agent.md`),
    `${agent.result ?? '(no result)'}\n\n---\nturns: ${agent.num_turns}, cost: $${agent.total_cost_usd?.toFixed(4)}, ` +
      `permission denials: ${JSON.stringify(agent.permission_denials ?? [])}\n`,
  );

  if (!existsSync(specPath)) {
    attempts.push({ attempt: n, generated: false, agentError: agent.is_error ?? false });
    prompt = `The file ${specPath} does not exist. Write the test to that path.`;
    continue;
  }
  copyFileSync(specPath, join(runDir, `attempt-${n}.spec.ts`));

  console.log(`[${slug}] attempt ${n}/${maxAttempts}: running...`);
  const result = check();
  writeFileSync(join(runDir, `attempt-${n}.run.txt`), `$ ${result.command}\n\n${result.report}\n`);
  attempts.push({ attempt: n, generated: true, passed: result.ok, command: result.command });
  console.log(`[${slug}] attempt ${n}/${maxAttempts}: ${result.ok ? 'PASSED' : 'FAILED'}`);

  if (result.ok) {
    passed = true;
    break;
  }
  prompt = `The pipeline ran the test and it failed (attempt ${n} of ${maxAttempts}).

$ ${result.command}
${result.report.slice(-6000)}

Fix ${specPath}. Reply in a few lines: what was wrong and what you changed.`;
}

const summary = { case: casePath, spec: specPath, passed, attempts, totalCostUsd: Number(totalCost.toFixed(4)), sessionId };
writeFileSync(join(runDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(`[${slug}] ${passed ? 'PASSED' : 'NOT PASSED'} after ${attempts.length} attempt(s), cost $${summary.totalCostUsd}`);
process.exit(passed ? 0 : 1);
