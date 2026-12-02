import "server-only";
import { revalidatePath } from "next/cache";

export function revalidateLedger(): void {
  revalidatePath("/expenses");
  revalidatePath("/overview");
  revalidatePath("/income");
}
