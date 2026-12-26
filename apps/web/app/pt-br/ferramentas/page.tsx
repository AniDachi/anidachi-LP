import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Ferramentas para escolher o que assistir";
export const metadata = brazilMetadata("/tools", title, "Sorteie um filme ou anime, filtre as sugestões e confira os próximos lançamentos da Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/ferramentas" title={title} updated="26 de dezembro de 2026" locale="pt-BR">
      <p>Ninguém decide o que ver? Estas ferramentas são grátis e não pedem cadastro. Sorteie um título, mande o link para o grupo e deixe cada amigo aceitar ou descartar.</p>
      <h2>Escolha um filme</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/pt-br/ferramentas/filme-aleatorio">Filme aleatório</Link>: uma roleta de filmes com filtros de gênero, duração e classificação indicativa dos Estados Unidos.</li>
        <li><Link href="/pt-br/ferramentas/filme-aleatorio-netflix">Filme aleatório da Netflix</Link>: só filmes originais da Netflix, por gênero e pelo tempo que você tem.</li>
        <li><Link href="/pt-br/ferramentas/filme-aleatorio-disney">Filme aleatório da Disney</Link>: Disney, Pixar, Marvel e Star Wars, por coleção, década e classificação.</li>
      </ul>
      <h2>Encontre um anime ou acompanhe as estreias</h2>
      <p>No <Link href="/pt-br/ferramentas/anime-aleatorio">sorteio de anime</Link>, você filtra por gênero e década e pode limitar o número de episódios, para não começar uma série longa sem querer. O <Link href="/pt-br/ferramentas/calendario-crunchyroll">calendário da Crunchyroll</Link> mostra os episódios novos da semana, com dia e hora no seu fuso. Conferimos a lista toda segunda-feira.</p>
      <h2>Compartilhe sua escolha</h2>
      <p>O link da sugestão mostra o mesmo título para todos. Confiram se o vídeo está disponível nas contas de vocês e <Link href="/pt-br/guias">criem uma sala para assistir juntos</Link>.</p>
    </MarketingArticle>
  );
}
