const TONE_STYLE = {
  info: "border-accent/30 bg-accent-soft text-accent",
  warning: "border-severity-medium/30 bg-severity-medium-bg text-severity-medium",
  danger: "border-severity-high/30 bg-severity-high-bg text-severity-high",
} as const;

export function SuggestionHint({
  lines,
  tone = "info",
}: {
  lines: string[];
  tone?: keyof typeof TONE_STYLE;
}) {
  if (lines.length === 0) return null;
  return (
    <div className={`mt-1 rounded-md border px-2.5 py-1.5 text-xs leading-relaxed ${TONE_STYLE[tone]}`}>
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  );
}
