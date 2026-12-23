import { WhatChanged } from "@/components/screens/what-changed";
import { UnlessEmpty } from "@/components/screens/empty";

export default function Route() {
  return (
    <UnlessEmpty page="changes">
      <WhatChanged />
    </UnlessEmpty>
  );
}
