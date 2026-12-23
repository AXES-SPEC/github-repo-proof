const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateRepository,
  createGitHubRequest
} = require("../src/github");

test("accepts a valid owner/repo identifier", () => {
  assert.equal(validateRepository("primus-labs/zktls-core-sdk"), "primus-labs/zktls-core-sdk");
  assert.equal(validateRepository("facebook/react"), "facebook/react");
});

test("rejects malformed repository identifiers", () => {
  for (const value of ["", "owner", "/repo", "owner/", "owner/repo/extra", "owner name/repo"]) {
    assert.throws(() => validateRepository(value));
  }
});

test("rejects non-string and invalid GitHub path components", () => {
  for (const value of [null, undefined, 42, "../repo", "owner/..", "owner/.", "owner/repo?query=1", "owner/repo#fragment", "owner/repo\\name"]) {
    assert.throws(() => validateRepository(value));
  }
});

test("rejects owner and repository names beyond GitHub length limits", () => {
  assert.throws(() => validateRepository(`${"a".repeat(40)}/repo`));
  assert.throws(() => validateRepository(`owner/${"a".repeat(101)}`));
});

test("builds the expected GitHub API request", () => {
  const { request, reveal } = createGitHubRequest("facebook/react");

  assert.deepEqual(request, {
    url: "https://api.github.com/repos/facebook/react",
    method: "GET",
    header: { "User-Agent": "github-repo-proof" },
    body: ""
  });

  assert.deepEqual(reveal, [
    { keyName: "full_name", parseType: "json", parsePath: "$.full_name" },
    { keyName: "stars", parseType: "json", parsePath: "$.stargazers_count" }
  ]);
});

test("does not build a request for an invalid repository", () => {
  assert.throws(() => createGitHubRequest("not-a-repository"));
});
