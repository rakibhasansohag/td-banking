"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { updateDemoName } from "@/lib/demo";
import { getLoggedInUser } from "./auth.actions";

export async function saveDisplayName(value: string) {
  const parsed = z.string().trim().min(1).max(100).safeParse(value);
  if (!parsed.success) return { error: "Enter a name between 1 and 100 characters." };

  const user = await getLoggedInUser();
  if (!user) return { error: "Your session ended. Sign in again to save changes." };
  if (user.preview) {
    await updateDemoName(parsed.data);
  } else {
    await getAuth().api.updateUser({ body: { name: parsed.data }, headers: await headers() });
  }
  revalidatePath("/", "layout");
  return { name: parsed.data };
}
