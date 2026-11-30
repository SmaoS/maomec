import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  dictionary,
  Language,
  nextLanguage,
  TranslationKey,
} from "./translations";
export { dictionary, languages, nextLanguage } from "./translations";
export type { Language, TranslationKey } from "./translations";
const LANGUAGE_KEY = "maomec:language";

type Value = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
};
const Context = createContext<Value>({
  language: "es",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key) => dictionary.es[key],
});
export function I18nProvider({ children }: PropsWithChildren) {
  const [language, setState] = useState<Language>("es");
  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_KEY).then((value) => {
      if (value === "es" || value === "en" || value === "pt") setState(value);
    });
  }, []);
  const setLanguage = (next: Language) => {
    setState(next);
    void AsyncStorage.setItem(LANGUAGE_KEY, next);
  };
  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage: () => setLanguage(nextLanguage(language)),
      t: (key: TranslationKey) => dictionary[language][key],
    }),
    [language],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useI18n = () => useContext(Context);
