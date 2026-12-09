export default function ScreenLoader() {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/75 backdrop-blur-md"
      role="status"
      aria-label="Loading screen"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="size-10 animate-spin rounded-full border-2 border-border border-t-foreground" />
        <span className="font-mono text-caption text-muted-foreground">Loading…</span>
      </div>
    </div>
  )
}
