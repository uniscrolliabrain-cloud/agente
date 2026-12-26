import { describe, it, expect } from "vitest";
import { assertCodeCheckoutIdentity } from "../apps/server/src/engine/execution/code-checkout-identity.ts";

describe("code checkout identity", () => {
  const target = { repositoryId: "123", branch: "campaign/test", expectedHead: "a".repeat(40) };
  const evidence = { repositoryId: "123", branch: "campaign/test", head: "a".repeat(40), clean: true };
  it("accepts exact clean identity", () => {
    expect(() => assertCodeCheckoutIdentity(target, evidence)).not.toThrow();
  });
  it("rejects mismatched identity and missing evidence", () => {
    for (const bad of [{...evidence, repositoryId:"124"}, {...evidence, branch:"main"}, {...evidence, head:"b".repeat(40)}, {...evidence, clean:false}, null]) {
      expect(() => assertCodeCheckoutIdentity(target, bad)).toThrow();
    }
  });
});
