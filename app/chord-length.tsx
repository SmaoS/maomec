import { chordHelpPt } from "../src/content/calculatorHelp.pt";
import { Share, ScrollView, Text } from "react-native";
import { useMemo, useState } from "react";
import { Stack } from "expo-router";
import { HelpButton } from "../src/components/HelpButton";
import { AdBanner } from "../src/ads/AdBanner";
import { chordHelp } from "../src/content/calculatorHelp";
import { chordHelpEn } from "../src/content/calculatorHelp.en";
import { useI18n } from "../src/i18n/I18nContext";
import {
  Buttons,
  CalculatorCard,
  FormulaCard,
  NumericInput,
  ResultCard,
  Screen,
  styles,
} from "../src/components";
import { calculateChordLength, roundForDisplay } from "../src/domain/math";
import { saveHistory } from "../src/storage/preferences";
import { parseLocalizedNumber } from "../src/utils/input";
export default function Chord() {
  const { language, t } = useI18n();
  const [n, setN] = useState("");
  const [d, setD] = useState("");
  const calculation = useMemo(() => {
    const holes = parseLocalizedNumber(n),
      diameter = parseLocalizedNumber(d);
    if (holes === null || diameter === null) return { result: null, error: "" };
    try {
      return { result: calculateChordLength(holes, diameter), error: "" };
    } catch {
      return { result: null, error: t("invalidData") };
    }
  }, [d, n, t]);
  const result = calculation.result;
  const text = result
    ? `MaoMec\n\n${t("chord")}\n${t("circleDiameter")}: ${d} mm\n${t("holeCount")}: ${n}\n${t("separation")}: ${roundForDisplay(result.angle)}°\n${t("chord")}: ${roundForDisplay(result.chord)} mm`
    : "";
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HelpButton
              {...{ es: chordHelp, en: chordHelpEn, pt: chordHelpPt }[language]}
            />
          ),
        }}
      />
      <Screen>
        <ScrollView>
          <CalculatorCard>
            <NumericInput
              label={t("holeCount")}
              value={n}
              onChangeText={setN}
            />
            <NumericInput
              label={t("circleDiameter")}
              value={d}
              onChangeText={setD}
              unit="mm"
            />
            {calculation.error && (
              <Text style={styles.error}>{calculation.error}</Text>
            )}
            <Buttons
              onCalculate={() => {
                if (!result) return;
                void saveHistory({
                  type: t("chord"),
                  summary: `${n} ${t("holes")} · Ø${d} mm`,
                  result: `${roundForDisplay(result.chord)} mm`,
                });
              }}
              calculateLabel={t("save")}
              onClear={() => {
                setN("");
                setD("");
              }}
            />
            <FormulaCard formula="C = D × sin(180° / N)">
              <Text>{t("chordFormula")}</Text>
            </FormulaCard>
          </CalculatorCard>
          {result && (
            <>
              <ResultCard
                label={t("chord")}
                value={`${roundForDisplay(result.chord)}`}
                unit="mm"
                details={
                  <>
                    <Text style={styles.resultDetails}>
                      {t("radius")}: {roundForDisplay(result.radius)} mm
                    </Text>
                    <Text style={styles.resultDetails}>
                      {t("separation")}: {roundForDisplay(result.angle)}°
                    </Text>
                  </>
                }
              />
              <Text
                style={styles.link}
                onPress={() => void Share.share({ message: text })}
              >
                {t("shareResult")}
              </Text>
            </>
          )}
          <AdBanner />
        </ScrollView>
      </Screen>
    </>
  );
}
