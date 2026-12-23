import { Page, Placeholder } from "@/components/shell/page";

export default function ChangesRoute() {
  return (
    <Page title="What changed" back={{ href: "/", label: "Overview" }}>
      <Placeholder title="What changed">This screen is built in step 5.</Placeholder>
    </Page>
  );
}
