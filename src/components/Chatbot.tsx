"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { v4 as uuidv4 } from "uuid";
import { salvarChamadoDemo } from "@/lib/demoStorage";

type TipoMensagem = "usuario" | "bot" | "sistema";
type Etapa =
  | "nome"
  | "telefone"
  | "email"
  | "descricao"
  | "localizacao"
  | "confirmar_localizacao"
  | "corrigir_localizacao"
  | "imagem"
  | "escolher_correcao"
  | "confirmacao"
  | "final";

type CampoCorrecao = "nome" | "telefone" | "email" | "descricao" | "localizacao" | "imagem" | null;

type Mensagem = {
  id: string;
  tipo: TipoMensagem;
  conteudo: string;
  timestamp: Date;
};

type DadosChamado = {
  nome: string;
  telefone: string;
  email: string;
  descricao: string;
  categoria: string;
  latitude: number | null;
  longitude: number | null;
  localizacaoTexto: string;
  imagem: File | null;
  imagemPreview: string;
};

type MoradorLogado = {
  nome: string;
  telefone: string;
};

const categorias: Record<string, string> = {
  buraco: "Buraco na rua",
  poste_apagado: "Poste de luz apagado",
  vazamento: "Vazamento de água",
  lixo_acumulado: "Lixo acumulado",
  arvore_caida: "Árvore caída",
  outro: "Outro problema",
};

const dadosIniciais: DadosChamado = {
  nome: "",
  telefone: "",
  email: "",
  descricao: "",
  categoria: "",
  latitude: null,
  longitude: null,
  localizacaoTexto: "",
  imagem: null,
  imagemPreview: "",
};

export default function Chatbot() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [etapa, setEtapa] = useState<Etapa>("nome");
  const [campoCorrecao, setCampoCorrecao] = useState<CampoCorrecao>(null);
  const [dados, setDados] = useState<DadosChamado>(dadosIniciais);
  const [moradorLogado, setMoradorLogado] = useState<MoradorLogado | null>(null);
  const [protocolo, setProtocolo] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const placeholder = useMemo(() => {
    const textos: Record<Etapa, string> = {
      nome: "Digite seu nome...",
      telefone: "Digite seu telefone com DDD...",
      email: "Digite seu e-mail ou 'pular'...",
      descricao: "Descreva o problema encontrado...",
      localizacao: "Informe uma referência ou use o botão de localização...",
      confirmar_localizacao: "Digite confirmar ou corrigir...",
      corrigir_localizacao: "Digite o endereço correto ou uma referência...",
      imagem: "Digite sim para anexar foto ou não para continuar...",
      escolher_correcao: "Digite o campo que deseja corrigir...",
      confirmacao: "Digite confirmar ou corrigir...",
      final: "Chamado finalizado",
    };

    return textos[etapa];
  }, [etapa]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens, isTyping]);

  function adicionarMensagem(conteudo: string, tipo: TipoMensagem) {
    setMensagens((prev) => [
      ...prev,
      {
        id: uuidv4(),
        tipo,
        conteudo,
        timestamp: new Date(),
      },
    ]);
  }

  async function simularDigitacao(tempo = 650) {
    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, tempo));
    setIsTyping(false);
  }

  useEffect(() => {
    let ativo = true;

    async function iniciarConversa() {
      const nomeMorador = window.localStorage.getItem("zelacity.morador.nome")?.trim() ?? "";
      const telefoneMorador = window.localStorage.getItem("zelacity.morador.telefone")?.trim() ?? "";
      const moradorAutenticado = window.localStorage.getItem("zelacity.morador.auth") === "true";

      await simularDigitacao(500);
      if (!ativo) return;
      adicionarMensagem(
        "Olá! Bem-vindo ao **Zela Diadema**, o assistente para registrar problemas de zeladoria urbana.",
        "bot",
      );
      await simularDigitacao(500);
      if (!ativo) return;
      if (moradorAutenticado && nomeMorador && telefoneMorador) {
        const dadosMorador = { nome: nomeMorador, telefone: telefoneMorador };
        setMoradorLogado(dadosMorador);
        setDados((prev) => ({ ...prev, ...dadosMorador }));
        setEtapa("descricao");
        adicionarMensagem(
          `Identifiquei seu acesso de morador.

**Login:** ${nomeMorador}
**Senha:** ${telefoneMorador}

Para este novo chamado, vou pedir apenas as informações do problema. Descreva o que aconteceu com o máximo de detalhes.`,
          "bot",
        );
        return;
      }

      adicionarMensagem("Para abrir seu chamado, primeiro me diga seu **nome completo**.", "bot");
    }

    iniciarConversa();

    return () => {
      ativo = false;
    };
  }, []);

  async function classificarProblema(descricao: string) {
    try {
      const response = await fetch("/api/classificar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descricao }),
      });
      const data = await response.json();
      return data.categoria || "outro";
    } catch {
      return "outro";
    }
  }

  function textoRevisao(dadosRevisao = dados) {
    return `Vamos revisar as informações:

**Nome:** ${dadosRevisao.nome}
**Telefone:** ${dadosRevisao.telefone}
**E-mail:** ${dadosRevisao.email || "Não informado"}
**Categoria:** ${categorias[dadosRevisao.categoria] || categorias.outro}
**Localização:** ${dadosRevisao.localizacaoTexto || "Não informada"}
**Problema:** ${dadosRevisao.descricao}
**Foto:** ${dadosRevisao.imagem ? "Anexada" : "Não anexada"}

Digite **confirmar** para enviar ou **corrigir** para refazer.`;
  }

  async function enviarChamado(dadosEnvio = dados) {
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("nome", dadosEnvio.nome);
      formData.append("telefone", dadosEnvio.telefone);
      formData.append("email", dadosEnvio.email);
      formData.append("descricao", dadosEnvio.descricao);
      formData.append("categoria", dadosEnvio.categoria || "outro");
      formData.append("localizacao_texto", dadosEnvio.localizacaoTexto);

      if (dadosEnvio.latitude !== null && dadosEnvio.longitude !== null) {
        formData.append("latitude", String(dadosEnvio.latitude));
        formData.append("longitude", String(dadosEnvio.longitude));
      }

      if (dadosEnvio.imagem) {
        formData.append("imagem", dadosEnvio.imagem);
      }

      const response = await fetch("/api/chamados", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao enviar chamado.");
      }

      setProtocolo(data.protocolo);
      if (data.chamado) {
        salvarChamadoDemo(data.chamado);
      }
      const loginMorador = dadosEnvio.nome;
      const senhaMorador = dadosEnvio.telefone;
      adicionarMensagem(
        `**Chamado registrado com sucesso!**

Seu protocolo é **${data.protocolo}**.

Obrigado por ajudar a melhorar a cidade!`,
        "bot",
      );
      adicionarMensagem(
        `Para acompanhar este chamado, use:

**Login:** ${loginMorador}
**Senha:** ${senhaMorador}`,
        "bot",
      );
    } catch (error) {
      adicionarMensagem(
        error instanceof Error
          ? `Não consegui registrar o chamado: ${error.message}`
          : "Não consegui registrar o chamado. Tente novamente.",
        "bot",
      );
      setEtapa("confirmacao");
    } finally {
      setIsSubmitting(false);
    }
  }

  function pedirFoto() {
    setCampoCorrecao(null);
    setEtapa("imagem");
    adicionarMensagem(
      "Deseja anexar uma foto do problema? Digite **sim** para escolher uma imagem ou **não** para continuar sem foto.",
      "bot",
    );
  }

  function confirmarEnderecoCapturado() {
    adicionarMensagem("confirmar", "usuario");
    if (campoCorrecao === "localizacao") {
      setCampoCorrecao(null);
      setEtapa("confirmacao");
      adicionarMensagem(textoRevisao(), "bot");
      return;
    }

    pedirFoto();
  }

  function voltarParaRevisao(dadosRevisao = dados) {
    setCampoCorrecao(null);
    setEtapa("confirmacao");
    setTimeout(() => adicionarMensagem(textoRevisao(dadosRevisao), "bot"), 100);
  }

  function perguntarCampoParaCorrigir() {
    setEtapa("escolher_correcao");
    const opcoes = moradorLogado
      ? "**email**, **descriÃ§Ã£o**, **localizaÃ§Ã£o**, **foto** ou **tudo**"
      : "**nome**, **telefone**, **email**, **descriÃ§Ã£o**, **localizaÃ§Ã£o**, **foto** ou **tudo**";
    adicionarMensagem(
      `O que você deseja corrigir?

Digite uma opção:
**nome**, **telefone**, **email**, **descrição**, **localização**, **foto** ou **tudo**.`,
      "bot",
    );
    if (moradorLogado) {
      adicionarMensagem(`Como voce ja esta logado, altere apenas: ${opcoes}.`, "bot");
    }
  }

  async function processarResposta() {
    if (!inputValue.trim()) return;

    const resposta = inputValue.trim();
    adicionarMensagem(resposta, "usuario");
    setInputValue("");
    await simularDigitacao();

    if (etapa === "nome") {
      setDados((prev) => ({ ...prev, nome: resposta }));
      if (campoCorrecao === "nome") {
        voltarParaRevisao({ ...dados, nome: resposta });
        return;
      }
      setEtapa("telefone");
      adicionarMensagem(`Prazer, ${resposta}. Agora informe seu **telefone com DDD**.`, "bot");
      return;
    }

    if (etapa === "telefone") {
      const telefoneLimpo = resposta.replace(/\D/g, "");

      if (telefoneLimpo.length < 10) {
        adicionarMensagem("Informe um telefone válido com DDD, por exemplo: (11) 99999-9999.", "bot");
        return;
      }

      setDados((prev) => ({ ...prev, telefone: resposta }));
      if (campoCorrecao === "telefone") {
        voltarParaRevisao({ ...dados, telefone: resposta });
        return;
      }
      setEtapa("email");
      adicionarMensagem("Se quiser receber contato por e-mail, informe agora. Caso contrário, digite **pular**.", "bot");
      return;
    }

    if (etapa === "email") {
      const email = normalizarComando(resposta) === "pular" ? "" : resposta;

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        adicionarMensagem("Esse e-mail não parece válido. Informe outro ou digite **pular**.", "bot");
        return;
      }

      setDados((prev) => ({ ...prev, email }));
      if (campoCorrecao === "email") {
        voltarParaRevisao({ ...dados, email });
        return;
      }
      setEtapa("descricao");
      adicionarMensagem(
        `Agora descreva o **problema urbano** com o máximo de detalhes.

Exemplos: buraco na Rua A, poste apagado na avenida, vazamento perto da escola, lixo acumulado ou árvore caída.`,
        "bot",
      );
      return;
    }

    if (etapa === "descricao") {
      const categoria = await classificarProblema(resposta);
      setDados((prev) => ({ ...prev, descricao: resposta, categoria }));
      if (campoCorrecao === "descricao") {
        setCampoCorrecao(null);
        setEtapa("confirmacao");
        setTimeout(() => adicionarMensagem(textoRevisao({ ...dados, descricao: resposta, categoria }), "bot"), 100);
        return;
      }
      setEtapa("localizacao");
      adicionarMensagem(
        `Classifiquei esse chamado como **${categorias[categoria] || categorias.outro}**.

Agora vamos registrar a **localização**. Você pode usar o botão de localização atual ou digitar uma referência, como rua, número, bairro ou ponto de referência.`,
        "bot",
      );
      return;
    }

    if (etapa === "localizacao") {
      const comando = normalizarComando(resposta);
      const localizacaoTexto = ["pular", "nao"].includes(comando) ? "Não informada" : resposta;

      if (["pular", "nao"].includes(comando)) {
        setDados((prev) => ({ ...prev, localizacaoTexto: "Não informada", latitude: null, longitude: null }));
      } else {
        setDados((prev) => ({ ...prev, localizacaoTexto: resposta, latitude: null, longitude: null }));
      }

      if (campoCorrecao === "localizacao") {
        setCampoCorrecao(null);
        setEtapa("confirmacao");
        setTimeout(() => adicionarMensagem(textoRevisao({ ...dados, localizacaoTexto, latitude: null, longitude: null }), "bot"), 100);
        return;
      }

      pedirFoto();
      return;
    }

    if (etapa === "confirmar_localizacao") {
      const normalizada = normalizarComando(resposta);

      if (["confirmar", "confirma", "sim", "s", "correto"].includes(normalizada)) {
        pedirFoto();
        return;
      }

      setEtapa("corrigir_localizacao");
      adicionarMensagem("Digite o endereço correto ou uma referência mais precisa para o chamado.", "bot");
      return;
    }

    if (etapa === "corrigir_localizacao") {
      setDados((prev) => ({ ...prev, localizacaoTexto: resposta }));
      if (campoCorrecao === "localizacao") {
        setCampoCorrecao(null);
        setEtapa("confirmacao");
        setTimeout(() => adicionarMensagem(textoRevisao({ ...dados, localizacaoTexto: resposta }), "bot"), 100);
        return;
      }
      pedirFoto();
      return;
    }

    if (etapa === "imagem") {
      const normalizada = normalizarComando(resposta);

      if (["sim", "s", "foto", "imagem"].includes(normalizada)) {
        fileInputRef.current?.click();
        adicionarMensagem("Selecione a imagem no seu computador para anexar ao chamado.", "bot");
        return;
      }

      setCampoCorrecao(null);
      setEtapa("confirmacao");
      adicionarMensagem(textoRevisao(), "bot");
      return;
    }

    if (etapa === "escolher_correcao") {
      const normalizada = normalizarComando(resposta);

      if (moradorLogado && ["nome", "telefone", "tel"].includes(normalizada)) {
        adicionarMensagem(
          "Seu nome e telefone vieram do login. Para este novo chamado, corrija apenas email, descriÃ§Ã£o, localizaÃ§Ã£o, foto ou use **tudo** para refazer o chamado.",
          "bot",
        );
        return;
      }

      if (["nome"].includes(normalizada)) {
        setCampoCorrecao("nome");
        setEtapa("nome");
        adicionarMensagem("Informe o **nome completo** correto.", "bot");
        return;
      }

      if (["telefone", "tel"].includes(normalizada)) {
        setCampoCorrecao("telefone");
        setEtapa("telefone");
        adicionarMensagem("Informe o **telefone com DDD** correto.", "bot");
        return;
      }

      if (["email", "e-mail"].includes(normalizada)) {
        setCampoCorrecao("email");
        setEtapa("email");
        adicionarMensagem("Informe o **e-mail** correto ou digite **pular**.", "bot");
        return;
      }

      if (["descricao", "problema"].includes(normalizada)) {
        setCampoCorrecao("descricao");
        setEtapa("descricao");
        adicionarMensagem("Descreva novamente o **problema urbano**.", "bot");
        return;
      }

      if (["localizacao", "endereco"].includes(normalizada)) {
        setCampoCorrecao("localizacao");
        setEtapa("localizacao");
        adicionarMensagem("Use a localização atual novamente ou digite o endereço/referência correto.", "bot");
        return;
      }

      if (["foto", "imagem"].includes(normalizada)) {
        setCampoCorrecao("imagem");
        setDados((prev) => ({ ...prev, imagem: null, imagemPreview: "" }));
        setEtapa("imagem");
        adicionarMensagem("Deseja anexar uma nova foto? Digite **sim** para escolher ou **não** para seguir sem foto.", "bot");
        return;
      }

      if (["tudo", "refazer", "reiniciar"].includes(normalizada)) {
        setCampoCorrecao(null);
        if (moradorLogado) {
          setDados({ ...dadosIniciais, ...moradorLogado });
          setEtapa("descricao");
          adicionarMensagem("Sem problemas. Vamos refazer este chamado. Descreva novamente o **problema urbano**.", "bot");
          return;
        }

        setDados(dadosIniciais);
        setEtapa("nome");
        adicionarMensagem("Sem problemas. Vamos refazer o cadastro. Qual é o seu **nome completo**?", "bot");
        return;
      }

      if (["confirmar", "confirma", "enviar"].includes(normalizada)) {
        setEtapa("final");
        await enviarChamado();
        return;
      }

      adicionarMensagem("Não entendi. Digite: **nome**, **telefone**, **email**, **descrição**, **localização**, **foto** ou **tudo**.", "bot");
      return;
    }

    if (etapa === "confirmacao") {
      const normalizada = normalizarComando(resposta);

      if (["confirmar", "confirma", "enviar"].includes(normalizada)) {
        setEtapa("final");
        await enviarChamado();
        return;
      }

      perguntarCampoParaCorrigir();
    }
  }

  function handleImagemSelecionada(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const proximosDados = {
      ...dados,
      imagem: file,
      imagemPreview: URL.createObjectURL(file),
    };

    setDados(proximosDados);
    adicionarMensagem(`Foto anexada: ${file.name}`, "usuario");
    setCampoCorrecao(null);
    setEtapa("confirmacao");
    setTimeout(() => adicionarMensagem(textoRevisao(proximosDados), "bot"), 300);
  }

  async function buscarEnderecoAproximado(latitude: number, longitude: number) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      );
      const data = await response.json();
      const endereco = formatarEnderecoAproximado(data);

      return endereco || "Endereço aproximado capturado pelo navegador";
    } catch {
      return "Endereço aproximado capturado pelo navegador";
    }
  }

  function formatarEnderecoAproximado(data: Record<string, unknown>) {
    const address = (data.address ?? {}) as Record<string, unknown>;
    const rua = textoEndereco(address.road) || textoEndereco(address.pedestrian) || textoEndereco(address.footway);
    const numero = textoEndereco(address.house_number);
    const bairro =
      textoEndereco(address.suburb) ||
      textoEndereco(address.neighbourhood) ||
      textoEndereco(address.quarter) ||
      textoEndereco(address.city_district);
    const cidade = textoEndereco(address.city) || textoEndereco(address.town) || textoEndereco(address.municipality);
    const estado = textoEndereco(address.state);
    const cep = textoEndereco(address.postcode);
    const logradouro = [rua, numero].filter(Boolean).join(", ");
    const partes = [logradouro, bairro, cidade, estado, cep].filter(Boolean);

    if (partes.length > 0) {
      return partes.join(" - ");
    }

    if (typeof data.display_name === "string") {
      return data.display_name
        .split(",")
        .map((parte) => parte.trim())
        .filter((parte) => !["Brazil", "Brasil", "Southeast Region"].includes(parte))
        .slice(0, 5)
        .join(" - ");
    }

    return "";
  }

  function textoEndereco(valor: unknown) {
    return typeof valor === "string" && valor.trim() ? valor.trim() : "";
  }

  function capturarLocalizacao() {
    if (!navigator.geolocation) {
      adicionarMensagem("Seu navegador não oferece suporte à geolocalização. Informe uma referência manualmente.", "bot");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const endereco = await buscarEnderecoAproximado(latitude, longitude);
        const localizacaoTexto = `Endereço aproximado: ${endereco}`;
        setDados((prev) => ({ ...prev, latitude, longitude, localizacaoTexto }));
        setIsGettingLocation(false);
        adicionarMensagem(localizacaoTexto, "usuario");
        setEtapa("confirmar_localizacao");
        setTimeout(() => {
          adicionarMensagem(
            "Esse endereço está correto? Digite **confirmar** para continuar ou **corrigir** para informar outro endereço.",
            "bot",
          );
        }, 300);
      },
      () => {
        setIsGettingLocation(false);
        adicionarMensagem("Não consegui acessar sua localização. Você pode digitar uma referência manualmente ou escrever **pular**.", "bot");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function renderConteudo(texto: string) {
    return texto
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br />");
  }

  function normalizarComando(texto: string) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/^[\s'"`´‘’“”]+|[\s'"`´‘’“”.,;:!?]+$/g, "")
      .trim();
  }

  return (
    <main className="flex min-h-screen flex-col bg-sky-50 text-slate-950">
      <header className="border-b border-sky-100 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-4">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700 text-white">
            ZD
          </Link>
          <div>
            <h1 className="text-base font-semibold">Zela Diadema Bot</h1>
            <p className="text-xs text-sky-700">Online para novos chamados</p>
          </div>
          <Link href="/" className="ml-auto rounded-md border border-sky-100 px-3 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50">
            Voltar
          </Link>
          {protocolo && (
            <div className="rounded-md bg-sky-50 px-3 py-1 text-sm font-medium text-sky-800">
              {protocolo}
            </div>
          )}
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-4">
        <div className="flex-1 overflow-y-auto rounded-t-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="space-y-4">
            {mensagens.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.tipo === "usuario" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                    msg.tipo === "usuario"
                      ? "bg-sky-700 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  <p dangerouslySetInnerHTML={{ __html: renderConteudo(msg.conteudo) }} />
                  <p className={`mt-2 text-[11px] ${msg.tipo === "usuario" ? "text-sky-100" : "text-slate-400"}`}>
                    {msg.timestamp.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </motion.div>
            ))}

            <AnimatePresence>
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                    <span className="mx-1 h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isSubmitting && (
              <div className="flex justify-center">
                <div className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                  Registrando chamado...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {etapa === "final" && (
          <div className="rounded-b-lg border-x border-b border-sky-100 bg-white p-4 text-center shadow-sm">
            <Link
              href="/"
              className="inline-flex rounded-lg bg-sky-700 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-800"
            >
              Voltar ao início
            </Link>
          </div>
        )}

        {etapa !== "final" && (
          <div className="rounded-b-lg border-x border-b border-slate-200 bg-white p-4 shadow-sm">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImagemSelecionada} />

            {etapa === "localizacao" && (
              <div className="mb-3 flex flex-col gap-2 rounded-md border border-sky-200 bg-sky-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-950">Geolocalização do chamado</p>
                  <p className="text-xs text-sky-700">Use sua localização atual ou digite uma referência no campo abaixo.</p>
                </div>
                <button
                  type="button"
                  onClick={capturarLocalizacao}
                  disabled={isGettingLocation}
                  className="rounded-md bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
                >
                  {isGettingLocation ? "Localizando..." : "Usar minha localização"}
                </button>
              </div>
            )}

            {etapa === "confirmar_localizacao" && (
              <div className="mb-3 flex flex-col gap-2 rounded-md border border-sky-200 bg-sky-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-950">Confirmar endereço</p>
                  <p className="text-xs text-sky-700">Confira o endereço aproximado antes de continuar.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={confirmarEnderecoCapturado}
                    className="rounded-md bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEtapa("corrigir_localizacao");
                      adicionarMensagem("Digite o endereço correto ou uma referência mais precisa para o chamado.", "bot");
                    }}
                    className="rounded-md border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50"
                  >
                    Corrigir
                  </button>
                </div>
              </div>
            )}

            {dados.imagemPreview && (
              <div className="mb-3 flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-2">
                <div className="h-16 w-16 overflow-hidden rounded-md">
                  <img src={dados.imagemPreview} alt="Imagem anexada" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{dados.imagem?.name}</p>
                  <p className="text-xs text-slate-500">Imagem pronta para envio</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDados((prev) => ({ ...prev, imagem: null, imagemPreview: "" }))}
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-white"
                >
                  Remover
                </button>
              </div>
            )}

            <div className="flex gap-3">
              <textarea
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    processarResposta();
                  }
                }}
                rows={1}
                disabled={isTyping || isSubmitting}
                placeholder={placeholder}
                className="min-h-12 flex-1 resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
              <button
                type="button"
                onClick={processarResposta}
                disabled={!inputValue.trim() || isTyping || isSubmitting}
                className="h-12 rounded-lg bg-sky-700 px-5 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Enviar
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
