import { PublicListSkeleton } from "@/components/site/LoadingSkeletons";

export default function Loading() {
  return <PublicListSkeleton cards={6} variant="three" />;
}
