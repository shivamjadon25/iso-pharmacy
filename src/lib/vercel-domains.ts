/**
 * Optional Vercel REST API integration to automatically attach/remove
 * pharmacy subdomains and custom domains on your Vercel project.
 *
 * Required env vars (optional - safely no-ops if unset):
 * - VERCEL_TOKEN
 * - VERCEL_PROJECT_ID
 * - VERCEL_TEAM_ID (only if your project lives inside a Vercel Team)
 */
export async function addDomainToVercel(hostname: string): Promise<{
  ok: boolean;
  skipped?: boolean;
  error?: string;
}> {
  const token = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token || !projectId) {
    return { ok: true, skipped: true };
  }

  const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
  try {
    const res = await fetch(
      `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains${query}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: hostname.toLowerCase().trim() }),
      }
    );

    if (res.ok || res.status === 409) {
      // 409 = already attached to this project
      return { ok: true };
    }

    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    console.error("[VERCEL_DOMAIN_ADD_ERROR]", hostname, body?.error?.message || res.status);
    return { ok: false, error: body?.error?.message || `HTTP ${res.status}` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    console.error("[VERCEL_DOMAIN_ADD_ERROR]", hostname, msg);
    return { ok: false, error: msg };
  }
}

export async function removeDomainFromVercel(hostname: string): Promise<void> {
  const token = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token || !projectId) return;

  const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
  await fetch(
    `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(hostname.toLowerCase().trim())}${query}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }
  ).catch((err) => {
    console.error("[VERCEL_DOMAIN_DELETE_ERROR]", hostname, err instanceof Error ? err.message : "Failed");
  });
}
