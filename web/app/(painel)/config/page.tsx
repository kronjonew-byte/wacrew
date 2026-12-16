import type { Metadata } from "next";
import { CabecalhoPagina } from "@/app/components/ui";
import { getServerTx } from "@/lib/i18n-server";
import { ConfigView } from "./ConfigView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Configurações" };

export default async function ConfigPage() {
  const tx = await getServerTx();
  return (
    <>
      <CabecalhoPagina
        variante="barra"
        titulo={tx("Configurações")}
        subtitulo={<span className="max-[860px]:hidden">{tx("Conexão, grupos, avisos e transcrição")}</span>}
      />
      <ConfigView />
    </>
  );
}
