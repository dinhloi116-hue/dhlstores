import { Skeleton } from "@/components/ui/skeleton";

function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải trang chủ" className="min-h-screen bg-[#f5f5f5]">
      <section className="bg-gradient-to-r from-[#0875e1] via-[#0b1f5e] to-[#17b8f5] px-4 pb-6 pt-3 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1600px]">
          <Skeleton className="h-3 w-52 bg-white/25" />
          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_270px] lg:items-center">
            <div className="space-y-3">
              <Skeleton className="h-3 w-40 bg-white/25" />
              <Skeleton className="h-10 w-full max-w-2xl bg-white/25 sm:h-12" />
              <Skeleton className="h-4 w-full max-w-xl bg-white/20" />
              <Skeleton className="h-4 w-4/5 max-w-lg bg-white/20" />
            </div>
            <Skeleton className="h-20 w-full bg-white/15" />
          </div>
          <Skeleton className="mt-5 h-12 w-full max-w-4xl bg-white/30" />
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-[58px] bg-white/15" />)}
          </div>
        </div>
      </section>
      <main className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Skeleton className="h-16 w-full bg-white" />
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="space-y-2"><Skeleton className="h-7 w-64" /><Skeleton className="h-3 w-80 max-w-full" /></div>
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 8 }, (_, index) => <HomeProductCardSkeleton key={index} />)}
          </div>
        </section>
        <Skeleton className="h-56 w-full bg-white" />
      </main>
    </div>
  );
}

function HomeProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-sm bg-white shadow-sm">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-3 p-3">
        <Skeleton className="h-8 w-full" />
        <div className="flex items-center justify-between gap-2"><Skeleton className="h-5 w-24" /><Skeleton className="h-3 w-12" /></div>
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải sản phẩm" className="min-h-screen bg-[#f5f5f5]">
      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <Skeleton className="mb-4 h-4 w-48" />
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,.95fr)]">
          <div className="min-w-0 space-y-3">
            <Skeleton className="aspect-square w-full max-w-2xl bg-white" />
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
              {Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="aspect-square bg-white" />)}
            </div>
          </div>
          <div className="min-w-0 space-y-4 bg-white p-4 sm:p-6">
            <Skeleton className="h-8 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-40" />
            <div className="space-y-2 border-y border-slate-100 py-4"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-3/5" /></div>
            <Skeleton className="h-28 w-full" />
            <div className="grid grid-cols-2 gap-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
          </div>
        </section>
        <div className="mt-6 space-y-3 bg-white p-4 sm:p-6"><Skeleton className="h-6 w-52" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-3/4" /></div>
      </main>
    </div>
  );
}

export { HomeSkeleton, ProductDetailSkeleton };
