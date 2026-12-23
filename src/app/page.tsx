import { OverviewPlaceholder } from "@/components/screens/placeholders";

export default async function OverviewRoute({ searchParams }: PageProps<"/">) {
  const { view } = await searchParams;
  return <OverviewPlaceholder view={typeof view === "string" ? view : undefined} />;
}
