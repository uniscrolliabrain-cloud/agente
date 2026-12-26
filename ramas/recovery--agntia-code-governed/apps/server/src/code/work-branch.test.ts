// CODE_WORK_BRANCH_V1 - cada encargo gobernado trabaja en su propia rama
// code-pmv/<tarea> creada desde origin/main recien traido. Nunca sobre lo que
// dejo el encargo anterior, y un checkout sucio no se pisa.
import { it } from "node:test";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { prepareWorkBranch, codeWorkBranch } from "./work-branch.ts";
import { fixtureRepo } from "./work-branch-fixture.ts";

it("CODE_WORK_BRANCH_V1: the branch name is code-pmv/<short task id> and only that shape is accepted", () => {
  assert.equal(codeWorkBranch("3f2a9c1e-77aa-4b1b-9e0d-1234567890ab"), "code-pmv/3f2a9c1e77aa");
  assert.match(codeWorkBranch("Task_X"), /^code-pmv\/[a-z0-9]{12}$/, "short or odd ids fall back to a stable hash");
  assert.equal(codeWorkBranch("Task_X"), codeWorkBranch("Task_X"));
});

it("CODE_WORK_BRANCH_V1: each request starts a new branch from a freshly fetched origin/main, never from the previous request", async t => {
  const repo = await fixtureRepo(t);
  const head = await repo.advance("v2\n");
  const first = await prepareWorkBranch(repo.checkout, "code-pmv/aaaa1111");
  assert.equal(first.branch, "code-pmv/aaaa1111");
  assert.equal(first.base, head, "based on origin/main as it is now, even with a narrowed fetch refspec");
  assert.equal(first.resumed, false);
  assert.equal(repo.git("rev-parse", "--abbrev-ref", "HEAD"), "code-pmv/aaaa1111");
  // The first request leaves a commit behind on its branch.
  await writeFile(join(repo.checkout, "work.txt"), "first request\n");
  repo.git("add", "."); repo.git("commit", "-qm", "first request");

  const head3 = await repo.advance("v3\n");
  const second = await prepareWorkBranch(repo.checkout, "code-pmv/bbbb2222");
  assert.equal(second.base, head3);
  assert.equal(repo.git("rev-parse", "HEAD"), head3, "the second request does not inherit the first request's commit");
  assert.throws(() => repo.git("cat-file", "-e", "HEAD:work.txt"));

  // The same request (a resumed or retried launch) continues its own branch.
  const again = await prepareWorkBranch(repo.checkout, "code-pmv/aaaa1111");
  assert.equal(again.resumed, true);
  assert.equal(repo.git("log", "-1", "--format=%s"), "first request");
});

it("CODE_WORK_BRANCH_V1: a dirty checkout is never overwritten and the failure names the cause", async t => {
  const repo = await fixtureRepo(t);
  await prepareWorkBranch(repo.checkout, "code-pmv/aaaa1111");
  await writeFile(join(repo.checkout, "README.md"), "uncommitted edit\n");
  await writeFile(join(repo.checkout, "nuevo.ts"), "untracked\n");
  await assert.rejects(prepareWorkBranch(repo.checkout, "code-pmv/bbbb2222"), (error: Error & { files?: string[] }) => {
    assert.match(error.message, /^CODE_CHECKOUT_DIRTY/);
    assert.deepEqual(error.files?.sort(), ["README.md", "nuevo.ts"]);
    return true;
  });
  assert.equal(repo.git("rev-parse", "--abbrev-ref", "HEAD"), "code-pmv/aaaa1111", "nothing moved");
  assert.equal(repo.git("status", "--porcelain").split("\n").length, 2, "the edits are still there");
  await assert.rejects(prepareWorkBranch(repo.checkout, "main"), /CODE_WORK_BRANCH_INVALID/);
  await assert.rejects(prepareWorkBranch(repo.root, "code-pmv/cccc3333"), /CODE_CHECKOUT_NOT_GIT/);
});
