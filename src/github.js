function validateRepository(repo) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new Error("Repository must use owner/repo format");
  }

  return repo;
}

function createGitHubRequest(repo) {
  validateRepository(repo);

  const request = {
    url: `https://api.github.com/repos/${repo}`,
    method: "GET",
    header: {
      "User-Agent": "github-repo-proof"
    },
    body: ""
  };

  const reveal = [
    {
      keyName: "full_name",
      parseType: "json",
      parsePath: "$.full_name"
    },
    {
      keyName: "stars",
      parseType: "json",
      parsePath: "$.stargazers_count"
    }
  ];

  return { request, reveal };
}

module.exports = {
  validateRepository,
  createGitHubRequest
};
