import { OverviewRoute } from "@/components/screens/overview-route";

export default async function OverviewPage({ searchParams }: PageProps<"/">) {
  const { view } = await searchParams;
  return <OverviewRoute view={typeof view === "string" ? view : undefined} />;
}
