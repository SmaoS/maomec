import type { HelpSection } from "../components/HelpButton";

type Help = { title: string; intro: string; sections: HelpSection[] };
const help = (
  title: string,
  intro: string,
  rows: [string, string][],
): Help => ({
  title,
  intro,
  sections: rows.map(([title, body]) => ({ title, body })),
});

export const circlesHelpPt = {
  module: help(
    "Módulo da engrenagem",
    "Descubra o tamanho dos dentes da engrenagem.",
    [
      [
        "Diâmetro de trabalho (primitivo)",
        "É o diâmetro de um círculo imaginário usado para calcular como os dentes se encaixam. Procure essa medida no desenho da peça. Não é o diâmetro medido por fora.",
      ],
      ["Número de dentes", "Conte todos os dentes ao redor da engrenagem."],
      [
        "Resultado",
        "O módulo indica o tamanho do dente em milímetros. Engrenagens que trabalham juntas precisam ter o mesmo módulo.",
      ],
    ],
  ),
  pitchDiameter: help(
    "Diâmetro de trabalho (primitivo)",
    "Calcule o diâmetro do círculo imaginário onde os dentes trabalham juntos.",
    [
      [
        "Módulo",
        "É a medida que indica o tamanho do dente, em milímetros. Use o mesmo módulo nas engrenagens que trabalham juntas.",
      ],
      ["Número de dentes", "É o total de dentes que a engrenagem terá."],
      [
        "Resultado",
        "Esta medida serve para calcular engrenagens e a distância entre seus centros. Não é o diâmetro por fora que você mede com um paquímetro, também chamado de calibre em alguns lugares.",
      ],
    ],
  ),
  outside: help(
    "Diâmetro por fora",
    "Calcule a medida de uma ponta de dente até a ponta do lado oposto.",
    [
      ["Módulo", "Indica o tamanho dos dentes em milímetros."],
      ["Número de dentes", "É a quantidade total de dentes da engrenagem."],
      [
        "Na oficina",
        "Use o resultado para preparar o disco antes de cortar os dentes. Engrenagens especiais podem precisar de ajustes no cálculo.",
      ],
    ],
  ),
  pitch: help(
    "Passo circular",
    "É a distância entre pontos iguais de dois dentes vizinhos, medida ao longo do círculo de trabalho.",
    [
      ["Módulo", "Informe o tamanho do dente em milímetros."],
      [
        "Resultado",
        "A distância acompanha a curva do círculo. Não é a distância em linha reta entre as pontas dos dentes.",
      ],
    ],
  ),
  fromPitch: help(
    "Módulo a partir do passo",
    "Descubra o módulo quando você já sabe o passo circular.",
    [
      [
        "Passo circular",
        "É a distância, acompanhando o círculo de trabalho, entre pontos iguais de dois dentes vizinhos.",
      ],
      ["Resultado", "O resultado é o módulo da engrenagem em milímetros."],
    ],
  ),
  divider: help(
    "Cabeçote divisor",
    "Veja quanto girar a manivela para dividir a peça em partes iguais: dentes, canais, estrias ou faces.",
    [
      [
        "Relação do divisor",
        "É o número de voltas da manivela para a peça dar uma volta completa. Em um divisor 40:1, são 40 voltas da manivela para uma volta da peça.",
      ],
      [
        "Quantidade de partes iguais",
        "Por exemplo, informe 24 se quiser fazer 24 dentes.",
      ],
      [
        "Como ler",
        "“1 volta + 10 furos no círculo de 15” significa uma volta inteira e mais 10 espaços no círculo de 15 furos. Não conte o furo de partida. Gire sempre no mesmo sentido para evitar a folga do mecanismo.",
      ],
    ],
  ),
  cutter: help(
    "Escolher fresa para engrenagem",
    "Encontre o número da ferramenta no jogo tradicional de oito fresas para engrenagens.",
    [
      [
        "Número de dentes",
        "Informe um número inteiro. O jogo tradicional atende de 12 dentes até cremalheira, que é uma barra com dentes.",
      ],
      [
        "Módulo",
        "O tamanho do dente deve ser igual ao módulo marcado na fresa. O número da fresa depende da quantidade de dentes.",
      ],
      [
        "Confira",
        "O ângulo de pressão marcado na fresa também precisa ser igual ao do desenho da engrenagem.",
      ],
    ],
  ),
} satisfies Record<string, Help>;

export const angularDividerHelpPt = help(
  "Divisão por ângulos",
  "Veja em qual ângulo fazer cada corte ao redor da peça.",
  [
    [
      "Quantidade de partes iguais",
      "Informe o total de dentes, canais, furos ou faces que quer distribuir em uma volta completa.",
    ],
    [
      "Ângulo de início",
      "Deixe em branco para começar em 0°. Para começar em 5°, informe 5.",
    ],
    [
      "Ângulo entre posições",
      "É quanto avançar de uma posição para a próxima. A lista mostra a posição de cada corte a partir do zero da mesa ou do cabeçote.",
    ],
  ],
);
export const coneHelpPt = help(
  "Ângulos de cone",
  "Calcule a inclinação de um cone usando as medidas das duas pontas e o comprimento.",
  [
    ["Diâmetro maior (D)", "Meça a parte mais larga do cone."],
    [
      "Diâmetro menor (d)",
      "Meça a parte mais estreita. O valor precisa ser menor que o diâmetro maior.",
    ],
    [
      "Comprimento (L)",
      "Meça a distância entre os locais onde mediu os dois diâmetros, acompanhando a linha central da peça. Não meça pela superfície inclinada.",
    ],
    [
      "Metade do ângulo e ângulo total",
      "A metade do ângulo é a inclinação de um lado em relação à linha central. Costuma ser usada para ajustar o carro superior do torno. O ângulo total é a abertura entre os dois lados do cone.",
    ],
  ],
);
export const chordHelpPt = help(
  "Distância entre furos (corda)",
  "Calcule a distância em linha reta entre os centros de dois furos vizinhos distribuídos igualmente em um círculo.",
  [
    [
      "Quantidade de furos",
      "Informe o total de furos que quer fazer ao redor do círculo.",
    ],
    [
      "Diâmetro do círculo dos furos",
      "É o diâmetro do círculo imaginário que passa pelo centro de todos os furos. Não é o diâmetro da peça nem o tamanho de cada furo.",
    ],
    [
      "Resultado",
      "É a distância de centro a centro entre dois furos vizinhos. Essa distância também se chama corda. Você pode conferir a marcação com um paquímetro (calibre).",
    ],
  ],
);
export const converterHelpPt = {
  mm: help(
    "Milímetros para polegadas",
    "Converta milímetros para polegadas em decimal e milésimos de polegada.",
    [
      [
        "Milímetros",
        "Digite a medida. Você pode usar ponto ou vírgula para separar as casas decimais.",
      ],
      [
        "Como ler",
        "Uma polegada tem 25,4 mm ou 1000 milésimos. Assim, 25,4 mm equivalem a 1 polegada ou 1000 milésimos de polegada.",
      ],
    ],
  ),
  thou: help(
    "Milésimos para milímetros",
    "Converta milésimos de polegada para milímetros.",
    [
      [
        "Milésimos de polegada",
        "Cada milésimo é uma das mil partes de uma polegada. Por exemplo, 500 milésimos são meia polegada.",
      ],
      [
        "Resultado",
        "Veja a mesma medida em milímetros e em polegadas com casas decimais.",
      ],
    ],
  ),
  fraction: help(
    "Decimal para fração",
    "Encontre a fração de polegada mais próxima do número digitado.",
    [
      [
        "Polegadas em decimal",
        "Digite a medida em polegadas. Por exemplo: 0,625.",
      ],
      [
        "Fração e diferença",
        "A aproximação vai até 1/128 de polegada. A diferença mostra quanto a fração se afasta da medida original. Quanto mais perto de zero, melhor.",
      ],
    ],
  ),
} satisfies Record<string, Help>;
export const toolsHelpPt = {
  metricThread: help(
    "Rosca em milímetros",
    "Compare o passo de uma rosca em milímetros com fios por polegada (TPI).",
    [
      [
        "Diâmetro indicado da rosca",
        "Em M10 × 1,5, o diâmetro indicado é 10 mm. Não é a medida no fundo dos filetes da rosca.",
      ],
      [
        "Passo",
        "É a distância entre duas pontas vizinhas da rosca, medida na direção do comprimento do parafuso. Em M10 × 1,5, informe 1,5 mm.",
      ],
      [
        "Como ler",
        "Voltas por mm indica quantos filetes cabem em um milímetro. O TPI aproximado serve para comparar passos. Isso não torna a rosca compatível com uma rosca em polegadas.",
      ],
    ],
  ),
  imperialThread: help(
    "Rosca em polegadas",
    "Calcule a distância entre os filetes usando a quantidade de fios por polegada.",
    [
      [
        "Diâmetro",
        "Digite o diâmetro em polegadas com casas decimais. Para meia polegada (1/2), digite 0,5.",
      ],
      [
        "Fios por polegada (TPI)",
        "É quantas pontas de filete cabem em uma polegada. Quanto maior o TPI, menor a distância entre os filetes.",
      ],
      [
        "Resultado",
        "O passo é a distância entre dois filetes vizinhos. Converter a medida não garante que duas roscas se encaixem: o padrão e o formato também precisam combinar.",
      ],
    ],
  ),
  rpm: help(
    "Calcular rotação",
    "Descubra quantas voltas por minuto usar a partir do diâmetro e da velocidade de corte.",
    [
      [
        "Velocidade de corte (Vc)",
        "É a velocidade da superfície no ponto de corte, em metros por minuto. Consulte o valor recomendado pelo fabricante para a ferramenta e o material.",
      ],
      [
        "Diâmetro",
        "No torno, informe o diâmetro da peça no local do corte. Ao fresar ou furar, informe o diâmetro da ferramenta. Use milímetros.",
      ],
      [
        "Ao usar o resultado",
        "O valor é calculado. Escolha uma rotação disponível na máquina e respeite os limites da máquina, da fixação, da ferramenta e do material.",
      ],
    ],
  ),
  cuttingSpeed: help(
    "Calcular velocidade de corte",
    "Calcule a velocidade no ponto de corte usando a rotação e o diâmetro.",
    [
      [
        "Voltas por minuto (RPM)",
        "É quantas voltas completas a peça ou a ferramenta dá em um minuto.",
      ],
      [
        "Diâmetro",
        "Informe o diâmetro no local do corte, em milímetros. Se esse diâmetro mudar, a velocidade de corte também muda.",
      ],
      [
        "Resultado",
        "O valor aparece em metros por minuto (m/min). Compare com o recomendado pelo fabricante para evitar desgaste, calor excessivo ou quebra.",
      ],
    ],
  ),
  feed: help(
    "Avanço da mesa",
    "Calcule quanto a mesa deve andar por minuto para manter o avanço de cada dente.",
    [
      [
        "Avanço por dente (fz)",
        "É quanto a ferramenta avança a cada dente que corta, em mm por dente. Use a recomendação para a ferramenta, o material e a firmeza da montagem.",
      ],
      [
        "Dentes da ferramenta",
        "Informe apenas os dentes ou arestas que participam do corte. Não use a quantidade de dentes da engrenagem que está sendo feita.",
      ],
      [
        "Rotação e resultado",
        "Informe a rotação da ferramenta em RPM. O resultado é o avanço da mesa ou do movimento programado, em milímetros por minuto.",
      ],
    ],
  ),
  triangle: help(
    "Triângulo com um canto de 90°",
    "Calcule o lado que falta e um dos ângulos menores do triângulo.",
    [
      [
        "O que preencher",
        "Digite dois lados e deixe o terceiro em branco. Os dois lados menores formam o canto de 90°. O maior fica em frente a esse canto e se chama hipotenusa.",
      ],
      [
        "Lado em frente e lado junto",
        "O lado oposto fica em frente ao ângulo calculado. O lado adjacente encosta nele. Se trocar esses dois lados, o resultado será o outro ângulo menor.",
      ],
      [
        "Resultado",
        "O ângulo fica entre o lado adjacente e o lado maior. Use a mesma unidade para os três lados.",
      ],
    ],
  ),
} satisfies Record<string, Help>;
