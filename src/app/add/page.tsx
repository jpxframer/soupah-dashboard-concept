import { Page, Placeholder } from "@/components/shell/page";

export default function AddRoute() {
  return (
    <Page title="Add a statement" back={{ href: "/", label: "Overview" }}>
      <Placeholder title="Add a statement">This screen is built in step 6.</Placeholder>
    </Page>
  );
}
