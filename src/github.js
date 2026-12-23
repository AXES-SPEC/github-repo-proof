function validateRepository(repo) {
  if (typeof repo !== "string") {
    throw new Error("Repository must be a string in owner/repo format");
  }

  const parts = repo.split("/");
  if (parts.length !== 2) {
    throw new Error("Repository must use owner/repo format");
  }

  const [owner, name] = parts;
  const validOwner = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner);
  const validName =
    name.length >= 1 &&
    name.length <= 100 &&
    /^[A-Za-z0-9._-]+$/.test(name) &&
    name !== "." &&
    name !== "..";

  if (!validOwner || !validName) {
    throw new Error("Repository must be a valid GitHub owner/repository name");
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
