export interface Usuario {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  created_at: string;
}

export interface Chamado {
  id: string;
  protocolo: string;
  usuario_id?: string;
  usuario?: Usuario;
  nome?: string;
  telefone?: string;
  email?: string;
  descricao: string;
  categoria?: CategoriaProblema;
  imagem_url?: string;
  latitude?: number;
  longitude?: number;
  localizacao_texto?: string;
  status: "aberto" | "em_andamento" | "resolvido";
  created_at: string;
  updated_at: string;
}

export interface Mensagem {
  id: string;
  chamado_id?: string;
  conteudo: string;
  tipo: "usuario" | "bot" | "sistema";
  created_at: string;
}

export interface ChatState {
  etapa: "inicio" | "nome" | "telefone" | "email" | "descricao" | "imagem" | "confirmacao" | "protocolo";
  nome: string;
  telefone: string;
  email?: string;
  descricao: string;
  latitude?: number;
  longitude?: number;
  localizacao_texto?: string;
  imagem: File | null;
  protocolo: string;
  historico: Mensagem[];
}

export type CategoriaProblema =
  | "buraco"
  | "poste_apagado"
  | "vazamento"
  | "lixo_acumulado"
  | "arvore_caida"
  | "outro";

export const CATEGORIAS: Record<CategoriaProblema, string> = {
  buraco: "Buraco na rua",
  poste_apagado: "Poste de luz apagado",
  vazamento: "Vazamento de água",
  lixo_acumulado: "Lixo acumulado",
  arvore_caida: "Árvore caída",
  outro: "Outro problema",
};
