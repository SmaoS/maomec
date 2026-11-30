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
  const l = (es: string, en: string) => (language === "es" ? es : en);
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
          l("No se pudieron cargar los perfiles.", "Could not load profiles."),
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
    v.toLocaleString(language === "es" ? "es-CO" : "en-US", {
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
    l("Máquina", "Machine"),
    l("Pieza", "Workpiece"),
    l("Configuración", "Setup"),
    l("Verificación", "Verification"),
  ];
  const checklist = [
    l(
      "Confirmé en el manual la transmisión desde el husillo a la entrada del divisor y su relación efectiva.",
      "I checked the manual for the leadscrew-to-head input transmission and effective ratio.",
    ),
    l(
      "Comprobé fijaciones, espacio del tren, engrane, lubricación y holguras con la máquina aislada.",
      "With power isolated, I checked fastening, train clearance, mesh, lubrication and backlash.",
    ),
    l(
      "Moví manualmente según el manual: el avance produce el giro y la mano solicitados, sin interferencias.",
      "Following the manual, I moved the mechanism by hand: travel produces the required rotation and hand without interference.",
    ),
    l(
      "Verifiqué el giro de la pieza para un avance medido, y ajusté la mesa al ángulo real del tren.",
      "I verified work rotation over a measured travel, and set the table to the actual train angle.",
    ),
    l(
      "Realicé y medí una pasada de prueba; el resultado cumple la tolerancia del plano.",
      "I made and measured a trial pass; the result meets the drawing tolerance.",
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
            {title(l("1. Conoce tu fresadora", "1. Know your mill"))}
            {profiles.length > 0 &&
              text(
                l(
                  "Selecciona un perfil guardado para cargar sus datos; revisa que las ruedas y los platos sigan disponibles.",
                  "Select a saved profile to load its data; check that its wheels and plates are still available.",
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
              l("Nombre de la máquina", "Machine name"),
              machine.name,
              (s) => update("name", s),
              l(
                "Opcional para calcular; obligatorio para guardar. Usa un nombre reconocible, por ejemplo «Universal del taller». Guarda hasta 10 perfiles en este dispositivo; guardar el mismo nombre sustituye sus datos.",
                "Optional for calculations; required to save. Use a recognizable name, such as “Workshop universal mill”. Save up to 10 profiles on this device; saving the same name replaces its data.",
              ),
            )}
            {field(
              l(
                "Relación efectiva del divisor",
                "Effective dividing head ratio",
              ),
              machine.ratio,
              (s) => update("ratio", s),
              l(
                "Vueltas de la entrada por una vuelta de pieza. Ejemplo: 40 para 40:1. Confirma el acoplamiento en el manual.",
                "Input turns per work revolution. Example: 40 for 40:1. Confirm the coupling in the manual.",
              ),
              ":1",
            )}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {button(
                "mm/vuelta",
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
              ),
            )}
            {field(
              l("Avance del husillo de mesa", "Table leadscrew lead"),
              machine.screw,
              (s) => update("screw", s),
              l(
                "Mide el recorrido de la mesa por una vuelta completa del husillo. TPI solo para husillos de una entrada; con varias entradas usa mm/vuelta.",
                "Measure table travel per full leadscrew revolution. TPI is for single-start screws; use mm/rev for multiple starts.",
              ),
              machine.unit === "mm" ? "mm/rev" : "TPI",
            )}
            {plain(
              l(
                "Ruedas disponibles: número de dientes",
                "Available wheels: tooth counts",
              ),
              machine.gears,
              (s) => update("gears", s),
              l(
                "Separa con espacios: 24 28 32 40 48. Repite un número solo si tienes dos ruedas iguales. De 2 a 32 ruedas, entre 10 y 200 dientes.",
                "Separate with spaces: 24 28 32 40 48. Repeat a count only if you own duplicate wheels. 2–32 wheels, 10–200 teeth.",
              ),
            )}
            {plain(
              l(
                "Círculos de agujeros de tus platos (opcional)",
                "Plate hole circles (optional)",
              ),
              machine.plates,
              (s) => update("plates", s),
              l(
                "Ejemplo: 15 16 17 18 19 20. Escribe el total de agujeros de cada círculo, no el número de plato. Usa únicamente los círculos que tienes. Si lo dejas vacío se calcula el giro de manivela, pero no se propone un círculo para la fracción de vuelta.",
                "Example: 15 16 17 18 19 20. Enter each circle’s total hole count, not the plate number. Use only circles you own. If blank, crank turns are calculated but no circle is suggested for fractional turns.",
              ),
            )}
            {button(l("Guardar mi fresadora", "Save my mill"), () => {
              if (!machineData || !machine.name.trim() || example) {
                setMessage(
                  l(
                    "Completa los datos reales y el nombre de tu máquina.",
                    "Enter real machine data and a name.",
                  ),
                );
                return;
              }
              void storeMillProfile({ ...machine, name: machine.name.trim() })
                .then((p) => {
                  setProfiles(p);
                  setMessage(l("Fresadora guardada.", "Mill saved."));
                })
                .catch(() =>
                  setMessage(l("No se pudo guardar.", "Could not save.")),
                );
            })}
            {button(
              l("Cargar ejemplo educativo", "Load learning example"),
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
            {title(l("2. Define la pieza", "2. Define the workpiece"))}
            <View style={{ gap: 8 }}>
              {button(
                l("Engranaje helicoidal", "Helical gear"),
                () => {
                  resetReview();
                  setKind("gear");
                },
                kind === "gear",
              )}
              {button(
                l("Ranuras helicoidales", "Helical grooves"),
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
              ),
            )}
            {kind === "gear" ? (
              <>
                {text(
                  l(
                    "Engranaje exterior estándar, módulo normal, sin corrección de perfil. No aplica a engranajes interiores, cónicos ni tornillos sinfín.",
                    "Standard external normal-module gear, without profile shift. Not for internal gears, bevel gears or worms.",
                  ),
                )}
                {field(
                  l("Módulo normal", "Normal module"),
                  module,
                  setModule,
                  l(
                    "El módulo normal define el tamaño del diente en la sección perpendicular a la hélice. Introduce un valor positivo en mm del plano o de la marca de la fresa. No lo confundas con el módulo transversal ni con el diámetro de la pieza.",
                    "Normal module defines tooth size in the section perpendicular to the helix. Enter a positive value in mm from the drawing or cutter marking. Do not confuse it with transverse module or work diameter.",
                  ),
                  "mm",
                )}
                {field(
                  l("Número de dientes", "Number of teeth"),
                  count,
                  setCount,
                  l(
                    "Cantidad total de dientes alrededor de la pieza, no dientes de la fresa. Número entero, mínimo 12 para esta guía; determina la división entre cortes.",
                    "Total teeth around the workpiece, not cutter teeth. Whole number, at least 12 for this guide; determines indexing between cuts.",
                  ),
                )}
                {field(
                  l("Ángulo de presión normal", "Normal pressure angle"),
                  pressure,
                  setPressure,
                  l(
                    "Define la geometría del perfil del diente en la sección normal, no la inclinación de la hélice. Debe coincidir con el plano y la fresa: mayor que 0° y menor que 45°. 20° es solo un valor inicial; no modifica el tren de ruedas calculado.",
                    "Defines the tooth profile geometry in the normal section, not helix inclination. Must match drawing and cutter: above 0° and below 45°. 20° is only a starting value; it does not change the calculated gear train.",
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
                  ),
                  diameter,
                  setDiameter,
                  l(
                    "Usa el diámetro de referencia del plano; el ángulo cambia con el diámetro.",
                    "Use the drawing reference diameter; the angle varies with diameter.",
                  ),
                  "mm",
                )}
                {field(
                  l("Número de ranuras", "Number of grooves"),
                  count,
                  setCount,
                  l(
                    "Cantidad de ranuras equidistantes alrededor de la pieza. Entero mayor que cero; para una sola hélice escribe 1. Determina la división entre cortes, no el avance de cada hélice.",
                    "Number of equally spaced grooves around the workpiece. Positive whole number; enter 1 for one helix. Determines indexing between cuts, not each helix’s lead.",
                  ),
                )}
              </>
            )}
            {field(
              l(
                "Ángulo de hélice respecto al eje",
                "Helix angle from the axis",
              ),
              angle,
              setAngle,
              l(
                "Mayor que 0° y menor que 90°. Si el plano lo mide desde la cara, usa 90° menos ese valor.",
                "Greater than 0° and less than 90°. If measured from the end face, use 90° minus that angle.",
              ),
              "°",
            )}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {button(
                l("Derecha", "Right hand"),
                () => {
                  resetReview();
                  setHand("right");
                },
                hand === "right",
              )}
              {button(
                l("Izquierda", "Left hand"),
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
              ),
            )}
            <Svg
              width="100%"
              height={150}
              viewBox="0 0 300 150"
              accessibilityLabel={l(
                "Esquema del ángulo desde el eje, no a escala",
                "Angle from the axis diagram, not to scale",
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
                )}
              </SvgText>
            </Svg>
            {text(
              l(
                "Esquema orientativo. Reconoce la mano como una rosca: la derecha avanza al girarla en sentido horario vista desde el extremo de accionamiento; confirma en la pieza o plano.",
                "Illustrative diagram. Identify hand like a screw: right hand advances when turned clockwise viewed from the driving end; confirm against the part or drawing.",
              ),
            )}
          </CalculatorCard>
        )}
        {step === 2 && result && train && (
          <>
            <CalculatorCard>
              {title(
                l("3. Configura la transmisión", "3. Set the transmission"),
              )}
              {text(
                `${l("Avance objetivo por vuelta de pieza", "Target lead per work revolution")}: ${f(result.lead)} mm`,
              )}
              {text(
                l(
                  "El avance de hélice L es el recorrido longitudinal para una vuelta completa de la pieza; no es el avance de corte por minuto. En varias ranuras, tampoco es la distancia axial entre ranuras contiguas.",
                  "Helix lead L is longitudinal travel per full work revolution, not cutting feed per minute. For multiple grooves, it is not the axial spacing between adjacent grooves.",
                ),
              )}
              {text(
                `${l("Relación objetivo: entrada divisor / husillo", "Target ratio: head input / leadscrew")}: ${f(result.targetRatio, 8)}`,
              )}
              {text(
                l(
                  "Selecciona una opción: los números son dientes de las ruedas en orden A/B o A/B × C/D. β es el ángulo resultante y Δ = β real − β solicitado; positivo significa una hélice más inclinada respecto al eje. Se ordenan por menor error absoluto, sin garantizar la tolerancia del plano.",
                  "Select an option: numbers are wheel tooth counts in A/B or A/B × C/D order. β is the resulting angle and Δ = actual β − requested β; positive means a larger angle from the axis. Options rank by absolute error without guaranteeing drawing tolerance.",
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
                  "Las mejores opciones matemáticas de tren simple o compuesto. Comprueba distancias entre ejes, diámetros, módulo de ruedas, ejes y espacio: la app no conoce la geometría de tu soporte.",
                  "Best mathematical simple or compound trains. Check center distances, diameters, wheel module, shafts and space: the app does not know your bracket geometry.",
                ),
              )}
              {title(
                `A ${train.gears[0]} → B ${train.gears[1]}${train.gears.length === 4 ? `   |   C ${train.gears[2]} → D ${train.gears[3]}` : ""}`,
              )}
              {text(
                train.gears.length === 4
                  ? l(
                      "A en el husillo conduce B. B y C van solidarias en el mismo eje intermedio. C conduce D en la entrada del divisor.",
                      "A on the leadscrew drives B. B and C are fixed together on the intermediate stud. C drives D at the head input.",
                    )
                  : l(
                      "A en el husillo conduce B en la entrada del divisor. Las ruedas locas intermedias no cambian la magnitud de la relación.",
                      "A on the leadscrew drives B at the head input. Intermediate idlers do not change the ratio magnitude.",
                    ),
              )}
              {text(
                `${l("Avance real", "Actual lead")}: ${f(train.lead)} mm/rev · ${l("Ángulo real", "Actual angle")}: ${f(train.angle, 6)}° · Δ ${f(train.error, 6)}°`,
              )}
              {text(
                l(
                  "La diferencia es teórica, no una tolerancia aceptada. Compárala con el plano. Una rueda loca adicional invierte el giro relativo sin cambiar la relación; debe estar disponible y caber en el soporte.",
                  "The difference is theoretical, not an accepted tolerance. Compare with the drawing. An extra idler reverses relative rotation without changing the ratio; it must be available and fit the bracket.",
                ),
              )}
              {title(l("Inclinación de la mesa", "Table swivel"))}
              {text(
                `${f(train.angle, 6)}° ${l("desde cero, solo para el montaje horizontal descrito. Elige el lado según el manual y confirma la mano con movimiento manual. Si usas un tren aproximado, el ángulo de mesa debe corresponder al ángulo real.", "from zero, only for the horizontal arrangement described. Choose the side using the manual and confirm hand by manual movement. For an approximate train, table angle must match the actual angle.")}`,
              )}
              {result.gear && (
                <>
                  {title(l("Geometría y herramienta", "Geometry and tool"))}
                  {text(
                    `${l("Diámetro primitivo", "Pitch diameter")}: ${f(result.diameter)} mm\n${l("Diámetro exterior teórico", "Theoretical outside diameter")}: ${f(result.gear.outside)} mm\n${l("Dientes equivalentes", "Virtual teeth")}: ${f(result.gear.virtualTeeth)}`,
                  )}
                  {text(
                    `${l("Fresa orientativa del juego clásico de 8", "Indicative cutter from classic 8-cutter set")}: Nº ${result.cutter?.cutter ?? "—"} · mn ${module} · αn ${pressure}°`,
                  )}
                  {text(
                    l(
                      "Verifica el rango impreso por el fabricante. La selección por dientes equivalentes es aproximada para fresado de forma; no garantiza un perfil exacto ni evita socavado. La profundidad se toma del plano y de la herramienta.",
                      "Check the manufacturer’s printed tooth range. Virtual-tooth selection is approximate for form milling; it does not guarantee an exact profile or prevent undercut. Use the drawing and tool specifications for depth.",
                    ),
                  )}
                </>
              )}
              {text(
                l(
                  "Orden de preparación: con la máquina aislada, alinea divisor y contrapunto, fija la pieza y centra la fresa a la altura del eje. Monta el tren seleccionado, comprueba sus fijaciones y ajusta la mesa. Configura pasadores, placa y acoplamientos según el modo helicoidal del manual antes de comprobar la sincronización. Al volver para el siguiente corte, sigue el procedimiento del divisor para conservar la fase y recuperar holguras.",
                  "Preparation order: with power isolated, align head and tailstock, secure the work and center the cutter at axis height. Fit the selected train, check its fastening and swivel the table. Set pins, plate and couplings using the manual’s helical mode before checking synchronization. When returning for the next cut, follow the head procedure to preserve phase and take up backlash.",
                ),
              )}
              {title(l("División entre cortes", "Indexing between cuts"))}
              {text(
                `${f(result.turns, 8)} ${l("vueltas de manivela por división", "crank turns per division")} (${machine.ratio}/${count})`,
              )}
              {result.fraction < 1e-9
                ? text(
                    `${result.full} ${l("vueltas completas.", "full turns.")}`,
                  )
                : result.divisions.length
                  ? result.divisions.map((d) => (
                      <View key={d.circle}>
                        {text(
                          `${result.full} ${l("vueltas completas +", "full turns +")} ${d.holes} ${l("intervalos en círculo de", "intervals on circle of")} ${d.circle}.`,
                        )}
                      </View>
                    ))
                  : text(
                      l(
                        "No hay división simple exacta con los círculos indicados. No redondees agujeros; requiere otro plato o un método verificado de división.",
                        "No exact simple indexing with the listed circles. Do not round holes; use another plate or a verified indexing method.",
                      ),
                    )}
              {text(
                l(
                  "Cuenta intervalos, sin contar el agujero de partida. La división simple exige la placa fija y el modo de indexado del manual; no la apliques con el tren de hélice acoplado sin el procedimiento específico de tu divisor.",
                  "Count intervals, excluding the starting hole. Simple indexing requires a fixed plate and the manual’s indexing mode; do not apply it with the helix train engaged without the head-specific procedure.",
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
              ),
            )}
            {text(
              `${l("Mano solicitada", "Required hand")}: ${hand === "right" ? l("derecha", "right") : l("izquierda", "left")}.`,
            )}
            {text(
              `${l("Prueba de sincronización: al avanzar 10 mm, la pieza debe girar", "Synchronization check: for 10 mm of travel, work must rotate")} ${f(3600 / train.lead)}°. ${l("Puedes elegir otro recorrido: giro = 360 × recorrido / avance real. Usa un tramo que permita medir el giro y compensa la holgura en el sentido de trabajo.", "Choose another travel: rotation = 360 × travel / actual lead. Choose measurable rotation and take up backlash in the working direction.")}`,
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
              ),
            )}
            {button(
              l("Guardar ficha en historial", "Save setup to history"),
              () => {
                void saveHistory({
                  type: l("Hélices en fresadora", "Helical milling"),
                  summary: `${example ? "[DEMO] " : ""}${machine.name || l("Sin perfil", "No profile")} · ${kind} · ${count} · mn ${module} · Ø ${f(result.diameter)} mm · β ${angle}° · ${hand} · R ${machine.ratio} · p ${f(machineData!.screw)} mm`,
                  result: `${train.gears.join("/")} · L ${f(train.lead, 6)} mm · β ${f(train.angle, 6)}° · Δ ${f(train.error, 6)}° · ${checks.length}/5 ${l("comprobaciones", "checks")}`,
                })
                  .then(() => setMessage(l("Ficha guardada.", "Setup saved.")))
                  .catch(() =>
                    setMessage(
                      l(
                        "No se pudo guardar la ficha.",
                        "Could not save setup.",
                      ),
                    ),
                  );
              },
            )}
            {button(
              l(
                "Referencia de fresado helicoidal",
                "Helical milling reference",
              ),
              () => {
                void Linking.openURL(
                  "https://bharatskills.gov.in/pdf/E_Books/CTS/37/English/TT/Machinist%20-%202nd%20Year%20-%20TT%20%282022%29.pdf",
                ).catch(() =>
                  setMessage(
                    l(
                      "No se pudo abrir la referencia.",
                      "Could not open reference.",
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
            ),
          )}
        {attempted && (step === 0 ? !machineData : !result) && (
          <Text accessibilityRole="alert" style={{ color: colors.error }}>
            {l(
              "Revisa: relación y avance mayores que cero, ruedas enteras de 10 a 200, dientes ≥12 o ranuras ≥1 enteros, módulo/diámetro positivo y ángulo entre 0° y 90°.",
              "Check: positive ratio and screw lead, integer wheels 10–200, integer teeth ≥12 or grooves ≥1, positive module/diameter and angle between 0° and 90°.",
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
            button(l("Anterior", "Back"), () => setStep((s) => s - 1))}
          {step < 3 &&
            button(
              l("Continuar", "Continue"),
              () => {
                setAttempted(true);
                if (step === 0 && !machineData)
                  setMessage(
                    l(
                      "Completa la relación, el avance y las ruedas de la máquina.",
                      "Complete machine ratio, lead and wheels.",
                    ),
                  );
                else if (step === 1 && !result)
                  setMessage(
                    l(
                      "Completa los datos de la pieza; presión normal mayor que 0° y menor que 45°.",
                      "Complete workpiece data; normal pressure angle must be above 0° and below 45°.",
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
