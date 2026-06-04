import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, sessaoAdminValida } from "@/lib/adminAuth";

export async function GET() {
  const cookieStore = await cookies();
  const autenticado = sessaoAdminValida(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

  return Response.json({ autenticado });
}
