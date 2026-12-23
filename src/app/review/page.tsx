import { ReviewList } from "@/components/screens/review-list";
import { UnlessEmpty } from "@/components/screens/empty";

export default function Route() {
  return (
    <UnlessEmpty page="review">
      <ReviewList />
    </UnlessEmpty>
  );
}
