import { dictionary, languages, nextLanguage } from "../i18n/translations";
import {
  circlesHelp,
  converterHelp,
  toolsHelp,
} from "../content/calculatorHelp";
import {
  circlesHelpEn,
  converterHelpEn,
  toolsHelpEn,
} from "../content/calculatorHelp.en";
import {
  circlesHelpPt,
  converterHelpPt,
  toolsHelpPt,
} from "../content/calculatorHelp.pt";

describe("language coverage", () => {
  it.each(languages)("has every interface translation in %s", (language) => {
    expect(Object.keys(dictionary[language]).sort()).toEqual(
      Object.keys(dictionary.es).sort(),
    );
    for (const value of Object.values(dictionary[language])) {
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });

  it("makes Portuguese reachable and returns to Spanish", () => {
    expect(nextLanguage("es")).toBe("en");
    expect(nextLanguage("en")).toBe("pt");
    expect(nextLanguage("pt")).toBe("es");
  });

  it.each([
    [circlesHelp, circlesHelpEn, circlesHelpPt],
    [converterHelp, converterHelpEn, converterHelpPt],
    [toolsHelp, toolsHelpEn, toolsHelpPt],
  ])(
    "covers every calculator help mode in all three languages",
    (es, en, pt) => {
      expect(Object.keys(pt).sort()).toEqual(Object.keys(es).sort());
      expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
      for (const entry of Object.values(pt)) {
        expect(entry.title.trim()).not.toBe("");
        expect(entry.intro.trim()).not.toBe("");
        expect(entry.sections.length).toBeGreaterThan(0);
        for (const section of entry.sections) {
          expect(section.title.trim()).not.toBe("");
          expect(section.body.trim()).not.toBe("");
        }
      }
    },
  );
});
