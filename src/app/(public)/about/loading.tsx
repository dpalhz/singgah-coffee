import { PageHeroSkeleton } from "@/components/site/LoadingSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page">
        <Skeleton className="public-media-tall" />
      </section>
    </>
  );
}
