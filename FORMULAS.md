# Fórmulas de MaoMec

Los cálculos conservan precisión completa y redondean solamente al mostrarse. Las longitudes usan la misma unidad, salvo conversiones explícitas.

## Engranajes rectos

- `M = Dp / Z`
- `Dp = M × Z`
- `De = M × (Z + 2)`
- `P = π × M`
- `M = P / π`

`M`: módulo; `Z`: dientes; `Dp`: diámetro primitivo; `De`: diámetro exterior; `P`: paso circular.

## Cabezal divisor

`vueltas = relación / divisiones`. Una combinación es válida cuando la parte fraccionaria multiplicada por el círculo da un número entero de agujeros.

## Conos

`α = atan((D − d) / (2 × L))`. `α` es el semiángulo y el ángulo incluido es `2 × α`.

## Longitud de cuerda

`C = D × sin(180° / N)`. Separación angular: `360° / N`.

## Conversiones

- `pulgadas = mm / 25.4`
- `milésimas = mm / 0.0254`
- `mm = milésimas × 0.0254`
- La fracción se aproxima al múltiplo más próximo de 1/128 y se simplifica.

## Selector de fresa para engranajes

La fresa se selecciona por el rango clásico de dientes del juego de ocho fresas evolventes. El módulo y el ángulo de presión deben coincidir con el engranaje; no se interpolan.

## Roscas

- Métrica: `vueltas por mm = 1 / paso`; `TPI aproximado = 25.4 / paso_mm`.
- Imperial: `paso_pulgadas = 1 / TPI`; `paso_mm = 25.4 / TPI`.

## Velocidad de corte

- `RPM = (1000 × Vc) / (π × D)`
- `Vc = (π × D × RPM) / 1000`

`Vc` se expresa en m/min y `D` en mm.

## Avance de fresado

`Vf = fz × Z × RPM`, donde `fz` es mm/diente, `Z` es la cantidad de dientes de la fresa y `Vf` se expresa en mm/min.

## Triángulos rectángulos

`a² + b² = c²` y `ángulo = atan(cateto opuesto / cateto adyacente)`. Se requieren exactamente dos lados conocidos.

## Fresado helicoidal

Asistente `/helical`: montaje horizontal con fresa de disco y mesa orientable. Transmisión desde el husillo de mesa a la entrada del sinfín del divisor, sin otras reducciones. `R` es vueltas de entrada por vuelta de pieza; `p` es avance de mesa por vuelta del husillo en mm (para husillo de una entrada: `p = 25.4 / TPI`).

- Ángulo `β` medido desde el eje, `0 < β < 90°`.
- Avance axial por vuelta de pieza: `L = π × d / tan β`.
- Engranaje exterior estándar sin corrección, sistema normal: `d = mn × Z / cos β`, `da = d + 2mn`.
- Relación de velocidades entrada del divisor/husillo: `r = R × p / L`.
- Tren simple: `r = A / B`. Tren compuesto: `r = (A / B) × (C / D)`; A conduce B, B y C solidarias, C conduce D.
- Resultado del tren: `Lreal = R × p / r`, `βreal = atan(π × d / Lreal)`.
- Se buscan los cinco mejores trenes por error angular absoluto, respetando la cantidad física de cada rueda. No se comprueba la geometría del soporte. Las ruedas locas y el sentido se verifican en máquina según manual.
- Fresa de forma: orientación por dientes equivalentes `Zv = Z / cos³ β`, usando la parte entera y el juego clásico existente. Confirmar el rango del fabricante, módulo normal y presión normal; no constituye garantía del perfil generado.
- División simple: `R / Z` vueltas de manivela; solo intervalos enteros en los círculos introducidos por el usuario. Requiere placa fija y el modo de indexado indicado por el manual, distinto de la sincronización durante el corte.

Referencia: Government of India, Bharat Skills, Machinist – 2nd Year – Trade Theory (2022), fresado helicoidal y tren de ruedas: https://bharatskills.gov.in/pdf/E_Books/CTS/37/English/TT/Machinist%20-%202nd%20Year%20-%20TT%20%282022%29.pdf

Los perfiles se guardan localmente; el historial conserva datos del cálculo y cantidad de comprobaciones, no certifica tolerancias. No incluye metrología con bolas.
