import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, credenciaisAdminValidas, criarSessaoAdmin } from "@/lib/adminAuth";

export async function POST(request: Request) {
  const { login, senha } = (await request.json()) as {
    login?: string;
    senha?: string;
  };

  if (!credenciaisAdminValidas(String(login ?? "").trim(), String(senha ?? "").trim())) {
    return Response.json({ error: "Login ou senha inválidos." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, criarSessaoAdmin(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return Response.json({ ok: true });
}
