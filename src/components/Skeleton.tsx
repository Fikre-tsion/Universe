export default function Skeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="grid animate-pulse gap-4 sm:grid-cols-2"
    >
      <span className="sr-only">Loading...</span>
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className="space-y-3 rounded-2xl border border-sand bg-white p-4"
        >
          <div className="h-28 rounded-xl bg-sand-soft" />
          <div className="h-4 w-2/3 rounded-full bg-sand" />
          <div className="h-3 w-1/2 rounded-full bg-sand-soft" />
        </div>
      ))}
    </div>
  );
}
