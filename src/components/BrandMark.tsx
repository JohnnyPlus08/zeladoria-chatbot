import Link from "next/link";

type BrandMarkProps = {
  href?: string;
  compact?: boolean;
  light?: boolean;
};

export default function BrandMark({ href = "/", compact = false, light = false }: BrandMarkProps) {
  return (
    <Link href={href} className="inline-flex items-center">
      <span className="flex items-center gap-3">
        <span className="brand-mark" aria-hidden="true">
          <span className="brand-mark__grid" />
          <span className="brand-mark__pin" />
        </span>
        {!compact && (
          <span>
            <span className={light ? "block font-semibold text-white" : "block font-semibold text-slate-950"}>
              Zela Diadema
            </span>
            <span className={light ? "block text-xs text-cyan-100" : "block text-xs text-sky-700"}>
              Cidade cuidada, chamado acompanhado
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}
