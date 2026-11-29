import { clearSession } from "@/lib/auth";
import { json } from "@/lib/http";
import { checkSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  await clearSession();
  return json({ loggedOut: true });
}
