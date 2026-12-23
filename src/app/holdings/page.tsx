import { Holdings } from "@/components/screens/holdings";
import { UnlessEmpty } from "@/components/screens/empty";

export default function Route() {
  return (
    <UnlessEmpty page="holdings">
      <Holdings />
    </UnlessEmpty>
  );
}
