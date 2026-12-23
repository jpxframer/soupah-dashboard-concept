import { OverviewPlaceholder } from "@/components/screens/placeholders";
import { Overview } from "@/components/screens/overview";

export default async function OverviewRoute({ searchParams }: PageProps<"/">) {
  const { view } = await searchParams;
  // The empty and loading views are built in step 9.
  if (view === "empty" || view === "loading") return <OverviewPlaceholder view={view} />;
  return <Overview />;
}
