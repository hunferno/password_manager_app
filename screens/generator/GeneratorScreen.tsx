import Slider from "@react-native-community/slider";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import { AppText, Button, Card, Chip, IconButton, PasswordText, StrengthMeter } from "../../components/ui";
import { useCopy } from "../../features/vault/useCopy";
import { haptics } from "../../lib/haptics";
import { generatePassphrase, generatePassword } from "../../lib/utils/passwordGenerator";
import { useTheme } from "../../theme";

type Mode = "password" | "passphrase";

type Options = {
  mode: Mode;
  length: number;
  letters: boolean;
  numbers: boolean;
  symbols: boolean;
  words: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
};

const DEFAULT_OPTIONS: Options = {
  mode: "password",
  length: 20,
  letters: true,
  numbers: true,
  symbols: true,
  words: 5,
  separator: "-",
  capitalize: true,
  includeNumber: true,
};

const generate = (o: Options) =>
  o.mode === "password"
    ? generatePassword({ length: o.length, letters: o.letters, numbers: o.numbers, symbols: o.symbols })
    : generatePassphrase({ words: o.words, separator: o.separator, capitalize: o.capitalize, includeNumber: o.includeNumber });
const SEPARATORS = [
  { value: "-", key: "dash" },
  { value: ".", key: "dot" },
  { value: "_", key: "underscore" },
  { value: " ", key: "space" },
] as const;

function ToggleRow({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <AppText>{label}</AppText>
      <Switch
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        value={value}
        disabled={disabled}
        onValueChange={(v) => {
          haptics.selection();
          onChange(v);
        }}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

export default function GeneratorScreen() {
  const { colors, spacing } = useTheme();
  const { t } = useTranslation(["generator", "common"]);
  const copy = useCopy();
  const [options, setOptions] = useState<Options>(DEFAULT_OPTIONS);
  const [value, setValue] = useState(() => generate(DEFAULT_OPTIONS));
  const { mode, length, letters, numbers, symbols, words, separator, capitalize, includeNumber } = options;

  /** Met à jour une option et régénère immédiatement (pas d'effet de bord). */
  const update = (patch: Partial<Options>) => {
    const next = { ...options, ...patch };
    setOptions(next);
    setValue(generate(next));
  };
  const regenerate = () => setValue(generate(options));
  const setMode = (m: Mode) => update({ mode: m });
  const setLength = (v: number) => update({ length: v });
  const setLetters = (v: boolean) => update({ letters: v });
  const setNumbers = (v: boolean) => update({ numbers: v });
  const setSymbols = (v: boolean) => update({ symbols: v });
  const setWords = (v: number) => update({ words: v });
  const setSeparator = (v: string) => update({ separator: v });
  const setCapitalize = (v: boolean) => update({ capitalize: v });
  const setIncludeNumber = (v: boolean) => update({ includeNumber: v });

  // Au moins un jeu de caractères doit rester actif.
  const activeSets = [letters, numbers, symbols].filter(Boolean).length;

  return (
    <Screen title={t("title")}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: spacing.xxxl }}>
        <Card style={{ gap: spacing.md }}>
          <View style={{ minHeight: 64, justifyContent: "center" }}>
            <PasswordText value={value} size={mode === "password" && length > 28 ? 15 : 19} />
          </View>
          <StrengthMeter password={value} />
          <View style={[styles.row, { gap: spacing.sm }]}>
            <IconButton
              icon="refresh"
              variant="soft"
              haptic
              accessibilityLabel={t("regenerate")}
              onPress={regenerate}
            />
            <Button title={t("common:actions.copy")} icon="copy-outline" onPress={() => void copy(value, t("copiedLabel"))} style={styles.flex} />
          </View>
        </Card>

        <View style={[styles.row, { gap: spacing.sm, justifyContent: "flex-start" }]}>
          <Chip label={t("modes.password")} selected={mode === "password"} onPress={() => setMode("password")} />
          <Chip label={t("modes.passphrase")} selected={mode === "passphrase"} onPress={() => setMode("passphrase")} />
        </View>

        {mode === "password" ? (
          <Card style={{ gap: spacing.lg }}>
            <View style={{ gap: spacing.sm }}>
              <View style={styles.row}>
                <AppText>{t("length")}</AppText>
                <AppText variant="headline">{length}</AppText>
              </View>
              <Slider
                accessibilityLabel={t("lengthA11y")}
                minimumValue={8}
                maximumValue={64}
                step={1}
                value={length}
                onValueChange={setLength}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
            <ToggleRow label={t("letters")} value={letters} onChange={setLetters} disabled={letters && activeSets === 1} />
            <ToggleRow label={t("numbers")} value={numbers} onChange={setNumbers} disabled={numbers && activeSets === 1} />
            <ToggleRow label={t("symbols")} value={symbols} onChange={setSymbols} disabled={symbols && activeSets === 1} />
          </Card>
        ) : (
          <Card style={{ gap: spacing.lg }}>
            <View style={{ gap: spacing.sm }}>
              <View style={styles.row}>
                <AppText>{t("words")}</AppText>
                <AppText variant="headline">{words}</AppText>
              </View>
              <Slider
                accessibilityLabel={t("words")}
                minimumValue={3}
                maximumValue={10}
                step={1}
                value={words}
                onValueChange={setWords}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
            <View style={{ gap: spacing.sm }}>
              <AppText>{t("separator")}</AppText>
              <View style={[styles.row, { gap: spacing.sm, justifyContent: "flex-start", flexWrap: "wrap" }]}>
                {SEPARATORS.map((s) => (
                  <Chip key={s.key} label={t(`separators.${s.key}`)} selected={separator === s.value} onPress={() => setSeparator(s.value)} />
                ))}
              </View>
            </View>
            <ToggleRow label={t("capitalize")} value={capitalize} onChange={setCapitalize} />
            <ToggleRow label={t("includeNumber")} value={includeNumber} onChange={setIncludeNumber} />
          </Card>
        )}
        <AppText variant="caption" color="textMuted" align="center">
          {t("footer")}
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
