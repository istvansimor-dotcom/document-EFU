export async function fetchGithubJson(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`GitHub fetch failed with status ${response.status}.`);
  }

  return response.json();
}