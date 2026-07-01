import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-lg border border-border bg-surface p-8 shadow-sm">
        <h1 className="text-lg font-semibold text-foreground">
          台股自組 ETF 動態配置追蹤系統
        </h1>
        <p className="mt-1 text-sm text-muted">請輸入密碼以繼續</p>
        <div className="mt-6">
          <LoginForm from={from ?? "/"} />
        </div>
      </div>
    </main>
  );
}
