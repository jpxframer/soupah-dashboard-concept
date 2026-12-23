import { Page, Placeholder } from "@/components/shell/page";

export default function CheckRoute() {
  return (
    <Page title="Check the figures" back={{ href: "/add", label: "Add a statement" }}>
      <Placeholder title="Check the figures">This screen is built in step 6.</Placeholder>
    </Page>
  );
}
