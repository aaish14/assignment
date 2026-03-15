interface Repository {
  id: number;
  name: string;
  description: string | null;
  url: string;
  private: boolean;
  collaborators: Collaborator[];
}

interface Collaborator {
  login: string;
  name: string | null;
  avatar_url: string;
  permission: 'pull' | 'push' | 'admin' | 'maintain' | 'triage';
}

interface AccessReport {
  organization: string;
  repositories: Repository[];
  userAccessMap: Record<string, UserAccess>;
  summary: {
    totalRepos: number;
    totalUsers: number;
    usersByPermission: Record<string, number>;
  };
}

interface UserAccess {
  login: string;
  name: string | null;
  avatar_url: string;
  repositories: Array<{
    name: string;
    permission: string;
  }>;
}

export async function generateAccessReport(org: string, token: string): Promise<AccessReport> {
  const headers = {
    Authorization: `token ${token}`,
    Accept: 'application/vnd.github.v3+json',
    'Content-Type': 'application/json; charset=utf-8',
  };

  const fetchAllPages = async (url: string) => {
    let results: any[] = [];
    let nextUrl: string | null = url;

    while (nextUrl) {
      const response = await fetch(nextUrl, { headers });
      if (!response.ok) {
        throw new Error(`GitHub API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      results = results.concat(data);

      const linkHeader = response.headers.get('Link');
      if (linkHeader) {
        const nextLink = linkHeader.split(',').find(s => s.includes('rel="next"'));
        if (nextLink) {
          nextUrl = nextLink.match(/<(.+)>/)?.[1] || null;
        } else {
          nextUrl = null;
        }
      } else {
        nextUrl = null;
      }
    }

    return results;
  };


  try {
    // Fetch all repositories for the organization
    const repos: any[] = await fetchAllPages(
      `https://api.github.com/orgs/${org}/repos?per_page=100&sort=updated`
    );

    // Fetch collaborators for each repository in parallel
    const reposWithCollaborators = await Promise.all(
      repos.map(async (repo) => {
        try {
          let collaborators: any[] = [];
          try {
            // Try the collaborators endpoint first (requires push access)
            collaborators = await fetchAllPages(
              `https://api.github.com/repos/${org}/${repo.name}/collaborators?per_page=100&affiliation=all`
            );
          } catch (error) {
            // Fallback: Try to fetch contributors from the repository
            console.warn(`Could not fetch collaborators for ${repo.name}, falling back to contributors.`);
            const contributors = await fetchAllPages(
              `https://api.github.com/repos/${org}/${repo.name}/contributors?per_page=100&anon=true`
            );
            collaborators = contributors.map((c: any) => ({
              login: c.login || 'Anonymous',
              name: c.login || 'Anonymous',
              avatar_url: c.avatar_url,
              role_name: 'pull',
              permission: 'pull',
            }));
          }

          return {
            id: repo.id,
            name: repo.name,
            description: repo.description,
            url: repo.html_url,
            private: repo.private,
            collaborators: collaborators.map((c: any) => ({
              login: c.login,
              name: c.name || null,
              avatar_url: c.avatar_url,
              permission: c.role_name || c.permission || 'pull',
            })),
          };
        } catch (error) {
          console.warn(`Error processing repo ${repo.name}:`, error);
          return {
            id: repo.id,
            name: repo.name,
            description: repo.description,
            url: repo.html_url,
            private: repo.private,
            collaborators: [],
          };
        }
      })
    );

    // Build user access map
    const userAccessMap: Record<string, UserAccess> = {};

    reposWithCollaborators.forEach((repo) => {
      repo.collaborators.forEach((collab: Collaborator) => {
        if (!userAccessMap[collab.login]) {
          userAccessMap[collab.login] = {
            login: collab.login,
            name: collab.name,
            avatar_url: collab.avatar_url,
            repositories: [],
          };
        }

        userAccessMap[collab.login].repositories.push({
          name: repo.name,
          permission: collab.permission,
        });
      });
    });

    // Calculate permission summary
    const usersByPermission: Record<string, number> = {
      admin: 0,
      maintain: 0,
      push: 0,
      triage: 0,
      pull: 0,
    };

    Object.values(userAccessMap).forEach((user) => {
      user.repositories.forEach((repo) => {
        usersByPermission[repo.permission]++;
      });
    });

    return {
      organization: org,
      repositories: reposWithCollaborators,
      userAccessMap,
      summary: {
        totalRepos: reposWithCollaborators.length,
        totalUsers: Object.keys(userAccessMap).length,
        usersByPermission,
      },
    };
  } catch (error) {
    throw new Error(`Failed to generate access report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export type { Repository, Collaborator, AccessReport, UserAccess };
