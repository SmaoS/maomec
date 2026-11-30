import { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Svg, { Line, Path, Rect, Text as SvgText } from "react-native-svg";
import {
  CalculatorCard,
  FormulaCard,
  NumericInput,
  Screen,
} from "../src/components";
import { useTheme } from "../src/theme/ThemeContext";
import { useI18n } from "../src/i18n/I18nContext";
import {
  findGearTrains,
  helicalGear,
  helixGeometry,
  parseGears,
} from "../src/domain/helical";
import { GEAR_CUTTER_RANGES } from "../src/constants/gearCutterRanges";
import { parseLocalizedNumber } from "../src/utils/input";
import {
  loadMillProfiles,
  MillProfile,
  storeMillProfile,
} from "../src/storage/millProfiles";
import { saveHistory } from "../src/storage/preferences";

const empty: MillProfile = {
  name: "",
  ratio: "",
  screw: "",
  unit: "mm",
  gears: "",
  plates: "",
};
export default function Helical() {
  const { colors } = useTheme();
  const { language } = useI18n();
  const l = (es: string, en: string, pt: string) => ({ es, en, pt })[language];
  const [step, setStep] = useState(0);
  const [machine, setMachine] = useState<MillProfile>(empty);
  const [profiles, setProfiles] = useState<MillProfile[]>([]);
  const [kind, setKind] = useState<"gear" | "groove">("gear");
  const [module, setModule] = useState("");
  const [count, setCount] = useState("");
  const [diameter, setDiameter] = useState("");
  const [angle, setAngle] = useState("");
  const [pressure, setPressure] = useState("20");
  const [hand, setHand] = useState<"right" | "left">("right");
  const [selected, setSelected] = useState(0);
  const [checks, setChecks] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [example, setExample] = useState(false);
  const [attempted, setAttempted] = useState(false);
  useEffect(() => {
    void loadMillProfiles()
      .then(setProfiles)
      .catch(() =>
        setMessage(
          l(
            "No se pudieron cargar los perfiles.",
            "Could not load profiles.",
            "Não foi possível carregar as máquinas salvas.",
          ),
        ),
      );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const resetReview = () => {
    setSelected(0);
    setChecks([]);
    setMessage("");
    setAttempted(false);
  };
  const n = (v: string) => parseLocalizedNumber(v) ?? NaN;
  const f = (v: number, digits = 4) =>
    v.toLocaleString({ es: "es-CO", en: "en-US", pt: "pt-BR" }[language], {
      maximumFractionDigits: digits,
    });
  const update = (key: keyof MillProfile, value: string) => {
    resetReview();
    setMachine((m) => ({ ...m, [key]: value }));
    setExample(false);
  };
  const machineData = useMemo(() => {
    try {
      const ratio = n(machine.ratio),
        screwInput = n(machine.screw);
      if (!(ratio > 0) || !(screwInput > 0)) throw Error("machine");
      const screw = machine.unit === "tpi" ? 25.4 / screwInput : screwInput;
      const gears = parseGears(machine.gears);
      const plates = machine.plates.trim()
        ? machine.plates
            .trim()
            .split(/[\s,;]+/)
            .map(Number)
        : [];
      if (plates.some((p) => !Number.isSafeInteger(p) || p < 2 || p > 1000))
        throw Error("plates");
      return { ratio, screw, gears, plates };
    } catch {
      return null;
    }
  }, [machine]);
  const result = useMemo(() => {
    if (!machineData) return null;
    try {
      const beta = n(angle),
        z = n(count),
        mn = n(module);
      if (!Number.isInteger(z) || z < (kind === "gear" ? 12 : 1)) return null;
      if (kind === "gear" && (!(n(pressure) > 0) || n(pressure) >= 45))
        return null;
      const geometry =
        kind === "gear"
          ? helicalGear(mn, z, beta)
          : helixGeometry(n(diameter), beta);
      const gear = kind === "gear" ? helicalGear(mn, z, beta) : null;
      const trains = findGearTrains(
        machineData.gears,
        machineData.screw,
        machineData.ratio,
        geometry.diameter,
        beta,
      );
      const turns = machineData.ratio / z,
        full = Math.floor(turns),
        fraction = turns - full;
      const divisions = machineData.plates
        .filter((p) => Math.abs(fraction * p - Math.round(fraction * p)) < 1e-8)
        .map((p) => ({ circle: p, holes: Math.round(fraction * p) }));
      // Conservative whole equivalent tooth count; always confirm the maker's printed range.
      const cutter = gear
        ? GEAR_CUTTER_RANGES.find(
            (r) =>
              Math.floor(gear.virtualTeeth) >= r.minTeeth &&
              (r.maxTeeth === null ||
                Math.floor(gear.virtualTeeth) <= r.maxTeeth),
          )
        : null;
      return {
        ...geometry,
        gear,
        trains,
        full,
        fraction,
        divisions,
        turns,
        cutter,
        targetRatio: (machineData.ratio * machineData.screw) / geometry.lead,
      };
    } catch {
      return null;
    }
  }, [machineData, kind, module, count, diameter, angle, pressure]);
  const train = result?.trains[selected];
  const text = (s: string) => (
    <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 22 }}>
      {s}
    </Text>
  );
  const title = (s: string) => (
    <Text style={{ color: colors.text, fontSize: 19, fontWeight: "800" }}>
      {s}
    </Text>
  );
  const button = (label: string, action: () => void, active = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={action}
      style={{
        minHeight: 46,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: active ? colors.primary : colors.surface,
      }}
    >
      <Text
        style={{ color: active ? "#fff" : colors.primary, fontWeight: "700" }}
      >
        {label}
      </Text>
    </Pressable>
  );
  const field = (
    label: string,
    value: string,
    change: (s: string) => void,
    help: string,
    unit?: string,
  ) => (
    <View style={{ gap: 4 }}>
      <NumericInput
        label={label}
        value={value}
        onChangeText={(value) => {
          resetReview();
          change(value);
        }}
        unit={unit}
        accessibilityHint={help}
      />
      {text(help)}
    </View>
  );
  const plain = (
    label: string,
    value: string,
    change: (s: string) => void,
    help: string,
  ) => (
    <View style={{ gap: 6 }}>
      <Text style={{ color: colors.text, fontWeight: "600" }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={help}
        value={value}
        onChangeText={(value) => {
          resetReview();
          change(value);
        }}
        style={{
          color: colors.text,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 10,
          padding: 12,
          minHeight: 48,
        }}
      />
      {text(help)}
    </View>
  );
  const steps = [
    l("Máquina", "Machine", "Máquina"),
    l("Pieza", "Workpiece", "Peça"),
    l("Configuración", "Setup", "Ajustes"),
    l("Verificación", "Verification", "Conferência"),
  ];
  const checklist = [
    l(
      "Confirmé en el manual la transmisión desde el husillo a la entrada del divisor y su relación efectiva.",
      "I checked the manual for the leadscrew-to-head input transmission and effective ratio.",
      "Conferi no manual como o fuso da mesa se liga à entrada do divisor e qual é a relação de voltas.",
    ),
    l(
      "Comprobé fijaciones, espacio del tren, engrane, lubricación y holguras con la máquina aislada.",
      "With power isolated, I checked fastening, train clearance, mesh, lubrication and backlash.",
      "Com a máquina desligada e sem energia, conferi as fixações, o espaço das engrenagens, o encaixe dos dentes, a lubrificação e as folgas.",
    ),
    l(
      "Moví manualmente según el manual: el avance produce el giro y la mano solicitados, sin interferencias.",
      "Following the manual, I moved the mechanism by hand: travel produces the required rotation and hand without interference.",
      "Movi o mecanismo à mão, seguindo o manual. O avanço faz a peça girar para o lado desejado, sem bater ou prender.",
    ),
    l(
      "Verifiqué el giro de la pieza para un avance medido, y ajusté la mesa al ángulo real del tren.",
      "I verified work rotation over a measured travel, and set the table to the actual train angle.",
      "Medi o giro da peça para um avanço conhecido e ajustei a mesa ao ângulo real das engrenagens montadas.",
    ),
    l(
      "Realicé y medí una pasada de prueba; el resultado cumple la tolerancia del plano.",
      "I made and measured a trial pass; the result meets the drawing tolerance.",
      "Fiz um corte de teste e medi a peça. A diferença está dentro do limite permitido no desenho.",
    ),
  ];
  return (
    <Screen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 32, gap: 8 }}
      >
        {text(
          l(
            "Para fresado horizontal con fresa de disco, mesa orientable y divisor universal sincronizado. La transmisión se calcula desde el husillo de mesa a la entrada del sinfín del divisor, sin reducciones adicionales.",
            "For horizontal disc milling with a swivelling table and synchronized universal dividing head. Transmission is calculated from the table leadscrew to the head worm input, with no additional reductions.",
            "Para fresadora horizontal com fresa de disco, mesa que pode ser inclinada e divisor universal ligado ao movimento da mesa. O cálculo considera a ligação do fuso da mesa à entrada do parafuso sem-fim do divisor, sem outras reduções no caminho.",
          ),
        )}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {steps.map((s, i) => (
            <View key={s}>
              {button(
                `${i + 1}. ${s}`,
                () => {
                  if (i < 2 || result) setStep(i);
                  else {
                    setAttempted(true);
                    setMessage(
                      l(
                        "Completa máquina y pieza para continuar.",
                        "Complete machine and workpiece to continue.",
                        "Preencha os dados da máquina e da peça para continuar.",
                      ),
                    );
                  }
                },
                step === i,
              )}
            </View>
          ))}
        </View>
        {step === 0 && (
          <CalculatorCard>
            {title(
              l(
                "1. Conoce tu fresadora",
                "1. Know your mill",
                "1. Conheça sua fresadora",
              ),
            )}
            {profiles.length > 0 &&
              text(
                l(
                  "Selecciona un perfil guardado para cargar sus datos; revisa que las ruedas y los platos sigan disponibles.",
                  "Select a saved profile to load its data; check that its wheels and plates are still available.",
                  "Escolha uma máquina salva para carregar os dados. Confira se as engrenagens e os discos de furos ainda estão disponíveis.",
                ),
              )}
            {profiles.map((p) => (
              <View key={p.name}>
                {button(p.name, () => {
                  resetReview();
                  setMachine(p);
                  setExample(false);
                })}
              </View>
            ))}
            {plain(
              l("Nombre de la máquina", "Machine name", "Nome da máquina"),
              machine.name,
              (s) => update("name", s),
              l(
                "Opcional para calcular; obligatorio para guardar. Usa un nombre reconocible, por ejemplo «Universal del taller». Guarda hasta 10 perfiles en este dispositivo; guardar el mismo nombre sustituye sus datos.",
                "Optional for calculations; required to save. Use a recognizable name, such as “Workshop universal mill”. Save up to 10 profiles on this device; saving the same name replaces its data.",
                "Você pode calcular sem nome, mas precisa dele para salvar. Use um nome fácil de reconhecer, como “Fresadora da oficina”. Cabem até 10 máquinas neste aparelho. Salvar com o mesmo nome substitui os dados anteriores.",
              ),
            )}
            {field(
              l(
                "Relación efectiva del divisor",
                "Effective dividing head ratio",
                "Relação de voltas do divisor",
              ),
              machine.ratio,
              (s) => update("ratio", s),
              l(
                "Vueltas de la entrada por una vuelta de pieza. Ejemplo: 40 para 40:1. Confirma el acoplamiento en el manual.",
                "Input turns per work revolution. Example: 40 for 40:1. Confirm the coupling in the manual.",
                "Voltas da entrada para uma volta da peça. Exemplo: digite 40 para uma relação 40:1. Confira a ligação no manual.",
              ),
              ":1",
            )}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {button(
                l("mm/vuelta", "mm/rev", "mm/volta"),
                () => {
                  update("unit", "mm");
                  update("screw", "");
                },
                machine.unit === "mm",
              )}
              {button(
                "TPI",
                () => {
                  update("unit", "tpi");
                  update("screw", "");
                },
                machine.unit === "tpi",
              )}
            </View>
            {text(
              l(
                "Elige cómo está especificado el husillo: mm/vuelta es el recorrido por giro; TPI son hilos por pulgada, no milímetros. Por ejemplo, 4 TPI de una entrada equivalen a 6,35 mm/vuelta. Cambiar la unidad vacía el valor para que lo introduzcas de nuevo.",
                "Choose the leadscrew specification: mm/rev is travel per turn; TPI is threads per inch. For example, a single-start 4 TPI screw travels 6.35 mm/rev. Changing units clears the value for re-entry.",
                "Escolha como o fuso é medido: mm/volta é quanto a mesa anda a cada giro; TPI é fios por polegada. Por exemplo, um fuso de uma entrada com 4 TPI anda 6,35 mm por volta. Ao trocar a unidade, preencha o valor novamente.",
              ),
            )}
            {field(
              l(
                "Avance del husillo de mesa",
                "Table leadscrew lead",
                "Avanço do fuso da mesa",
              ),
              machine.screw,
              (s) => update("screw", s),
              l(
                "Mide el recorrido de la mesa por una vuelta completa del husillo. TPI solo para husillos de una entrada; con varias entradas usa mm/vuelta.",
                "Measure table travel per full leadscrew revolution. TPI is for single-start screws; use mm/rev for multiple starts.",
                "Meça quanto a mesa anda quando o fuso dá uma volta completa. Use TPI apenas para fusos de uma entrada. Para várias entradas, use mm/volta.",
              ),
              machine.unit === "mm" ? "mm/rev" : "TPI",
            )}
            {plain(
              l(
                "Ruedas disponibles: número de dientes",
                "Available wheels: tooth counts",
                "Engrenagens disponíveis: número de dentes",
              ),
              machine.gears,
              (s) => update("gears", s),
              l(
                "Separa con espacios: 24 28 32 40 48. Repite un número solo si tienes dos ruedas iguales. De 2 a 32 ruedas, entre 10 y 200 dientes.",
                "Separate with spaces: 24 28 32 40 48. Repeat a count only if you own duplicate wheels. 2–32 wheels, 10–200 teeth.",
                "Separe os números com espaços: 24 28 32 40 48. Repita um número só se tiver duas engrenagens iguais. Informe de 2 a 32 engrenagens, cada uma com 10 a 200 dentes.",
              ),
            )}
            {plain(
              l(
                "Círculos de agujeros de tus platos (opcional)",
                "Plate hole circles (optional)",
                "Círculos de furos dos discos (opcional)",
              ),
              machine.plates,
              (s) => update("plates", s),
              l(
                "Ejemplo: 15 16 17 18 19 20. Escribe el total de agujeros de cada círculo, no el número de plato. Usa únicamente los círculos que tienes. Si lo dejas vacío se calcula el giro de manivela, pero no se propone un círculo para la fracción de vuelta.",
                "Example: 15 16 17 18 19 20. Enter each circle’s total hole count, not the plate number. Use only circles you own. If blank, crank turns are calculated but no circle is suggested for fractional turns.",
                "Exemplo: 15 16 17 18 19 20. Informe quantos furos há em cada círculo, e não o número do disco. Use apenas os círculos que você tem. Se deixar em branco, calculamos as voltas da manivela, mas não indicamos um círculo para a parte de volta que faltar.",
              ),
            )}
            {button(
              l(
                "Guardar mi fresadora",
                "Save my mill",
                "Salvar minha fresadora",
              ),
              () => {
                if (!machineData || !machine.name.trim() || example) {
                  setMessage(
                    l(
                      "Completa los datos reales y el nombre de tu máquina.",
                      "Enter real machine data and a name.",
                      "Preencha os dados reais e o nome da máquina.",
                    ),
                  );
                  return;
                }
                void storeMillProfile({ ...machine, name: machine.name.trim() })
                  .then((p) => {
                    setProfiles(p);
                    setMessage(
                      l(
                        "Fresadora guardada.",
                        "Mill saved.",
                        "Fresadora salva.",
                      ),
                    );
                  })
                  .catch(() =>
                    setMessage(
                      l(
                        "No se pudo guardar.",
                        "Could not save.",
                        "Não foi possível salvar.",
                      ),
                    ),
                  );
              },
            )}
            {button(
              l(
                "Cargar ejemplo educativo",
                "Load learning example",
                "Carregar exemplo para aprender",
              ),
              () => {
                resetReview();
                setHand("right");
                setMachine({
                  name: "",
                  ratio: "40",
                  screw: "5",
                  unit: "mm",
                  gears: "24 28 32 40 40 48 56 64 72 80",
                  plates: "15 16 17 18 19 20",
                });
                setModule("2");
                setCount("30");
                setAngle("30");
                setPressure("20");
                setDiameter("60");
                setKind("gear");
                setExample(true);
                setStep(1);
              },
            )}
          </CalculatorCard>
        )}
        {step === 1 && (
          <CalculatorCard>
            {title(
              l(
                "2. Define la pieza",
                "2. Define the workpiece",
                "2. Defina a peça",
              ),
            )}
            <View style={{ gap: 8 }}>
              {button(
                l(
                  "Engranaje helicoidal",
                  "Helical gear",
                  "Engrenagem com dentes inclinados",
                ),
                () => {
                  resetReview();
                  setKind("gear");
                },
                kind === "gear",
              )}
              {button(
                l(
                  "Ranuras helicoidales",
                  "Helical grooves",
                  "Canais em hélice",
                ),
                () => {
                  resetReview();
                  setKind("groove");
                },
                kind === "groove",
              )}
            </View>
            {text(
              l(
                "Elige engranaje para dientes exteriores: el cálculo usa el diámetro primitivo obtenido del módulo normal. Elige ranuras para una hélice sobre el diámetro de referencia indicado en el plano.",
                "Choose gear for external teeth: calculations use the pitch diameter obtained from the normal module. Choose grooves for a helix on the drawing’s reference diameter.",
                "Escolha engrenagem para dentes na parte de fora da peça. O cálculo usa o diâmetro de trabalho obtido pelo módulo normal. Escolha canais para uma hélice no diâmetro indicado no desenho.",
              ),
            )}
            {kind === "gear" ? (
              <>
                {text(
                  l(
                    "Engranaje exterior estándar, módulo normal, sin corrección de perfil. No aplica a engranajes interiores, cónicos ni tornillos sinfín.",
                    "Standard external normal-module gear, without profile shift. Not for internal gears, bevel gears or worms.",
                    "Para engrenagem externa padrão, com módulo normal e sem alteração do perfil do dente. Não serve para engrenagens internas, cônicas ou parafusos sem-fim.",
                  ),
                )}
                {field(
                  l("Módulo normal", "Normal module", "Módulo normal"),
                  module,
                  setModule,
                  l(
                    "El módulo normal define el tamaño del diente en la sección perpendicular a la hélice. Introduce un valor positivo en mm del plano o de la marca de la fresa. No lo confundas con el módulo transversal ni con el diámetro de la pieza.",
                    "Normal module defines tooth size in the section perpendicular to the helix. Enter a positive value in mm from the drawing or cutter marking. Do not confuse it with transverse module or work diameter.",
                    "É a medida do tamanho do dente em um corte perpendicular à hélice. Use um valor positivo em mm, conforme o desenho ou a marcação da fresa. Não confunda com o módulo transversal nem com o diâmetro da peça.",
                  ),
                  "mm",
                )}
                {field(
                  l("Número de dientes", "Number of teeth", "Número de dentes"),
                  count,
                  setCount,
                  l(
                    "Cantidad total de dientes alrededor de la pieza, no dientes de la fresa. Número entero, mínimo 12 para esta guía; determina la división entre cortes.",
                    "Total teeth around the workpiece, not cutter teeth. Whole number, at least 12 for this guide; determines indexing between cuts.",
                    "Total de dentes ao redor da peça, e não da ferramenta. Use um número inteiro, no mínimo 12 nesta guia. Esse valor define a divisão entre os cortes.",
                  ),
                )}
                {field(
                  l(
                    "Ángulo de presión normal",
                    "Normal pressure angle",
                    "Ângulo de pressão normal",
                  ),
                  pressure,
                  setPressure,
                  l(
                    "Define la geometría del perfil del diente en la sección normal, no la inclinación de la hélice. Debe coincidir con el plano y la fresa: mayor que 0° y menor que 45°. 20° es solo un valor inicial; no modifica el tren de ruedas calculado.",
                    "Defines the tooth profile geometry in the normal section, not helix inclination. Must match drawing and cutter: above 0° and below 45°. 20° is only a starting value; it does not change the calculated gear train.",
                    "Define o formato do dente no corte perpendicular à hélice. Não é a inclinação da hélice. Deve ser igual ao do desenho e da fresa: maior que 0° e menor que 45°. O valor inicial de 20° precisa ser conferido. Ele não altera a combinação de engrenagens calculada.",
                  ),
                  "°",
                )}
              </>
            ) : (
              <>
                {field(
                  l(
                    "Diámetro donde se define la hélice",
                    "Diameter defining the helix",
                    "Diâmetro usado para definir a hélice",
                  ),
                  diameter,
                  setDiameter,
                  l(
                    "Usa el diámetro de referencia del plano; el ángulo cambia con el diámetro.",
                    "Use the drawing reference diameter; the angle varies with diameter.",
                    "Use o diâmetro de referência do desenho. O ângulo muda conforme o diâmetro.",
                  ),
                  "mm",
                )}
                {field(
                  l(
                    "Número de ranuras",
                    "Number of grooves",
                    "Número de canais",
                  ),
                  count,
                  setCount,
                  l(
                    "Cantidad de ranuras equidistantes alrededor de la pieza. Entero mayor que cero; para una sola hélice escribe 1. Determina la división entre cortes, no el avance de cada hélice.",
                    "Number of equally spaced grooves around the workpiece. Positive whole number; enter 1 for one helix. Determines indexing between cuts, not each helix’s lead.",
                    "Quantidade de canais igualmente espaçados ao redor da peça. Use um número inteiro maior que zero. Para uma única hélice, digite 1. Esse valor define a divisão entre cortes, e não o avanço da hélice.",
                  ),
                )}
              </>
            )}
            {field(
              l(
                "Ángulo de hélice respecto al eje",
                "Helix angle from the axis",
                "Ângulo da hélice em relação à linha central",
              ),
              angle,
              setAngle,
              l(
                "Mayor que 0° y menor que 90°. Si el plano lo mide desde la cara, usa 90° menos ese valor.",
                "Greater than 0° and less than 90°. If measured from the end face, use 90° minus that angle.",
                "Maior que 0° e menor que 90°. Se o desenho medir a partir da face da ponta da peça, use 90° menos esse valor.",
              ),
              "°",
            )}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {button(
                l("Derecha", "Right hand", "Direita"),
                () => {
                  resetReview();
                  setHand("right");
                },
                hand === "right",
              )}
              {button(
                l("Izquierda", "Left hand", "Esquerda"),
                () => {
                  resetReview();
                  setHand("left");
                },
                hand === "left",
              )}
            </View>
            {text(
              l(
                "La mano indica hacia qué lado se enrolla la hélice; no es el sentido de giro de la fresa. Elígela según el plano. No cambia la relación calculada: el sentido se obtiene con el montaje del tren y se comprueba a mano.",
                "Hand describes how the helix winds, not cutter rotation. Choose it from the drawing. It does not change the calculated ratio: direction comes from the train arrangement and must be checked by hand.",
                "O sentido indica para qual lado a hélice se enrola. Não é o giro da fresa. Siga o desenho. A relação calculada não muda: o sentido depende da montagem das engrenagens e precisa ser conferido à mão.",
              ),
            )}
            <Svg
              width="100%"
              height={150}
              viewBox="0 0 300 150"
              accessibilityLabel={l(
                "Esquema del ángulo desde el eje, no a escala",
                "Angle from the axis diagram, not to scale",
                "Desenho do ângulo a partir da linha central, sem escala",
              )}
            >
              <Rect
                x="20"
                y="20"
                width="260"
                height="80"
                rx="18"
                fill="none"
                stroke={colors.textSecondary}
              />
              <Line
                x1="20"
                y1="60"
                x2="280"
                y2="60"
                stroke={colors.textSecondary}
                strokeDasharray="6 4"
              />
              <Path
                d={
                  hand === "right"
                    ? "M50 100 L190 20 M120 100 L260 20"
                    : "M50 20 L190 100 M120 20 L260 100"
                }
                stroke={colors.primary}
                strokeWidth="3"
              />
              <SvgText x="25" y="125" fill={colors.text} fontSize="13">
                {l(
                  "β: ángulo entre el diente y el eje →",
                  "β: angle between tooth and axis →",
                  "β: ângulo entre o dente e a linha central →",
                )}
              </SvgText>
            </Svg>
            {text(
              l(
                "Esquema orientativo. Reconoce la mano como una rosca: la derecha avanza al girarla en sentido horario vista desde el extremo de accionamiento; confirma en la pieza o plano.",
                "Illustrative diagram. Identify hand like a screw: right hand advances when turned clockwise viewed from the driving end; confirm against the part or drawing.",
                "Desenho apenas para orientação. Pense em uma rosca: a direita avança ao girar no sentido horário, olhando pela ponta de acionamento. Confira na peça ou no desenho.",
              ),
            )}
          </CalculatorCard>
        )}
        {step === 2 && result && train && (
          <>
            <CalculatorCard>
              {title(
                l(
                  "3. Configura la transmisión",
                  "3. Set the transmission",
                  "3. Monte a transmissão",
                ),
              )}
              {text(
                `${l("Avance objetivo por vuelta de pieza", "Target lead per work revolution", "Avanço desejado por volta da peça")}: ${f(result.lead)} mm`,
              )}
              {text(
                l(
                  "El avance de hélice L es el recorrido longitudinal para una vuelta completa de la pieza; no es el avance de corte por minuto. En varias ranuras, tampoco es la distancia axial entre ranuras contiguas.",
                  "Helix lead L is longitudinal travel per full work revolution, not cutting feed per minute. For multiple grooves, it is not the axial spacing between adjacent grooves.",
                  "O avanço da hélice L é quanto a mesa anda no comprimento para a peça dar uma volta inteira. Não é o avanço de corte por minuto. Em peças com vários canais, também não é a distância entre canais medida no comprimento.",
                ),
              )}
              {text(
                `${l("Relación objetivo: entrada divisor / husillo", "Target ratio: head input / leadscrew", "Relação desejada: entrada do divisor / fuso")}: ${f(result.targetRatio, 8)}`,
              )}
              {text(
                l(
                  "Selecciona una opción: los números son dientes de las ruedas en orden A/B o A/B × C/D. β es el ángulo resultante y Δ = β real − β solicitado; positivo significa una hélice más inclinada respecto al eje. Se ordenan por menor error absoluto, sin garantizar la tolerancia del plano.",
                  "Select an option: numbers are wheel tooth counts in A/B or A/B × C/D order. β is the resulting angle and Δ = actual β − requested β; positive means a larger angle from the axis. Options rank by absolute error without guaranteeing drawing tolerance.",
                  "Escolha uma opção. Os números são os dentes das engrenagens, na ordem A/B ou A/B × C/D. β é o ângulo obtido. Δ é o ângulo real menos o pedido; positivo significa maior inclinação em relação à linha central. As opções aparecem pela menor diferença, mas você precisa comparar com o limite permitido no desenho.",
                ),
              )}
              {result.trains.map((t, i) => (
                <View key={t.gears.join("-")}>
                  {button(
                    `${t.gears.join(" / ")} · β ${f(t.angle, 6)}° · Δ ${f(t.error, 6)}°`,
                    () => {
                      setSelected(i);
                      setChecks([]);
                      setMessage("");
                    },
                    selected === i,
                  )}
                </View>
              ))}
              {text(
                l(
                  "Las mejores opciones matemáticas de tren simple o compuesto. Comprueba distancias entre ejes, diámetros, módulo de ruedas, ejes (también llamados flechas) y espacio: la app no conoce la geometría de tu soporte.",
                  "Best mathematical simple or compound trains. Check center distances, diameters, wheel module, shafts and space: the app does not know your bracket geometry.",
                  "Estas são as melhores combinações calculadas, com um ou dois pares de engrenagens. Confira a distância entre os eixos, os diâmetros, o módulo dos dentes e o espaço disponível. O aplicativo não conhece as medidas do seu suporte.",
                ),
              )}
              {title(
                `A ${train.gears[0]} → B ${train.gears[1]}${train.gears.length === 4 ? `   |   C ${train.gears[2]} → D ${train.gears[3]}` : ""}`,
              )}
              {text(
                train.gears.length === 4
                  ? l(
                      "A en el husillo conduce B. B y C van solidarias en el mismo eje intermedio (también llamado flecha en México). C conduce D en la entrada del divisor.",
                      "A on the leadscrew drives B. B and C are fixed together on the intermediate stud. C drives D at the head input.",
                      "A fica no fuso e move B. B e C ficam presas juntas no mesmo eixo intermediário. C move D na entrada do divisor.",
                    )
                  : l(
                      "A en el husillo conduce B en la entrada del divisor. Las ruedas locas intermedias no cambian la magnitud de la relación.",
                      "A on the leadscrew drives B at the head input. Intermediate idlers do not change the ratio magnitude.",
                      "A fica no fuso e move B na entrada do divisor. Engrenagens intermediárias livres não alteram o valor da relação de voltas.",
                    ),
              )}
              {text(
                `${l("Avance real", "Actual lead", "Avanço real")}: ${f(train.lead)} mm/rev · ${l("Ángulo real", "Actual angle", "Ângulo real")}: ${f(train.angle, 6)}° · Δ ${f(train.error, 6)}°`,
              )}
              {text(
                l(
                  "La diferencia es teórica, no una tolerancia aceptada. Compárala con el plano. Una rueda loca adicional invierte el giro relativo sin cambiar la relación; debe estar disponible y caber en el soporte.",
                  "The difference is theoretical, not an accepted tolerance. Compare with the drawing. An extra idler reverses relative rotation without changing the ratio; it must be available and fit the bracket.",
                  "A diferença é calculada; isso não significa que seja aceitável para a peça. Compare com o desenho. Uma engrenagem intermediária a mais inverte o sentido sem mudar a relação. Ela precisa estar disponível e caber no suporte.",
                ),
              )}
              {title(
                l(
                  "Inclinación de la mesa",
                  "Table swivel",
                  "Inclinação da mesa",
                ),
              )}
              {text(
                `${f(train.angle, 6)}° ${l("desde cero, solo para el montaje horizontal descrito. Elige el lado según el manual y confirma la mano con movimiento manual. Si usas un tren aproximado, el ángulo de mesa debe corresponder al ángulo real.", "from zero, only for the horizontal arrangement described. Choose the side using the manual and confirm hand by manual movement. For an approximate train, table angle must match the actual angle.", "a partir do zero, apenas para a montagem horizontal descrita. Escolha o lado conforme o manual e confira o sentido movendo à mão. Se a combinação for aproximada, ajuste a mesa ao ângulo real calculado.")}`,
              )}
              {result.gear && (
                <>
                  {title(
                    l(
                      "Geometría y herramienta",
                      "Geometry and tool",
                      "Medidas e ferramenta",
                    ),
                  )}
                  {text(
                    `${l("Diámetro primitivo", "Pitch diameter", "Diâmetro de trabalho (primitivo)")}: ${f(result.diameter)} mm\n${l("Diámetro exterior teórico", "Theoretical outside diameter", "Diâmetro por fora calculado")}: ${f(result.gear.outside)} mm\n${l("Dientes equivalentes", "Virtual teeth", "Dentes equivalentes")}: ${f(result.gear.virtualTeeth)}`,
                  )}
                  {text(
                    `${l("Fresa orientativa del juego clásico de 8", "Indicative cutter from classic 8-cutter set", "Fresa sugerida do jogo tradicional de 8")}: Nº ${result.cutter?.cutter ?? "—"} · mn ${module} · αn ${pressure}°`,
                  )}
                  {text(
                    l(
                      "Verifica el rango impreso por el fabricante. La selección por dientes equivalentes es aproximada para fresado de forma; no garantiza un perfil exacto ni evita socavado. La profundidad se toma del plano y de la herramienta.",
                      "Check the manufacturer’s printed tooth range. Virtual-tooth selection is approximate for form milling; it does not guarantee an exact profile or prevent undercut. Use the drawing and tool specifications for depth.",
                      "Confira a faixa de dentes impressa pelo fabricante. A escolha pelos dentes equivalentes é aproximada para corte com fresa de forma. Ela não garante um perfil exato nem evita retirar material demais na base do dente. Use a profundidade indicada no desenho e nas instruções da ferramenta.",
                    ),
                  )}
                </>
              )}
              {text(
                l(
                  "Orden de preparación: con la máquina aislada, alinea divisor y contrapunto, fija la pieza y centra la fresa a la altura del eje. Monta el tren seleccionado, comprueba sus fijaciones y ajusta la mesa. Configura pasadores, placa y acoplamientos según el modo helicoidal del manual antes de comprobar la sincronización. Al volver para el siguiente corte, sigue el procedimiento del divisor para conservar la fase y recuperar holguras.",
                  "Preparation order: with power isolated, align head and tailstock, secure the work and center the cutter at axis height. Fit the selected train, check its fastening and swivel the table. Set pins, plate and couplings using the manual’s helical mode before checking synchronization. When returning for the next cut, follow the head procedure to preserve phase and take up backlash.",
                  "Com a máquina desligada e sem energia: alinhe o divisor e o contraponto, prenda a peça e centre a fresa na altura do eixo. Monte as engrenagens, confira as fixações e ajuste a mesa. Posicione pinos, disco e ligações conforme o modo helicoidal do manual antes de conferir o movimento conjunto. Ao retornar para o próximo corte, siga o manual do divisor para manter a posição correta e compensar as folgas.",
                ),
              )}
              {title(
                l(
                  "División entre cortes",
                  "Indexing between cuts",
                  "Divisão entre cortes",
                ),
              )}
              {text(
                `${f(result.turns, 8)} ${l("vueltas de manivela por división", "crank turns per division", "voltas da manivela por divisão")} (${machine.ratio}/${count})`,
              )}
              {result.fraction < 1e-9
                ? text(
                    `${result.full} ${l("vueltas completas.", "full turns.", "voltas completas.")}`,
                  )
                : result.divisions.length
                  ? result.divisions.map((d) => (
                      <View key={d.circle}>
                        {text(
                          `${result.full} ${l("vueltas completas +", "full turns +", "voltas completas +")} ${d.holes} ${l("intervalos en círculo de", "intervals on circle of", "espaços no círculo de")} ${d.circle}.`,
                        )}
                      </View>
                    ))
                  : text(
                      l(
                        "No hay división simple exacta con los círculos indicados. No redondees agujeros; requiere otro plato o un método verificado de división.",
                        "No exact simple indexing with the listed circles. Do not round holes; use another plate or a verified indexing method.",
                        "Não há divisão simples exata com esses círculos. Não arredonde a quantidade de furos. Use outro disco ou um método de divisão já conferido.",
                      ),
                    )}
              {text(
                l(
                  "Cuenta intervalos, sin contar el agujero de partida. La división simple exige la placa fija y el modo de indexado del manual; no la apliques con el tren de hélice acoplado sin el procedimiento específico de tu divisor.",
                  "Count intervals, excluding the starting hole. Simple indexing requires a fixed plate and the manual’s indexing mode; do not apply it with the helix train engaged without the head-specific procedure.",
                  "Conte os espaços, sem contar o furo de partida. A divisão simples exige disco fixo e o modo de divisão indicado no manual. Não a use com as engrenagens da hélice ligadas sem seguir o procedimento específico do seu divisor.",
                ),
              )}
              <FormulaCard
                formula={
                  "L = π × d / tan β\nd = mn × Z / cos β\nr = R × p / L = A/B × C/D\nLreal = R × p / r\nβreal = atan(π × d / Lreal)\nZv = Z / cos³ β"
                }
              >
                {text(
                  l(
                    "L: avance de hélice (mm/vuelta de pieza); d: diámetro de referencia (primitivo en engranajes); β: ángulo respecto al eje; mn: módulo normal; Z: dientes; R: relación del divisor; p: avance del husillo (mm/vuelta); r: vueltas de entrada del divisor por vuelta del husillo; A, B, C, D: dientes de las ruedas; Zv: dientes equivalentes. En tren simple, r = A/B.",
                    "L: helix lead (mm/work revolution); d: reference diameter (pitch diameter for gears); β: angle from axis; mn: normal module; Z: teeth; R: head ratio; p: leadscrew travel (mm/rev); r: head-input turns per leadscrew turn; A, B, C, D: wheel tooth counts; Zv: virtual teeth. For a simple train, r = A/B.",
                    "L: avanço da hélice (mm por volta da peça); d: diâmetro de referência (de trabalho nas engrenagens); β: ângulo em relação à linha central; mn: módulo normal; Z: dentes; R: relação do divisor; p: avanço do fuso (mm por volta); r: voltas da entrada do divisor por volta do fuso; A, B, C, D: dentes das engrenagens; Zv: dentes equivalentes. Com um par de engrenagens, r = A/B.",
                  ),
                )}
              </FormulaCard>
            </CalculatorCard>
          </>
        )}
        {step === 3 && result && train && (
          <CalculatorCard>
            {title(
              l(
                "4. Comprueba antes del corte final",
                "4. Verify before the final cut",
                "4. Confira antes do corte final",
              ),
            )}
            {text(
              `${l("Mano solicitada", "Required hand", "Sentido pedido")}: ${hand === "right" ? l("derecha", "right", "direita") : l("izquierda", "left", "esquerda")}.`,
            )}
            {text(
              `${l("Prueba de sincronización: al avanzar 10 mm, la pieza debe girar", "Synchronization check: for 10 mm of travel, work must rotate", "Teste do movimento conjunto: ao avançar 10 mm, a peça deve girar")} ${f(3600 / train.lead)}°. ${l("Puedes elegir otro recorrido: giro = 360 × recorrido / avance real. Usa un tramo que permita medir el giro y compensa la holgura en el sentido de trabajo.", "Choose another travel: rotation = 360 × travel / actual lead. Choose measurable rotation and take up backlash in the working direction.", "Você pode usar outra distância: giro = 360 × distância / avanço real. Escolha uma distância que permita medir o giro e compense a folga no sentido de trabalho.")}`,
            )}
            {checklist.map((s, i) => (
              <Pressable
                key={s}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: checks.includes(i) }}
                onPress={() =>
                  setChecks((v) =>
                    v.includes(i) ? v.filter((x) => x !== i) : [...v, i],
                  )
                }
                style={{
                  padding: 12,
                  borderWidth: 1,
                  borderColor: checks.includes(i)
                    ? colors.primary
                    : colors.border,
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: colors.text, lineHeight: 22 }}>
                  {checks.includes(i) ? "☑" : "☐"} {s}
                </Text>
              </Pressable>
            ))}
            {text(
              l(
                "Las marcas registran tu revisión; no certifican la precisión de la máquina. Determina RPM, avances, profundidad y pasadas según material, fresa y manual.",
                "Checks record your review; they do not certify machine accuracy. Determine RPM, feed, depth and passes from material, cutter and manual.",
                "As marcas registram o que você conferiu. Elas não garantem a precisão da máquina. Escolha rotação, avanço, profundidade e quantidade de cortes conforme o material, a fresa e o manual.",
              ),
            )}
            {button(
              l(
                "Guardar ficha en historial",
                "Save setup to history",
                "Salvar ajustes no histórico",
              ),
              () => {
                void saveHistory({
                  type: l(
                    "Hélices en fresadora",
                    "Helical milling",
                    "Hélices na fresadora",
                  ),
                  summary: `${example ? "[DEMO] " : ""}${machine.name || l("Sin perfil", "No profile", "Sem máquina salva")} · ${kind === "gear" ? l("Engranaje", "Gear", "Engrenagem") : l("Ranuras", "Grooves", "Canais")} · ${count} · mn ${module} · Ø ${f(result.diameter)} mm · β ${angle}° · ${hand === "right" ? l("derecha", "right", "direita") : l("izquierda", "left", "esquerda")} · R ${machine.ratio} · p ${f(machineData!.screw)} mm`,
                  result: `${train.gears.join("/")} · L ${f(train.lead, 6)} mm · β ${f(train.angle, 6)}° · Δ ${f(train.error, 6)}° · ${checks.length}/5 ${l("comprobaciones", "checks", "conferências")}`,
                })
                  .then(() =>
                    setMessage(
                      l("Ficha guardada.", "Setup saved.", "Ajustes salvos."),
                    ),
                  )
                  .catch(() =>
                    setMessage(
                      l(
                        "No se pudo guardar la ficha.",
                        "Could not save setup.",
                        "Não foi possível salvar os ajustes.",
                      ),
                    ),
                  );
              },
            )}
            {button(
              l(
                "Referencia de fresado helicoidal",
                "Helical milling reference",
                "Referência sobre hélices na fresadora",
              ),
              () => {
                void Linking.openURL(
                  "https://bharatskills.gov.in/pdf/E_Books/CTS/37/English/TT/Machinist%20-%202nd%20Year%20-%20TT%20%282022%29.pdf",
                ).catch(() =>
                  setMessage(
                    l(
                      "No se pudo abrir la referencia.",
                      "Could not open reference.",
                      "Não foi possível abrir a referência.",
                    ),
                  ),
                );
              },
            )}
          </CalculatorCard>
        )}
        {example &&
          text(
            l(
              "EJEMPLO EDUCATIVO: sustituye los datos por los de tu máquina antes de montar.",
              "LEARNING EXAMPLE: replace the values with your machine data before setup.",
              "EXEMPLO PARA APRENDER: troque os valores pelos dados reais da sua máquina antes de montar.",
            ),
          )}
        {attempted && (step === 0 ? !machineData : !result) && (
          <Text accessibilityRole="alert" style={{ color: colors.error }}>
            {l(
              "Revisa: relación y avance mayores que cero, ruedas enteras de 10 a 200, dientes ≥12 o ranuras ≥1 enteros, módulo/diámetro positivo y ángulo entre 0° y 90°.",
              "Check: positive ratio and screw lead, integer wheels 10–200, integer teeth ≥12 or grooves ≥1, positive module/diameter and angle between 0° and 90°.",
              "Confira: relação e avanço maiores que zero; engrenagens com 10 a 200 dentes inteiros; pelo menos 12 dentes ou 1 canal, sem casas decimais; módulo e diâmetro positivos; ângulo maior que 0° e menor que 90°.",
            )}
          </Text>
        )}
        {!!message && (
          <Text accessibilityRole="alert" style={{ color: colors.primary }}>
            {message}
          </Text>
        )}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          {step > 0 &&
            button(l("Anterior", "Back", "Voltar"), () =>
              setStep((s) => s - 1),
            )}
          {step < 3 &&
            button(
              l("Continuar", "Continue", "Continuar"),
              () => {
                setAttempted(true);
                if (step === 0 && !machineData)
                  setMessage(
                    l(
                      "Completa la relación, el avance y las ruedas de la máquina.",
                      "Complete machine ratio, lead and wheels.",
                      "Preencha a relação, o avanço e as engrenagens da máquina.",
                    ),
                  );
                else if (step === 1 && !result)
                  setMessage(
                    l(
                      "Completa los datos de la pieza; presión normal mayor que 0° y menor que 45°.",
                      "Complete workpiece data; normal pressure angle must be above 0° and below 45°.",
                      "Preencha os dados da peça. O ângulo de pressão normal deve ser maior que 0° e menor que 45°.",
                    ),
                  );
                else setStep((s) => s + 1);
              },
              true,
            )}
        </View>
      </ScrollView>
    </Screen>
  );
}
