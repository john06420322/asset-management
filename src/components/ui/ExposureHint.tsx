import { SuggestionHint } from "@/components/ui/SuggestionHint";
import { formatCurrency } from "@/lib/format";

export function ExposureHint({
  liveExposure,
  plannedAmount,
}: {
  liveExposure: number;
  plannedAmount: number | null;
}) {
  if (plannedAmount === null || plannedAmount <= 0) {
    return (
      <SuggestionHint lines={[`目前設定曝險金額:${formatCurrency(liveExposure)}`]} />
    );
  }

  const ratio = liveExposure / plannedAmount;
  const diffPct = Math.round((ratio - 1) * 1000) / 10;
  const tone = ratio > 1.5 ? "danger" : ratio > 1.1 ? "warning" : "info";
  const diffLine =
    Math.abs(diffPct) < 1
      ? "與建議配置金額相符"
      : diffPct > 0
        ? `超出建議配置金額 ${diffPct}%,請留意槓桿是否過大`
        : `低於建議配置金額 ${Math.abs(diffPct)}%`;

  return (
    <SuggestionHint tone={tone} lines={[`目前設定曝險金額:${formatCurrency(liveExposure)}`, diffLine]} />
  );
}
