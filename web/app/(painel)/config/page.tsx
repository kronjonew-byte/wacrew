import type { Metadata } from "next";
import { CabecalhoPagina } from "@/app/components/ui";
import { ConfigView } from "./ConfigView";
import { Tx } from "@/app/components/I18nProvider";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Configurações" };

export default function ConfigPage() {
  return (
    <>
      <CabecalhoPagina
        variante="barra"
        titulo="Configurações"
        subtitulo={<span className="max-[860px]:hidden"><Tx>{"Conexão, grupos, avisos e transcrição"}</Tx></span>}
      />
      <ConfigView />
    </>
  );
}
