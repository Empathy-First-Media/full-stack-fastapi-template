import { queryOptions } from "@tanstack/react-query"
import { client } from "@/client/client.gen"

interface HygieneDomainSummary {
  domain: string
  eventCount: number
  ownerVerb: string
  status: "healthy" | "degraded" | "standby"
  lastCheckedAt: string
}

interface HygieneOverviewResponse {
  source: "live-api"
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

const HYGIENE_REQUEST_TIMEOUT_MS = 10_000

async function fetchHygieneOverview(signal?: AbortSignal) {
  const deadline = AbortSignal.timeout(HYGIENE_REQUEST_TIMEOUT_MS)
  const effectiveSignal = signal
    ? AbortSignal.any([signal, deadline])
    : deadline
  const { data: payload } = await client.get<
    {
      200: {
        schemaId?: unknown
        canonicalEventTypes?: unknown
        trackedResearchRepos?: unknown
        sqlitePlaneBudgets?: HygieneOverviewResponse["sqlitePlaneBudgets"]
        domains?: unknown
      }
    },
    unknown,
    true
  >({
    url: "/api/v1/hygiene/overview",
    headers: { Accept: "application/json" },
    signal: effectiveSignal,
    throwOnError: true,
  })
  if (
    typeof payload.schemaId !== "number" ||
    typeof payload.canonicalEventTypes !== "number" ||
    typeof payload.trackedResearchRepos !== "number" ||
    payload.sqlitePlaneBudgets === undefined ||
    !Array.isArray(payload.domains)
  ) {
    throw new Error("Hygiene overview response malformed")
  }
  return {
    source: "live-api",
    schemaId: payload.schemaId,
    canonicalEventTypes: payload.canonicalEventTypes,
    trackedResearchRepos: payload.trackedResearchRepos,
    sqlitePlaneBudgets: payload.sqlitePlaneBudgets,
    domains: payload.domains as HygieneDomainSummary[],
  }
}

export function hygieneOverviewQueryOptions() {
  return queryOptions({
    queryKey: ["estate", "hygiene", "overview"] as const,
    queryFn: ({ signal }) => fetchHygieneOverview(signal),
    staleTime: 30_000,
  })
}
