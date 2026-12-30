export default function HubLoading() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4">
      <div className="flex gap-2"><div className="h-9 w-72 rounded-lg bg-muted" /><div className="h-9 w-40 rounded-lg bg-muted" /></div>
      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">{Array.from({ length: 7 }, (_, i) => <div key={i} className="flex gap-6 border-b px-4 py-4 last:border-0"><div className="h-4 w-1/4 rounded bg-muted" /><div className="h-4 w-1/6 rounded bg-muted" /><div className="h-4 flex-1 rounded bg-muted" /></div>)}</div>
    </div>
  );
}
