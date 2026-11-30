import type { Language } from "../i18n/I18nContext";
import type { HelpSection } from "../components/HelpButton";

export const workshopTerms: Record<
  Language,
  { title: string; intro: string; sections: HelpSection[] }
> = {
  es: {
    title: "Nombres de taller",
    intro:
      "Una pieza o herramienta puede tener varios nombres según el país. Aquí encontrarás nombres comunes y qué significan.",
    sections: [
      {
        title: "Calibrador / pie de rey / vernier",
        body: "Herramienta para medir diámetros, espesores y profundidades. Estos nombres suelen referirse a la misma herramienta; también hay versiones con reloj o pantalla digital.",
      },
      {
        title: "Eje / flecha / árbol",
        body: "Pieza que sostiene elementos que giran o transmite movimiento. En Colombia es común decir eje y en México, flecha. También se usa árbol para piezas que transmiten giro. Aquí no significa el eje geométrico: esa es la línea imaginaria que pasa por el centro.",
      },
      {
        title: "Engranaje / rueda dentada",
        body: "Rueda con dientes que encajan con los de otra pieza para transmitir movimiento. En algunos talleres también se dice piñón; ese nombre suele usarse para la rueda más pequeña del conjunto.",
      },
      {
        title: "Agujero / orificio / perforación",
        body: "Abertura en una pieza. Al calcular la distancia entre agujeros, usamos sus centros, no sus bordes.",
      },
      {
        title: "Plato divisor / disco de agujeros",
        body: "Disco con círculos de agujeros que sirve para repartir el giro de la manivela del divisor en partes iguales. No es el plato de sujeción del torno.",
      },
      {
        title: "Husillo de mesa / tornillo de avance",
        body: "Tornillo que mueve la mesa al girar. No lo confundas con el husillo que hace girar la herramienta.",
      },
    ],
  },
  en: {
    title: "Workshop names",
    intro:
      "Parts and tools can have different names. These short explanations help you recognize them.",
    sections: [
      {
        title: "Caliper / vernier caliper",
        body: "A tool for measuring diameters, thicknesses and depths. Calipers may have a vernier scale, a dial or a digital screen.",
      },
      {
        title: "Shaft / arbor",
        body: "A shaft supports rotating parts or transmits rotation. An arbor often holds a tool or workpiece. In Spanish, eje and the Mexican term flecha can refer to a shaft. An axis is the imaginary centerline, rather than the physical part.",
      },
      {
        title: "Gear / toothed wheel / pinion",
        body: "A wheel whose teeth engage another part to transmit motion. Pinion usually means the smaller gear in a pair.",
      },
      {
        title: "Hole / bore",
        body: "An opening in a part. Hole spacing here is measured between centers, rather than edges.",
      },
      {
        title: "Index plate / dividing plate",
        body: "A disc with circles of holes used to divide crank rotation into equal steps. It is different from a lathe chuck.",
      },
      {
        title: "Table leadscrew / feed screw",
        body: "A screw that moves the table when it turns. It is different from the spindle that rotates the cutting tool.",
      },
    ],
  },
  pt: {
    title: "Nomes usados na oficina",
    intro:
      "Uma peça ou ferramenta pode ter mais de um nome. Veja o que cada nome quer dizer.",
    sections: [
      {
        title: "Paquímetro / calibre",
        body: "Ferramenta para medir diâmetros, espessuras e profundidades. Pode ter escala, relógio ou tela digital. Em espanhol, também é chamada de calibrador, pie de rey ou vernier.",
      },
      {
        title: "Eixo / árvore",
        body: "Peça que apoia partes que giram ou transmite o giro. Árvore também é usado para peças que transmitem rotação. Em espanhol, você pode ouvir eje ou flecha. A linha central imaginária da peça também pode ser chamada de eixo; ela não é uma peça física.",
      },
      {
        title: "Engrenagem / roda dentada / pinhão",
        body: "Roda com dentes que se encaixam em outra peça para transmitir movimento. Pinhão costuma ser a engrenagem menor de um par.",
      },
      {
        title: "Furo / orifício",
        body: "Abertura feita em uma peça. Nos cálculos de distância entre furos, medimos de centro a centro, e não pelas bordas.",
      },
      {
        title: "Disco divisor / disco de furos",
        body: "Disco com círculos de furos para dividir as voltas da manivela em partes iguais. Não é a placa que prende a peça no torno.",
      },
      {
        title: "Fuso da mesa / parafuso de avanço",
        body: "Parafuso que faz a mesa andar quando gira. Não confunda com o eixo que gira a ferramenta.",
      },
    ],
  },
};
