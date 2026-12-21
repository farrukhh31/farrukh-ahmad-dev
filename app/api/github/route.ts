export const dynamic = "force-dynamic";
export async function GET() {
  const root = "https://api.github.com/users/farrukhh31";
  async function query(path: string) {
    const r = await fetch(root + path, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "Redshift-Portfolio",
      },
      signal: AbortSignal.timeout(6500),
      cache: "no-store",
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  try {
    const [u, repos] = await Promise.all([
      query(""),
      query("/repos?sort=pushed&per_page=5&type=owner"),
    ]);
    return Response.json(
      {
        repos: u.public_repos,
        followers: u.followers,
        at: Date.now(),
        recent: repos.map(
          (r: {
            name: string;
            language: string | null;
            stargazers_count: number;
          }) => ({
            name: r.name,
            language: r.language,
            stars: r.stargazers_count,
          }),
        ),
      },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } },
    );
  } catch {
    return Response.json({ error: "GitHub unavailable" }, { status: 503 });
  }
}
