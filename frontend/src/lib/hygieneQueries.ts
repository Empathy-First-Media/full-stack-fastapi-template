import { queryOptions } from "@tanstack/react-query"
import { client } from "@/client/client.gen"

interface HygieneDomainSummary {
  domain: string
  eventCount: number
  ownerVerb: string
  status: "healthy" | "degraded" | "standby"
  lastCheckedAt: string
}

export interface HygieneOverviewResponse {
  source: "live-api" | "offline-baseline"
  schemaId: number
  canonicalEventTypes: number
  trackedResearchRepos: number
  sqlitePlaneBudgets: {
    walBytesMax: number
    freelistPctMax: number
    staleDays: number
  }
  domains: HygieneDomainSummary[]
}

const OFFLINE_BASELINE_OVERVIEW: HygieneOverviewResponse = {
  source: "offline-baseline",
  schemaId: 765,
  canonicalEventTypes: 106,
  trackedResearchRepos: 100,
  sqlitePlaneBudgets: {
    walBytesMax: 67_108_864,
    freelistPctMax: 25,
    staleDays: 30,
  },
  domains: [
    {
      domain: "fs",
      eventCount: 14,
      ownerVerb: "reap-transient",
      status: "standby",
      lastCheckedAt: "2026-11-19T00:00:00Z",
    },
    {
      domain: "sqlite",
      eventCount: 12,
      ownerVerb: "db-hygiene",
      status: "standby",
      lastCheckedAt: "2026-11-19T00:00:00Z",
    },
    {
      domain: "socket",
      eventCount: 10,
      ownerVerb: "reap-dead-unix-sockets",
      status: "standby",
      lastCheckedAt: "2026-11-19T00:00:00Z",
    },
    {
      domain: "git",
      eventCount: 12,
      ownerVerb: "git-convergence-preflight",
      status: "standby",
      lastCheckedAt: "2026-11-19T00:00:00Z",
    },
    {
      domain: "research",
      eventCount: 8,
      ownerVerb: "audit-research-repos",
      status: "standby",
      lastCheckedAt: "2026-11-19T00:00:00Z",
    },
  ],
}

async function fetchHygieneOverview(
  signal?: AbortSignal,
): Promise<HygieneOverviewResponse> {
  const baseUrl = client.getConfig().baseUrl ?? ""
  const endpoint = `${baseUrl.replace(/\/$/, "")}/api/v1/hygiene/overview`
  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    })
    if (!response.ok) {
      return OFFLINE_BASELINE_OVERVIEW
    }
    const payload = (await response.json()) as Partial<HygieneOverviewResponse>
    if (
      typeof payload.canonicalEventTypes !== "number" ||
      !Array.isArray(payload.domains)
    ) {
      return OFFLINE_BASELINE_OVERVIEW
    }
    return {
      source: "live-api",
      schemaId:
        typeof payload.schemaId === "number"
          ? payload.schemaId
          : OFFLINE_BASELINE_OVERVIEW.schemaId,
      canonicalEventTypes: payload.canonicalEventTypes,
      trackedResearchRepos:
        typeof payload.trackedResearchRepos === "number"
          ? payload.trackedResearchRepos
          : OFFLINE_BASELINE_OVERVIEW.trackedResearchRepos,
      sqlitePlaneBudgets:
        payload.sqlitePlaneBudgets ??
        OFFLINE_BASELINE_OVERVIEW.sqlitePlaneBudgets,
      domains: payload.domains,
    }
  } catch {
    return OFFLINE_BASELINE_OVERVIEW
  }
}

export function hygieneOverviewQueryOptions() {
  return queryOptions({
    queryKey: ["estate", "hygiene", "overview"] as const,
    queryFn: ({ signal }) => fetchHygieneOverview(signal),
    staleTime: 30_000,
  })
}
