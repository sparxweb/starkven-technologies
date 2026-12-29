import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("PR Checks workflow: re-runs on edited base, blocks grep lookahead, and restricts Dependabot to develop", () => {
  const yml = fs.readFileSync(
    path.join(process.cwd(), ".github/workflows/pull-request-checks.yml"),
    "utf8"
  );

  assert.match(yml, /types:\s*\[opened,\s*synchronize,\s*reopened,\s*edited\]/);
  assert.doesNotMatch(yml, /\(\?!/);
  assert.doesNotMatch(yml, /\|\|\s*true/);
  assert.match(yml, /dependabot\[bot\]/);
  assert.match(yml, /set -euo pipefail/);
  assert.match(yml, /\.env\.example\)/);
});
