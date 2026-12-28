export default function Page() {
  return (
    <main className="relative z-10 flex min-h-svh items-center justify-center p-6">
      <div className="flex max-w-md min-w-0 flex-col items-center gap-4 text-center text-sm leading-loose">
        <h1 className="font-medium text-2xl">侧向射线</h1>
        <p className="text-muted-foreground">
          整个网页的背景已由 WebGL 侧向射线动画驱动。
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          (Press <kbd>d</kbd> to toggle dark mode)
        </p>
      </div>
    </main>
  )
}
