const Box = ({ className = "" }) => <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
const many = (n: number, render: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => render(i));

export function GridSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-7xl px-4">
      <Box className="mb-6 h-10 w-48" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {many(8, (i) => (
          <div key={i}>
            <Box className="aspect-[3/4]" />
            <Box className="mt-3 h-4 w-3/4" />
            <Box className="mt-2 h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto grid max-w-5xl gap-10 px-4 md:grid-cols-2">
      <Box className="aspect-[3/4]" />
      <div className="flex flex-col gap-4">
        <Box className="h-10 w-3/4" />
        <Box className="h-6 w-1/4" />
        <Box className="h-24" />
        <Box className="h-12" />
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto flex max-w-3xl flex-col gap-4 px-4">
      <Box className="h-10 w-40" />
      {many(4, (i) => <Box key={i} className="h-28" />)}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto flex max-w-lg flex-col gap-3 px-4">
      <Box className="h-10 w-40" />
      {many(5, (i) => <Box key={i} className="h-12" />)}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Box className="-mt-6 h-[36rem] rounded-none" />
      <div className="pt-12"><GridSkeleton /></div>
    </div>
  );
}
