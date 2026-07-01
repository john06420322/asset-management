import { NavLinks } from "@/components/nav/NavLinks";
import { logout } from "@/app/login/actions";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-56 shrink-0 border-r border-border bg-surface p-4 md:flex md:flex-col md:justify-between">
        <div>
          <div className="mb-6 px-1">
            <p className="text-sm font-semibold leading-tight text-foreground">
              台股自組 ETF
            </p>
            <p className="text-xs text-muted">動態配置追蹤系統</p>
          </div>
          <NavLinks />
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="w-full rounded-md px-3 py-2 text-left text-sm text-muted hover:bg-accent-soft hover:text-foreground"
          >
            登出
          </button>
        </form>
      </aside>

      <div className="flex min-h-screen w-full flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:hidden">
          <p className="text-sm font-semibold">台股自組 ETF 動態配置追蹤系統</p>
          <form action={logout}>
            <button type="submit" className="text-xs text-muted underline">
              登出
            </button>
          </form>
        </header>
        <div className="border-b border-border bg-surface px-4 py-2 md:hidden">
          <NavLinks />
        </div>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
