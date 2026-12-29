export default function HubLoading() {
  return (
    <div aria-hidden className="mx-auto flex max-w-5xl animate-pulse flex-col gap-6">
      <div className="h-9 w-56 rounded-lg bg-muted" />
      <div className="h-32 rounded-xl bg-muted" />
      <div className="h-64 rounded-xl bg-muted" />
    </div>
  );
}
