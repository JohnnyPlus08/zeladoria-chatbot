import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";

const funcionalidades = [
  "Landing page com acesso ao chatbot",
  "Chatbot com coleta de nome, telefone, descrição, localização e imagem",
  "Histórico da conversa e revisão antes do envio",
  "Protocolo automático para cada chamado",
  "Classificação automática por IA ou palavras-chave",
  "Persistência no Supabase Database e Storage",
  "Painel administrativo com sessão HTTP-only",
  "Dashboard com estatísticas por status, categoria e últimos 7 dias",
  "Painel do morador para acompanhar chamados",
  "Notificação real por WhatsApp com Twilio Sandbox",
];

const rotas = [
  ["/", "Landing page"],
  ["/chatbot", "Registro de chamados"],
  ["/login", "Acesso admin ou morador"],
  ["/admin", "Painel administrativo"],
  ["/morador", "Painel do morador"],
  ["/documentacao", "Documentação do projeto"],
];

const checklist = [
  ["Chatbot registra chamados", true],
  ["Usuários e chamados salvos no Supabase", true],
  ["Imagens salvas no Storage", true],
  ["Admin visualiza e altera status", true],
  ["WhatsApp envia notificação ao alterar status", true],
  ["Build e lint sem erros", true],
  ["Deploy online", false],
  ["GitHub público", false],
];

export default function DocumentationPage() {
  return (
    <main className="min-h-screen bg-sky-50 text-slate-950">
      <header className="border-b border-sky-100 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="font-semibold text-sky-800">
            Zela Diadema
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="rounded-lg border border-sky-100 px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50">
              Voltar
            </Link>
            <Link href="/chatbot" className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800">
              Abrir chatbot
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-sm font-semibold text-sky-700">Documentação do projeto</p>
        <h1 className="mt-2 text-3xl font-bold">Chatbot de Zeladoria Urbana</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600">
          Plataforma web para registrar problemas urbanos por chatbot, armazenar chamados no Supabase,
          acompanhar solicitações no painel administrativo e notificar o cidadão quando o status muda.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Funcionalidades implementadas</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {funcionalidades.map((item) => (
                <div key={item} className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Stack</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Next.js", "React", "Tailwind CSS", "Supabase", "Groq", "Twilio"].map((item) => (
                <span key={item} className="rounded-full bg-sky-50 px-3 py-1 text-sm font-medium text-sky-800">
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Fluxo do cidadão</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              O usuário informa nome, telefone, descrição do problema, localização e imagem opcional. Ao confirmar,
              recebe um protocolo e pode acompanhar o chamado pelo painel do morador.
            </p>
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Fluxo administrativo</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              O administrador acessa uma sessão protegida, visualiza todos os chamados, filtra dados, abre detalhes,
              consulta imagens/localização e altera o status do atendimento.
            </p>
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Notificação</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Quando o status muda, a API envia uma mensagem pelo Twilio WhatsApp Sandbox para o telefone informado
              no chamado, desde que o número tenha entrado no sandbox.
            </p>
          </section>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Rotas principais</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {rotas.map(([rota, descricao]) => (
                <div key={rota} className="flex items-center justify-between gap-4 py-2 text-sm">
                  <code className="rounded bg-slate-100 px-2 py-1 text-sky-800">{rota}</code>
                  <span className="text-right text-slate-600">{descricao}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-sky-900">Variáveis de ambiente</h2>
            <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-sky-50">
{`NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_USER=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
GROQ_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886`}
            </pre>
          </section>
        </div>

        <section className="mt-4 rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-sky-900">Checklist de entrega</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {checklist.map(([item, pronto]) => (
              <div key={String(item)} className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${pronto ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {pronto ? "✓" : "!"}
                </span>
                <span className="text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-sky-900">Execução e deploy</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Para rodar localmente, use <code className="rounded bg-slate-100 px-1.5 py-0.5">npm.cmd run dev</code>.
            Para validar produção, use <code className="rounded bg-slate-100 px-1.5 py-0.5">npm.cmd run build</code>.
            No deploy, configure as mesmas variáveis de ambiente na Vercel e nunca envie o arquivo
            <code className="ml-1 rounded bg-slate-100 px-1.5 py-0.5">.env.local</code> para o repositório.
          </p>
        </section>
      </section>

      <SiteFooter />
    </main>
  );
}
