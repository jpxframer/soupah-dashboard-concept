import { AddStatement } from "@/components/screens/add-statement";
import { UnlessEmpty } from "@/components/screens/empty";

// ?for=art or ?for=boat opens the page for a holding on the review list.
// Read on the server, so the note is there from the first paint.
export default async function AddRoute({ searchParams }: { searchParams: Promise<{ for?: string | string[] }> }) {
  const { for: forId } = await searchParams;
  return (
    <UnlessEmpty page="add">
      <AddStatement forId={typeof forId === "string" ? forId : undefined} />
    </UnlessEmpty>
  );
}
