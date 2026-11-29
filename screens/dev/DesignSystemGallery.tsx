import { useState } from "react";
import { ScrollView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import toaster from "../../components/toaster";
import {
  AppText,
  Avatar,
  Button,
  Card,
  Chip,
  EmptyState,
  IconButton,
  ListItem,
  ListItemSkeleton,
  StrengthMeter,
  TextField,
} from "../../components/ui";
import { type ThemePreference, useTheme } from "../../theme";

const SITES = ["Github", "Netflix", "Amazon", "Wifi maison"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="caption" color="textMuted">
        {title.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

/** Galerie de dev : aperçu des composants en clair et en sombre. */
export default function DesignSystemGallery() {
  const theme = useTheme();
  const { colors, spacing } = theme;
  const [password, setPassword] = useState("kT7#pQ2x@Lm9vR");
  const [filter, setFilter] = useState("Tout");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={theme.scheme === "dark" ? "light-content" : "dark-content"} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.xl }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <AppText variant="display">Coffre</AppText>
          <View style={{ flexDirection: "row", gap: spacing.xs }}>
            {(["light", "dark", "system"] as ThemePreference[]).map((pref) => (
              <Chip
                key={pref}
                label={{ light: "Clair", dark: "Sombre", system: "Auto" }[pref]}
                selected={theme.preference === pref}
                onPress={() => theme.setPreference(pref)}
              />
            ))}
          </View>
        </View>

        <Section title="Recherche et filtres">
          <TextField label="Rechercher" icon="search" placeholder="Github, Netflix…" />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            {["Tout", "Favoris", "Notes"].map((label, i) => (
              <Chip
                key={label}
                label={label}
                count={[24, 5, 3][i]}
                selected={filter === label}
                onPress={() => setFilter(label)}
              />
            ))}
          </View>
        </Section>

        <Section title="Liste">
          <Card padded={false}>
            {SITES.map((site, i) => (
              <ListItem
                key={site}
                title={site}
                subtitle={i === 3 ? "Note sécurisée" : "r.kone"}
                leading={<Avatar name={site} />}
                divider={i < SITES.length - 1}
                onPress={() => toaster("info", site, "Ouverture de la fiche")}
                trailing={
                  <IconButton
                    icon="copy-outline"
                    accessibilityLabel={`Copier le mot de passe ${site}`}
                    onPress={() => toaster("success", "Copié", "Effacé dans 30 s")}
                  />
                }
              />
            ))}
            <ListItemSkeleton />
          </Card>
        </Section>

        <Section title="Champs">
          <TextField
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureToggle
            autoCapitalize="none"
          />
          <StrengthMeter password={password} />
          <TextField label="Site web" value="github" error="Veuillez renseigner un url valide." />
        </Section>

        <Section title="Boutons">
          <Button title="Enregistrer" icon="checkmark" onPress={() => toaster("success", "Enregistré", "Identifiant mis à jour")} fullWidth />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <Button title="Annuler" variant="secondary" onPress={() => undefined} style={{ flex: 1 }} />
            <Button title="Supprimer" variant="danger" icon="trash-outline" onPress={() => toaster("error", "Supprimé", "L'identifiant a été supprimé")} style={{ flex: 1 }} />
          </View>
          <Button title="Mot de passe oublié ?" variant="ghost" onPress={() => undefined} />
          <Button title="Connexion" loading onPress={() => undefined} fullWidth />
        </Section>

        <Section title="État vide">
          <Card>
            <EmptyState
              icon="key-outline"
              title="Ajoutez votre premier identifiant"
              description="Vos mots de passe sont chiffrés et accessibles depuis tous vos appareils."
              action={{ label: "Ajouter un identifiant", onPress: () => undefined }}
            />
          </Card>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
