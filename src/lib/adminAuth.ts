import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_SESSION_COOKIE = "zeladoria_admin_session";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 8;

function getSessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "zeladoria-dev-secret"
  );
}

function assinar(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

function assinaturaValida(payload: string, assinatura: string) {
  const esperada = Buffer.from(assinar(payload));
  const recebida = Buffer.from(assinatura);

  return esperada.length === recebida.length && timingSafeEqual(esperada, recebida);
}

export function credenciaisAdminValidas(login: string, senha: string) {
  const adminUser = process.env.ADMIN_USER || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "abc12345";

  return login === adminUser && senha === adminPassword;
}

export function criarSessaoAdmin() {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Date.now() + SESSION_DURATION_MS,
    }),
  ).toString("base64url");

  return `${payload}.${assinar(payload)}`;
}

export function sessaoAdminValida(valor?: string) {
  if (!valor) return false;

  const [payload, assinatura] = valor.split(".");
  if (!payload || !assinatura || !assinaturaValida(payload, assinatura)) {
    return false;
  }

  try {
    const dados = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };

    return dados.role === "admin" && typeof dados.exp === "number" && dados.exp > Date.now();
  } catch {
    return false;
  }
}
