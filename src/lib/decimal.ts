import type { Decimal } from "@prisma/client/runtime/client";

type DecimalInput = Decimal | number | string | null | undefined;

export function toNum(value: DecimalInput): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  return value.toNumber();
}
