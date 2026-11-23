import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Activity, Database, FolderGit2, ShieldCheck } from "lucide-react"
import { Suspense } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { hygieneOverviewQueryOptions } from "@/lib/hygieneQueries"

export const Route = createFileRoute("/_layout/hygiene")({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(hygieneOverviewQueryOptions()),
  component: HygienePage,
  head: () => ({
    meta: [{ title: "Estate Hygiene - Universal Systems" }],
  }),
})

function statusVariant(
  status: "healthy" | "degraded" | "standby",
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "healthy") return "default"
  if (status === "degraded") return "destructive"
  return "secondary"
}

function HygieneContent() {
  const { data } = useSuspenseQuery(hygieneOverviewQueryOptions())
  const walMiB = Math.round(data.sqlitePlaneBudgets.walBytesMax / (1024 * 1024))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Estate Hygiene Control Plane
          </h1>
          <p className="text-muted-foreground text-sm">
            Canonical 106-event lifecycle stream, 100-repo research auditor, and
            SQLite/transient drain budgets.
          </p>
        </div>
        <Badge variant="outline">
          {data.source === "live-api"
            ? "Live API Telemetry"
            : "Registry Offline Baseline"}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-muted-foreground" />
              Canonical Lifecycle Events
            </CardTitle>
            <CardDescription>
              Schema Registry ID #{data.schemaId}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {data.canonicalEventTypes}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderGit2 className="h-4 w-4 text-muted-foreground" />
              Tracked Upstream Repos
            </CardTitle>
            <CardDescription>10 governance & runtime cohorts</CardDescription>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {data.trackedResearchRepos}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-muted-foreground" />
              SQLite Plane Budgets
            </CardTitle>
            <CardDescription>
              Max WAL {walMiB} MiB · Freelist{" "}
              {data.sqlitePlaneBudgets.freelistPctMax}% ·{" "}
              {data.sqlitePlaneBudgets.staleDays}d TTL
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Non-destructive observer &amp; WAL plane active
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hygiene Domain Matrix</CardTitle>
          <CardDescription>
            Declared owner verbs per estate hygiene subsystem.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Domain</th>
                  <th className="py-2 pr-4 font-medium">Event Types</th>
                  <th className="py-2 pr-4 font-medium">Owner Verb</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.domains.map((row) => (
                  <tr key={row.domain} className="border-b last:border-0">
                    <td className="py-2.5 pr-4 font-mono text-xs">
                      {row.domain}
                    </td>
                    <td className="py-2.5 pr-4">{row.eventCount}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs">
                      {row.ownerVerb}
                    </td>
                    <td className="py-2.5">
                      <Badge variant={statusVariant(row.status)}>
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function HygienePage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <HygieneContent />
    </Suspense>
  )
}
