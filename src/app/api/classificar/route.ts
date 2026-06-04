import type { CategoriaProblema } from "@/lib/data";

const categorias: CategoriaProblema[] = [
  "buraco",
  "poste_apagado",
  "vazamento",
  "lixo_acumulado",
  "arvore_caida",
  "outro",
];

function classificarPorPalavras(descricao: string): CategoriaProblema {
  const texto = descricao.toLowerCase();

  if (/\b(buraco|cratera|asfalto|pavimento)\b/.test(texto)) return "buraco";
  if (/\b(poste|luz|lampada|lâmpada|iluminacao|iluminação|apagado|escuro)\b/.test(texto)) return "poste_apagado";
  if (/\b(vazamento|agua|água|esgoto|cano|bueiro)\b/.test(texto)) return "vazamento";
  if (/\b(lixo|entulho|sujeira|coleta|residuo)\b/.test(texto)) return "lixo_acumulado";
  if (/\b(arvore|árvore|galho|queda|caiu|caida|caída)\b/.test(texto)) return "arvore_caida";

  return "outro";
}

export async function POST(request: Request) {
  const { descricao } = (await request.json()) as { descricao?: string };

  if (!descricao?.trim()) {
    return Response.json({ categoria: "outro" });
  }

  if (!process.env.GROQ_API_KEY) {
    return Response.json({ categoria: classificarPorPalavras(descricao) });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0,
        messages: [
          {
            role: "system",
            content:
              "Classifique o problema urbano em uma destas categorias e responda apenas com a chave: buraco, poste_apagado, vazamento, lixo_acumulado, arvore_caida, outro.",
          },
          { role: "user", content: descricao },
        ],
      }),
    });

    const data = await response.json();
    const categoria = data?.choices?.[0]?.message?.content?.trim() as CategoriaProblema;

    return Response.json({
      categoria: categorias.includes(categoria) ? categoria : classificarPorPalavras(descricao),
    });
  } catch {
    return Response.json({ categoria: classificarPorPalavras(descricao) });
  }
}
