import { PublicListSkeleton } from "@/components/site/LoadingSkeletons";

export default function Loading() {
  return <PublicListSkeleton cards={3} variant="three" withImage={false} />;
}
