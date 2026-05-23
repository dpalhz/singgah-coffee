import { PageHeroSkeleton } from "@/components/site/LoadingSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page grid max-w-4xl gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card overflow-hidden">
            <div className="grid grid-cols-[1fr_auto] items-center gap-4 p-5 sm:p-6">
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
            <div className="border-line border-t px-5 py-5 sm:px-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-2/3" />
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
