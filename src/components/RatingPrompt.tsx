import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import Constants from "expo-constants";
import {
  AppState,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";
import { appConfig } from "../config/appConfig";
import { ratingStoreLinks } from "../domain/rating";
import { claimRatingPrompt, disableRatingPrompt } from "../storage/rating";

export function RatingPrompt() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const iosId = String(Constants.expoConfig?.extra?.iosAppStoreId ?? "");
  const available =
    ratingStoreLinks(Platform.OS, appConfig.packageName, iosId).length > 0 &&
    Constants.appOwnership !== "expo";

  useFocusEffect(
    useCallback(() => {
      if (!available) return;
      let active = true;
      const timer = setTimeout(() => {
        if (AppState.currentState !== "active") return;
        void claimRatingPrompt()
          .then((due) => {
            if (active && due) {
              setError(false);
              setVisible(true);
            }
          })
          .catch(() => {});
      }, 1200);
      return () => {
        active = false;
        clearTimeout(timer);
        setVisible(false);
      };
    }, [available]),
  );

  const dismiss = () => {
    if (!busy) setVisible(false);
  };
  const never = async () => {
    setBusy(true);
    setError(false);
    try {
      await disableRatingPrompt();
      setVisible(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };
  const rate = async () => {
    setBusy(true);
    setError(false);
    try {
      const links = ratingStoreLinks(Platform.OS, appConfig.packageName, iosId);
      let opened = false;
      for (const url of links) {
        try {
          await Linking.openURL(url);
          opened = true;
          break;
        } catch {
          /* Try the HTTPS store link if the native store is unavailable. */
        }
      }
      if (!opened) throw new Error("store-unavailable");
      await disableRatingPrompt();
      setVisible(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={dismiss}
    >
      <View style={styles.backdrop}>
        <View
          accessibilityViewIsModal
          style={[
            styles.modal,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ScrollView contentContainerStyle={styles.content}>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: colors.text }]}
            >
              {t("ratingTitle")}
            </Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              {t("ratingMessage")}
            </Text>
            {error && (
              <Text accessibilityRole="alert" style={{ color: colors.error }}>
                {t("ratingError")}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void rate()}
              style={[
                styles.button,
                { backgroundColor: colors.primary, opacity: busy ? 0.6 : 1 },
              ]}
            >
              <Text style={[styles.buttonText, { color: "#FFFFFF" }]}>
                {t("rateNow")}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={dismiss}
              style={[
                styles.button,
                {
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                },
              ]}
            >
              <Text style={[styles.buttonText, { color: colors.primary }]}>
                {t("rateLater")}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void never()}
              style={styles.button}
            >
              <Text
                style={[styles.buttonText, { color: colors.textSecondary }]}
              >
                {t("rateNever")}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.58)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modal: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "86%",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  content: { padding: 22, gap: 12 },
  title: { fontSize: 23, fontWeight: "800" },
  body: { fontSize: 16, lineHeight: 24, marginBottom: 6 },
  button: {
    minHeight: 50,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  buttonText: { fontWeight: "700", fontSize: 15, textAlign: "center" },
});
