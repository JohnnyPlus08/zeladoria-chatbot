"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

async function lerTipoSessao() {
  if (typeof window === "undefined") return null;

  const response = await fetch("/api/auth/session");
  const data = (await response.json()) as { autenticado?: boolean };
  const moradorLogado = window.localStorage.getItem("zelacity.morador.auth") === "true";

  return data.autenticado ? "admin" : moradorLogado ? "morador" : null;
}

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [tipoSessao, setTipoSessao] = useState<"admin" | "morador" | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void lerTipoSessao().then(setTipoSessao);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  async function sair() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.localStorage.removeItem("zelacity.morador.auth");
    window.localStorage.removeItem("zelacity.morador.identificador");
    window.localStorage.removeItem("zelacity.morador.nome");
    window.localStorage.removeItem("zelacity.morador.telefone");
    setTipoSessao(null);
    setLogin("");
    setSenha("");
    setErro("");
  }

  async function entrar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const loginNormalizado = login.trim();
    const senhaNormalizada = senha.trim();
    setErro("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: loginNormalizado, senha: senhaNormalizada }),
    });

    if (response.ok) {
      window.localStorage.removeItem("zelacity.morador.auth");
      window.localStorage.removeItem("zelacity.morador.identificador");
      window.localStorage.removeItem("zelacity.morador.nome");
      window.localStorage.removeItem("zelacity.morador.telefone");
      setTipoSessao("admin");
      router.push("/admin");
      return;
    }

    if (loginNormalizado.toLowerCase() === "admin") {
      setErro("Login ou senha inválidos.");
      return;
    }

    if (!loginNormalizado || senhaNormalizada.replace(/\D/g, "").length < 10) {
      setErro("Para morador, informe o nome no login e o número de celular com DDD na senha.");
      return;
    }

    window.localStorage.setItem("zelacity.morador.auth", "true");
    window.localStorage.setItem("zelacity.morador.nome", loginNormalizado);
    window.localStorage.setItem("zelacity.morador.telefone", senhaNormalizada);
    window.localStorage.setItem("zelacity.morador.identificador", `${loginNormalizado} ${senhaNormalizada}`);
    setTipoSessao("morador");
    router.push("/morador");
  }

  return (
    <main className="min-h-screen bg-sky-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
        >
          Voltar
        </Link>

        <section className="rounded-lg border border-white/10 bg-white p-6 text-slate-950 shadow-2xl">
          <div className="mb-6">
            <p className="text-sm font-medium text-sky-700">Prefeitura de Diadema</p>
            <h1 className="mt-1 text-2xl font-bold">Acesso ao sistema</h1>
          </div>

          {tipoSessao && (
            <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <p className="font-semibold">Voce ja esta logado.</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={tipoSessao === "admin" ? "/admin" : "/morador"}
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-center font-semibold text-white hover:bg-emerald-800"
                >
                  Ir para o painel
                </Link>
                <button
                  type="button"
                  onClick={sair}
                  className="rounded-lg border border-emerald-200 bg-white px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Sair
                </button>
              </div>
            </div>
          )}

          <form onSubmit={entrar} className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Login</span>
              <input
                value={login}
                onChange={(event) => setLogin(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                autoComplete="username"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">Senha</span>
              <input
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                autoComplete="current-password"
              />
            </label>

            {erro && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
            >
              Entrar
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
