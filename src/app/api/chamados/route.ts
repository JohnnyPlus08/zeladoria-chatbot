import {
  atualizarStatus,
  criarChamado,
  excluirChamado,
  listarChamados,
  type CategoriaProblema,
  type StatusChamado,
} from "@/lib/data";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, sessaoAdminValida } from "@/lib/adminAuth";

const statusValidos: StatusChamado[] = ["aberto", "em_andamento", "resolvido"];

function normalizarTexto(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function normalizarTelefone(texto: string) {
  return texto.replace(/\D/g, "");
}

async function adminAutenticado() {
  const cookieStore = await cookies();
  return sessaoAdminValida(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const nome = url.searchParams.get("nome")?.trim() ?? "";
    const telefone = url.searchParams.get("telefone")?.trim() ?? "";
    const chamados = await listarChamados();

    if (nome && telefone) {
      const nomeNormalizado = normalizarTexto(nome);
      const telefoneNormalizado = normalizarTelefone(telefone);
      const chamadosMorador = chamados.filter((chamado) => {
        const nomeChamado = normalizarTexto(chamado.nome);
        const telefoneChamado = normalizarTelefone(chamado.telefone);

        return (
          nomeNormalizado.length >= 3 &&
          telefoneNormalizado.length >= 10 &&
          nomeChamado.includes(nomeNormalizado) &&
          telefoneChamado.includes(telefoneNormalizado)
        );
      });

      return Response.json({ chamados: chamadosMorador });
    }

    if (!(await adminAutenticado())) {
      return Response.json({ error: "Não autorizado." }, { status: 401 });
    }

    return Response.json({ chamados });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro ao listar chamados." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const nome = String(formData.get("nome") ?? "").trim();
    const telefone = String(formData.get("telefone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const descricao = String(formData.get("descricao") ?? "").trim();
    const categoria = String(formData.get("categoria") ?? "outro") as CategoriaProblema;
    const latitude = Number(formData.get("latitude") ?? "");
    const longitude = Number(formData.get("longitude") ?? "");
    const localizacaoTexto = String(formData.get("localizacao_texto") ?? "").trim();
    const imagem = formData.get("imagem");

    if (!nome || !telefone || !descricao) {
      return Response.json(
        { error: "Nome, telefone e descrição são obrigatórios." },
        { status: 400 },
      );
    }

    const chamado = await criarChamado({
      nome,
      telefone,
      email,
      descricao,
      categoria,
      latitude: Number.isFinite(latitude) ? latitude : undefined,
      longitude: Number.isFinite(longitude) ? longitude : undefined,
      localizacao_texto: localizacaoTexto || undefined,
      imagem: imagem instanceof File ? imagem : null,
    });

    return Response.json({ chamado, protocolo: chamado.protocolo }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro ao criar chamado." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await adminAutenticado())) {
      return Response.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { id, status } = (await request.json()) as {
      id?: string;
      status?: StatusChamado;
    };

    if (!id || !status || !statusValidos.includes(status)) {
      return Response.json({ error: "Status inválido." }, { status: 400 });
    }

    const chamado = await atualizarStatus(id, status);

    return Response.json({ chamado });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro ao atualizar chamado." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await adminAutenticado())) {
      return Response.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { id } = (await request.json()) as { id?: string };

    if (!id) {
      return Response.json({ error: "ID do chamado é obrigatório." }, { status: 400 });
    }

    await excluirChamado(id);

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro ao excluir chamado." },
      { status: 500 },
    );
  }
}
