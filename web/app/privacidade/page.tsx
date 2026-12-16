import type { Metadata } from "next";
import { Tx } from "@/app/components/I18nProvider";

export const metadata: Metadata = { title: "Política de privacidade" };

/**
 * Política pública da integração com o Google Agenda. Fica fora do login porque
 * a tela de consentimento do Google exige um link aberto para ela.
 */
export default function PrivacidadePage() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12 text-sm leading-relaxed text-fg-dim">
      <h1 className="text-xl font-medium text-fg"><Tx>{"Política de privacidade"}</Tx></h1>
      <p>
        <Tx>{"Este painel é uma ferramenta de uso interno. A integração com o Google Agenda existe para que o próprio dono da conta veja e organize os seus compromissos dentro do painel."}</Tx> </p>
      <h2 className="pt-2 font-medium text-fg"><Tx>{"O que acessamos"}</Tx></h2>
      <p>
        <Tx>{"A lista das suas agendas e os eventos delas, incluindo título, horário, local, descrição, convidados e link de videochamada. Também o e-mail da conta, para mostrar qual conta está conectada."}</Tx> </p>
      <h2 className="pt-2 font-medium text-fg"><Tx>{"Como usamos"}</Tx></h2>
      <p>
        <Tx>{"Para mostrar a agenda no painel e criar, alterar ou apagar eventos quando o dono da conta pede. Nenhum evento é copiado para um banco de dados: cada leitura busca os dados no Google na hora. O servidor guarda só a permissão de acesso, num arquivo protegido."}</Tx> </p>
      <h2 className="pt-2 font-medium text-fg"><Tx>{"Compartilhamento"}</Tx></h2>
      <p>
        <Tx>{"Os dados não são vendidos, compartilhados com terceiros nem usados para publicidade. O uso de informações recebidas das APIs do Google segue a Política de Dados do Usuário dos Serviços de API do Google, incluindo os requisitos de uso limitado."}</Tx> </p>
      <h2 className="pt-2 font-medium text-fg"><Tx>{"Como revogar"}</Tx></h2>
      <p>
        <Tx>{"A qualquer momento pelo botão “Desconectar Google” na tela de agenda, que apaga a permissão guardada, ou em myaccount.google.com/permissions."}</Tx> </p>
    </main>
  );
}
