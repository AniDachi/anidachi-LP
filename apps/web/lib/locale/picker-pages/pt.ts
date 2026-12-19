/**
 * Brazilian copy around the four pickers (ANI-122). Keyword Planner exact, Brazil, 17 Dec 2026:
 * "filme aleatório" 480, "roleta de filmes" 480, "sorteador de filmes" 260; "roleta de anime" 590,
 * "anime aleatório" 320; "netflix roulette" 90, "filme aleatório netflix" 40; "roleta filmes
 * disney" 10. Facts come from the English partners under app/tools/random-*.
 */
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterSeries } from "@/lib/anime-picker";
import { filterMovies } from "@/lib/movie-picker";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "@/lib/movies";
import type { PickerPages } from "../picker-pages";

const n = (value: number) => value.toLocaleString("pt-BR");

const PRICE =
  "Com o Free, você cria salas para até 4 pessoas por 30 minutos por dia. Plus e Pro não têm limite diário de tempo. Seus amigos entram grátis.";
const VETO_FAQ =
  "Clique em “Compartilhar” e mande o link. Seu amigo abre o mesmo título. Ele pode clicar em “Aceitar e responder” para dizer sim ou em “Descartar” para sortear outro. O link leva junto os últimos 20 títulos descartados.";

const main = {
  total: MAIN_MOVIES.length,
  short: filterMovies(MAIN_MOVIES, { length: "short" }).length,
  horror: filterMovies(MAIN_MOVIES, { genre: "Horror" }).length,
  unrated: MAIN_MOVIES.filter((movie) => !movie.rating).length,
};
const anime = {
  total: ANIME_SERIES.length,
  oneSeason: filterSeries(ANIME_SERIES, { length: "one-season" }).length,
  long: filterSeries(ANIME_SERIES, { length: "long" }).length,
  romance: filterSeries(ANIME_SERIES, { genre: "Romance" }).length,
};
const netflix = {
  total: NETFLIX_MOVIES.length,
  comedy: filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length,
};
const disneyCount = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disney = {
  total: DISNEY_MOVIES.length,
  ratedG: DISNEY_MOVIES.filter((movie) => movie.rating === "G").length,
  unrated: DISNEY_MOVIES.filter((movie) => !movie.rating).length,
};

export const ptPickerPages: PickerPages = {
  main: {
    sections: [
      {
        id: "como-funciona",
        heading: "Como funciona o sorteador de filmes",
        paras: [
          `Esta roleta de filmes sorteia um filme aleatório entre ${n(main.total)} títulos. Escolha um gênero, uma duração ou uma classificação indicativa e clique em “Jogar os dados”. Se você não tiver preferência, deixe os filtros como estão e jogue.`,
          `Os dados misturam os gêneros de propósito. Terror e Disney são os dois maiores grupos da lista, então eles aparecem um pouco menos para dar chance aos outros. O mesmo filme não sai duas vezes seguidas, a não ser que seja o único resultado. Tem pouco tempo? ${n(main.short)} filmes têm menos de 90 minutos.`,
          "“Jogar de novo” sorteia outro filme e deixa o atual na lista. “Descartar” tira o filme deste sorteio. Para trazer de volta os filmes descartados, clique em “Restaurar títulos”.",
          "Já sabe o serviço? Use a [Netflix Roulette](/pt-br/ferramentas/filme-aleatorio-netflix) ou a [roleta de filmes da Disney](/pt-br/ferramentas/filme-aleatorio-disney).",
        ],
      },
      {
        id: "em-grupo",
        heading: "Sorteie um filme com o grupo",
        paras: [
          "Jogue uma vez, clique em “Compartilhar” e mande o link no grupo do WhatsApp ou do Discord. Quem abrir o link vê o mesmo filme e pode aceitar ou descartar. Depois é só passar o link adiante.",
          "Os filmes descartados ficam fora, então o mesmo título não volta. Combinem um descarte por pessoa antes de começar. Senão, a escolha pode levar a noite toda.",
        ],
      },
      {
        id: "roleta",
        heading: "Roleta de filmes ou dados?",
        paras: [
          "As duas fazem o mesmo trabalho. Uma roleta de filmes comum começa vazia: você digita os títulos e depois gira. Ela funciona bem quando o grupo já tem uma lista curta.",
          "Aqui a lista já vem pronta, com filtros e com a opção de cada amigo descartar o sorteio. Use os dados quando ninguém tem ideia do que assistir.",
        ],
      },
      {
        id: "terror",
        heading: "Filme de terror aleatório",
        paras: [
          `Escolha o gênero Terror para sortear entre ${n(main.horror)} filmes, de Psicose e O Iluminado até Hereditário e Não! Não Olhe!. A maioria tem classificação R nos Estados Unidos. Vampiro ou body horror não é com vocês? Descarte e jogue de novo.`,
        ],
      },
      {
        id: "assistir",
        heading: "Assista ao filme sorteado junto",
        paras: [
          "Se cada pessoa estiver em uma casa, clique em “Ver com amigos” depois do sorteio. O AniDachi é uma extensão para o Chrome do computador que sincroniza a reprodução na Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu dentro do Disney+ e HBO Max. Cada pessoa assiste com o próprio acesso. Não há app para celular nem para TV.",
          `${PRICE} Um filme inteiro dura mais do que isso, então confira o plano antes da sessão. Veja como funciona o [app para assistir filme junto](/pt-br/app-para-assistir-filme-junto).`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Todos os ${n(main.total)} filmes da roleta`,
      intro:
        "A lista completa por gênero, atualizada em dezembro de 2026. Cada filme está em um só gênero, então uma comédia de terror pode aparecer em Terror.",
    },
    faqHeading: "Perguntas frequentes",
    faq: [
      {
        question: "Que filme eu assisto hoje?",
        answer: `Escolha quanto tempo você tem e o gênero que combina com o seu humor. Depois jogue os dados. Se tudo vale, sorteie entre os ${n(main.total)} filmes e fique com o primeiro que você ainda não viu.`,
      },
      {
        question: "Dá para sortear um filme para crianças?",
        answer: `Sim. Na classificação indicativa, escolha “Apenas G” ou “Até PG”. ${n(main.unrated)} filmes da lista não têm classificação dos EUA e ficam ocultos enquanto esse filtro está ligado. Confira a classificação antes de dar o play.`,
      },
      {
        question: "O sorteador mostra onde o filme está disponível?",
        answer:
          "Não. Os catálogos mudam por país e por mês, e a lista não acompanha essas mudanças. Procure o título no seu serviço antes de fechar a escolha.",
      },
      {
        question: "Como meus amigos descartam um filme?",
        answer: VETO_FAQ,
      },
      {
        question: "De onde vem a lista de filmes?",
        answer:
          "Títulos, anos, durações, classificações e gêneros vêm do Wikidata. As descrições foram escritas por nós. É uma lista fixa de filmes conhecidos, então lançamentos muito recentes podem não estar nela.",
      },
    ],
  },

  anime: {
    sections: [
      {
        id: "como-funciona",
        heading: "Como funciona a roleta de anime",
        paras: [
          `Esta roleta de anime sorteia um anime aleatório entre ${n(anime.total)} séries. Escolha um gênero, o número de episódios ou uma década e clique em “Jogar os dados”. Se você só quer algo para hoje, pule os filtros e jogue.`,
          "Toda série que passa nos filtros tem a mesma chance. Uma série pode ter até três gêneros, então uma comédia romântica aparece em Romance e em Comédia. O mesmo anime não sai duas vezes seguidas, a não ser que seja o único resultado. A lista tem só séries, sem filmes.",
          "“Jogar de novo” sorteia outra série e deixa a atual na lista. “Descartar” tira a série deste sorteio. “Restaurar títulos” traz de volta as séries descartadas.",
        ],
      },
      {
        id: "em-grupo",
        heading: "Sorteie um anime aleatório com os amigos",
        paras: [
          "Jogue uma vez, clique em “Compartilhar” e cole o link no grupo. Quem abrir vê o mesmo anime e pode aceitar ou descartar. Depois passa o link para o próximo. As séries descartadas ficam fora, então a mesma não volta.",
          "Vale combinar um descarte por pessoa. Uma série leva mais tempo que um filme, e todo mundo precisa estar a fim.",
        ],
      },
      {
        id: "roleta",
        heading: "Roleta de anime ou dados?",
        paras: [
          `Uma roleta de anime gira entre os nomes que você coloca nela, e a maioria tem poucas dezenas. Isso funciona bem quando o grupo já tem uma lista curta. Os dados sorteiam entre ${n(anime.total)} séries escolhidas por nós, com filtros e descarte em grupo. Eles ajudam mais quando ninguém tem ideia.`,
        ],
      },
      {
        id: "qual-assistir",
        heading: "Qual anime assistir?",
        paras: [
          `Comece pelo tempo que vocês têm. ${n(anime.oneSeason)} séries têm até 13 episódios e cabem num fim de semana. Outras ${n(anime.long)} passam de 100 episódios, então é melhor encarar como hábito semanal. Depois escolha o clima: há ${n(anime.romance)} séries de romance, por exemplo.`,
          "Quer algo que está passando agora? Veja o [calendário da Crunchyroll](/pt-br/ferramentas/calendario-crunchyroll) da semana.",
        ],
      },
      {
        id: "assistir",
        heading: "Assista ao anime sorteado junto",
        paras: [
          "Se cada um estiver em casa, clique em “Ver com amigos” depois do sorteio. O AniDachi é uma extensão para o Chrome do computador que sincroniza a reprodução na Crunchyroll, Netflix, YouTube, Prime Video, Disney+, Hulu dentro do Disney+ e HBO Max. Cada pessoa assiste ao episódio com o próprio acesso.",
          `${PRICE} Veja o passo a passo da [watch party na Crunchyroll](/pt-br/crunchyroll-watch-party).`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Todos os ${n(anime.total)} animes da roleta`,
      intro: "A lista completa, atualizada em dezembro de 2026. Cada série aparece uma vez, no gênero principal.",
    },
    faqHeading: "Perguntas frequentes",
    faq: [
      {
        question: "Dá para sortear um anime curto?",
        answer: `Sim. Na duração, escolha “Até 13 episódios” para sortear entre ${n(anime.oneSeason)} séries curtas. Com uns 24 minutos por episódio, 12 episódios levam perto de cinco horas.`,
      },
      {
        question: "A roleta mostra onde o anime está disponível?",
        answer:
          "Não. Os catálogos mudam por país e por mês, e a lista não acompanha essas mudanças. Procure o título no seu serviço antes de fechar a escolha.",
      },
      {
        question: "Todos os animes da lista são para crianças?",
        answer:
          "Não. A lista tem séries violentas e para adultos, e não há filtro de idade. Confira a classificação antes de assistir com crianças.",
      },
      {
        question: "Como meus amigos descartam um anime?",
        answer: VETO_FAQ,
      },
      {
        question: "De onde vem a lista de animes?",
        answer:
          "Nós escolhemos as séries, definimos os gêneros e escrevemos as descrições. Anos, número de episódios e pôsteres vêm do TMDB. É uma lista fixa de séries conhecidas, então filmes e séries muito novas ficam de fora.",
      },
    ],
  },

  netflix: {
    sections: [
      {
        id: "roulette",
        heading: "Netflix Roulette só com filmes originais",
        paras: [
          `Esta Netflix Roulette sorteia um filme aleatório da Netflix entre ${n(netflix.total)} filmes originais. Escolha um gênero ou uma duração, clique em “Jogar os dados” e mande o sorteio para os amigos aceitarem ou descartarem.`,
          "Muitas roletas da Netflix caem em um filme que não está no catálogo do seu país. Esta fica só com filmes que a própria Netflix lançou, como Roma, História de um Casamento, Bird Box e The Old Guard. A lista é curta, mas a chance de sortear algo que você não consegue abrir é menor.",
        ],
      },
      {
        id: "filtros",
        heading: "Filtros para um filme aleatório da Netflix",
        paras: [
          `Comédia é o maior grupo, com ${n(netflix.comedy)} filmes. Para algo rápido, escolha menos de 90 minutos na duração. Não há filtro de classificação indicativa, porque a maioria desses filmes não tem classificação dos EUA nos nossos dados. Confira a classificação na Netflix antes de assistir com crianças.`,
          "“Jogar de novo” sorteia outro filme e mantém o atual na lista. “Descartar” tira o filme deste sorteio, e “Restaurar títulos” traz de volta os descartados.",
          "Quer mais opções? A [roleta de filmes](/pt-br/ferramentas/filme-aleatorio) tem filmes de todos os estúdios.",
        ],
      },
      {
        id: "em-grupo",
        heading: "Escolham o filme juntos",
        paras: [
          "Clique em “Compartilhar” e cole o link no grupo. Cada amigo vê o mesmo filme e pode aceitar ou descartar. Os filmes descartados ficam fora, então o mesmo título não volta.",
          "Uma roleta comum gira só os nomes que você digita nela. Aqui a lista já vem pronta, com filtros e com o descarte em grupo.",
          "Antes de sortear, confirmem que todo mundo tem Netflix. Se alguém usa outro serviço, a [roleta de filmes](/pt-br/ferramentas/filme-aleatorio) com todos os estúdios pode servir melhor.",
        ],
      },
      {
        id: "assistir",
        heading: "Assista junto na Netflix",
        paras: [
          "Amigos em outras casas podem dar o play com você. Abra uma [watch party na Netflix](/pt-br/netflix-watch-party) com o AniDachi no Chrome do computador. Cada pessoa abre o filme na própria conta da Netflix, e a sala mantém todo mundo no mesmo segundo.",
          `${PRICE} Um filme inteiro dura mais do que isso, então confira o plano antes da sessão.`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Todos os ${n(netflix.total)} filmes da Netflix na roleta`,
      intro: "A lista completa por gênero, atualizada em dezembro de 2026. O AniDachi não tem ligação com a Netflix.",
    },
    faqHeading: "Perguntas frequentes",
    faq: [
      {
        question: "A roleta sorteia entre tudo o que está na Netflix?",
        answer: `Não. Ela sorteia entre ${n(netflix.total)} filmes lançados como originais da Netflix. Filmes licenciados entram e saem do catálogo em cada país, então ficaram de fora.`,
      },
      {
        question: "Esses filmes estão na Netflix do Brasil?",
        answer:
          "Não conferimos país por país. Os originais costumam estar disponíveis em mais lugares que os filmes licenciados, mas procure o título na Netflix antes de chamar o pessoal.",
      },
      {
        question: "Dá para sortear uma série da Netflix?",
        answer:
          "Não. A roleta sorteia só filmes, para dar tempo de terminar numa noite. Para uma série, experimente a roleta de anime.",
      },
      {
        question: "Todo mundo precisa ter Netflix para assistir junto?",
        answer:
          "Sim, cada pessoa precisa ter o próprio acesso à Netflix. O AniDachi sincroniza a reprodução no Chrome do computador. Ele não transmite o filme para os seus amigos.",
      },
      {
        question: "Como meus amigos descartam um filme?",
        answer: VETO_FAQ,
      },
    ],
  },

  disney: {
    sections: [
      {
        id: "roleta",
        heading: "Uma roleta de filmes da Disney já preenchida",
        paras: [
          `Esta roleta de filmes da Disney sorteia um filme aleatório entre ${n(disney.total)} títulos da Disney, Pixar, Marvel Studios e Lucasfilm. Escolha uma coleção, uma década ou uma classificação indicativa, clique em “Jogar os dados” e deixe os amigos aceitarem ou descartarem.`,
          `Em muitas roletas, você digita cada título antes de girar. Aqui a lista já vem pronta: ${n(disneyCount("Disney animation"))} animações da Disney, ${n(disneyCount("Live action"))} filmes com atores reais, ${n(disneyCount("Pixar"))} da Pixar, ${n(disneyCount("Marvel Studios"))} da Marvel Studios e ${n(disneyCount("Star Wars"))} de Star Wars.`,
        ],
      },
      {
        id: "filtros",
        heading: "Coleção, década e classificação",
        paras: [
          "Esta roleta não tem filtro de duração. No lugar do gênero, você escolhe a coleção. Assim dá para sortear só Pixar, só Marvel ou só Star Wars.",
          "Escolha uma década e jogue três vezes para uma maratona temática. Os anos 1990 trazem filmes como Aladdin, O Rei Leão e Mulan. Alguns títulos aparecem duas vezes, como animação e como remake com atores reais, então confira o ano embaixo do título.",
          "Quer mais do que Disney? Use a [roleta de filmes](/pt-br/ferramentas/filme-aleatorio) com todos os estúdios.",
        ],
      },
      {
        id: "em-grupo",
        heading: "Escolham o filme em família",
        paras: [
          "Clique em “Compartilhar” e mande o link para a família ou os amigos. Cada pessoa vê o mesmo filme e pode aceitar ou descartar. Se ninguém se decide, deem um descarte para cada um e fiquem com o primeiro filme que sobrar.",
          "Vai assistir com crianças pequenas? Escolha “Apenas G” na classificação indicativa antes de jogar. “Jogar de novo” mantém o filme atual na lista, “Descartar” tira o filme do sorteio e “Restaurar títulos” traz os descartados de volta.",
        ],
      },
      {
        id: "assistir",
        heading: "Assista junto no Disney+",
        paras: [
          "Família em outra cidade? Abra uma [watch party Disney Plus](/pt-br/disney-plus-watch-party) com o AniDachi no Chrome do computador. Cada casa assiste ao filme com o próprio acesso ao Disney+, e o play, a pausa e os avanços ficam sincronizados.",
          `${PRICE} Um filme inteiro dura mais do que isso, então confira o plano antes da sessão.`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Todos os ${n(disney.total)} filmes da Disney na roleta`,
      intro: "A lista completa por coleção, atualizada em dezembro de 2026. O AniDachi não tem ligação com a Disney.",
    },
    faqHeading: "Perguntas frequentes",
    faq: [
      {
        question: "Qual filme da Disney eu assisto?",
        answer:
          "Escolha uma coleção ou uma década e jogue os dados. Se o grupo não se decide, dê um descarte para cada pessoa e fiquem com o primeiro filme que sobrar.",
      },
      {
        question: "Dá para sortear só filmes da Pixar ou da Marvel?",
        answer: `Sim. Na coleção, escolha Pixar (${n(disneyCount("Pixar"))} filmes), Marvel Studios (${n(disneyCount("Marvel Studios"))}) ou Star Wars (${n(disneyCount("Star Wars"))}).`,
      },
      {
        question: "Todos esses filmes estão no Disney+?",
        answer:
          "Não acompanhamos os catálogos, então não dá para garantir. O catálogo também muda de país para país. Procure o título no Disney+ antes de chamar o pessoal.",
      },
      {
        question: "Dá para escolher um filme para crianças pequenas?",
        answer: `Sim. Na classificação indicativa, escolha “Apenas G” para sortear entre ${n(disney.ratedG)} filmes. ${n(disney.unrated)} filmes da lista não têm classificação dos EUA e ficam ocultos enquanto um filtro de classificação está ligado.`,
      },
      {
        question: "Como meus amigos descartam um filme?",
        answer: VETO_FAQ,
      },
    ],
  },
};
