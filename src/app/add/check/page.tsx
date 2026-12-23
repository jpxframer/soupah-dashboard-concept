import { CheckFigures } from "@/components/screens/check-figures";
import { UnlessEmpty } from "@/components/screens/empty";

export default function Route() {
  return (
    <UnlessEmpty page="check">
      <CheckFigures />
    </UnlessEmpty>
  );
}
