import type { Metadata } from "next";
import { CabecalhoPagina, Card, CorpoPagina, Grade12, Segmentado, Icone } from "@/app/components/ui";
import { montarDashboardAtual } from "@/lib/dashboard-atual";
import { conversasDaRequisicao } from "@/lib/caixa-dados";
import { sinaisDoDia } from "@/lib/hoje";
import { buildInbox } from "@/lib/inbox";
import { PERIODOS, periodoDe, rodapesDosIndicadores } from "@/lib/painel";
import { painelAtual } from "@/lib/painel-atual";
import { readTriage } from "@/lib/triage";
import {
  Barrinhas,
  EscalaCalor,
  FaixasResposta,
  Indicador,
  MaisAtivos,
  MapaCalor,
  QuemRespondeuRosca,
  TempoGrande,
} from "./Blocos";
import { DashboardView } from "./DashboardView";
import { GraficoColunas, GraficoLinha } from "./Graficos";
import { Tx } from "@/app/components/I18nProvider";
import { getServerTx } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Painel" };

const numero = new Intl.NumberFormat("pt-BR");
const umaCasa = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
/** Barrinhas dos indicadores: as duas últimas semanas. */
const BARRINHAS = 14;

/** Como o atendimento anda: volume, velocidade, quem responde e o que foi entregue; e os contratos. */
export default async function PainelPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const tx = await getServerTx();
  const periodo = periodoDe((await searchParams).periodo);
  const grupos = await conversasDaRequisicao();
  const [p, dados, inbox, triagem] = await Promise.all([
    painelAtual(periodo),
    montarDashboardAtual(),
    buildInbox({ grupos }),
    readTriage(),
  ]);
  const rodapes = rodapesDosIndicadores(p);
  const sinais = sinaisDoDia(dados.linhas, inbox, Date.now(), {
    sinaisIgnorados: triagem.sinaisIgnorados,
    muted: triagem.muted,
  });
  const fotos = Object.fromEntries(grupos.map((g) => [g.slug, g.avatarPath]));
  const dias = `${periodo} ${tx("dias")}`;

  return (
    <CorpoPagina>
      <CabecalhoPagina
        titulo={tx("Painel")}
        subtitulo={tx("Como o atendimento anda: volume, velocidade, quem responde e o que foi entregue.")}
        acoes={
          <Segmentado
            rotulo={tx("Período")}
            valor={String(periodo)}
            opcoes={PERIODOS.map((n) => ({ valor: String(n), rotulo: `${n} ${tx("dias")}`, href: `/dashboard?periodo=${n}` }))}
          />
        }
      />
      <Grade12 className="max-[860px]:gap-3.5">
        <Card largura="p" altura="compacta" icone={<Icone nome="chat" />} titulo={tx("Mensagens recebidas")} meta={dias}>
          <Indicador
            grande={numero.format(p.recebidas.total)}
            rodape={{ ...rodapes.recebidas, texto: tx(rodapes.recebidas.texto) }}
            barras={<Barrinhas valores={p.recebidas.serie.slice(-BARRINHAS)} cor="var(--color-accent)" />}
          />
        </Card>
        <Card largura="p" altura="compacta" icone={<Icone nome="clock" />} titulo={tx("Primeira resposta")} meta={tx("mediana")}>
          <Indicador
            grande={<TempoGrande ms={p.primeiraResposta.medianaMs} />}
            rodape={{ ...rodapes.resposta, texto: tx(rodapes.resposta.texto) }}
            barras={
              <Barrinhas valores={p.primeiraResposta.serieMediana.slice(-BARRINHAS).map((v) => v ?? 0)} cor="var(--color-ok)" />
            }
          />
        </Card>
        <Card largura="p" altura="compacta" icone={<Icone nome="package" />} titulo={tx("Entregas")} meta={tx(p.entregas.nomeMes)}>
          <Indicador
            grande={numero.format(p.entregas.atual)}
            rodape={{ ...rodapes.entregas, texto: tx(rodapes.entregas.texto) }}
            barras={<Barrinhas valores={p.entregas.meses.map((m) => m.n)} cor="var(--color-accent)" />}
          />
        </Card>

        <Card
          largura="g"
          altura="padrao"
          icone={<Icone nome="activity" />}
          titulo={tx("Volume de mensagens")}
          meta={tx("recebidas por dia")}
          acoes={
            <span className="flex gap-3.5 text-[12px] text-fg-faint max-[860px]:hidden">
              <span className="inline-flex items-center gap-1.5">
                <i aria-hidden className="inline-block w-3.5 border-t-2 border-accent" />
                <Tx>{"últimos"}</Tx> {dias}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i aria-hidden className="inline-block w-3.5 border-t-2 border-dashed border-fg-mute" />
                {dias} <Tx>{"antes"}</Tx> </span>
            </span>
          }
        >
          <GraficoLinha atual={p.recebidas.serie} anterior={p.recebidas.serieAnterior} dias={p.dias} periodo={periodo} />
        </Card>
        <Card largura="p" altura="padrao" icone={<Icone nome="clock" />} titulo={tx("Tempo da primeira resposta")} meta={dias}>
          <FaixasResposta faixas={p.faixas} total={p.primeiraResposta.total} />
        </Card>

        <Card largura="p" altura="padrao" icone={<Icone nome="users" />} titulo={tx("Quem respondeu")} meta={dias}>
          <QuemRespondeuRosca quem={p.quem} />
        </Card>
        <Card largura="p" altura="padrao" icone={<Icone nome="flag" />} titulo={tx("Clientes mais ativos")} meta={`${tx("mensagens")}, ${dias}`}>
          <MaisAtivos itens={p.maisAtivos} />
        </Card>
        <Card
          largura="p"
          altura="padrao"
          icone={<Icone nome="package" />}
          titulo={tx("Entregas por mês")}
          meta={p.entregas.media !== null ? `${tx("média")} ${umaCasa.format(p.entregas.media)}` : tx("últimos 12 meses")}
        >
          <GraficoColunas meses={p.entregas.meses} media={p.entregas.media} />
        </Card>

        <Card
          largura="inteiro"
          icone={<Icone nome="grid-heat" />}
          titulo={tx("Quando os clientes escrevem")}
          meta={<span className="max-[860px]:hidden"><Tx>{"mensagens por hora, últimos"}</Tx> {dias}</span>}
          acoes={<EscalaCalor />}
        >
          <MapaCalor calor={p.calor} />
        </Card>

        <DashboardView dados={dados} sinais={sinais} fotos={fotos} />
      </Grade12>
    </CorpoPagina>
  );
}
