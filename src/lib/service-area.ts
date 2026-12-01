import { z } from "zod";
export const postalCodeSchema = z
  .string()
  .trim()
  .regex(
    /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i,
    "Enter a Canadian postal code, such as T5J 1N9.",
  );
export function checkServiceArea(value: string): "invalid" | "covered" | "outside" {
  if (!postalCodeSchema.safeParse(value).success) return "invalid";
  return /^(T[56]|T8[A-HN])/i.test(value.trim()) ? "covered" : "outside";
}
