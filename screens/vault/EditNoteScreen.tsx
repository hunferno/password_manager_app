import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Formik } from "formik";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Button, TextField } from "../../components/ui";
import { useVault } from "../../features/vault/VaultContext";
import type { NoteInput } from "../../features/vault/vaultTypes";
import { secureTextForm } from "../../models/secureTextFormStruct";
import type { VaultStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<VaultStackParamList, "EditNote">;

export default function EditNoteScreen({ navigation, route }: Props) {
  const { spacing, colors, radius } = useTheme();
  const { getItem, saveNote } = useVault();
  const id = route.params?.id;
  const existing = id ? getItem("note", id) : undefined;
  const current = existing?.kind === "note" ? existing : undefined;
  const [apiError, setApiError] = useState("");

  const initialValues: NoteInput = { title: current?.title ?? "", text: current?.text ?? "" };

  return (
    <Screen showBack headerTitle={current ? "Modifier la note" : "Nouvelle note"}>
      <Formik
        initialValues={initialValues}
        validationSchema={secureTextForm}
        enableReinitialize
        onSubmit={async (values) => {
          setApiError("");
          const result = await saveNote({ title: values.title.trim(), text: values.text }, current?.id);
          if (!result.ok) {
            setApiError(result.message);
            return;
          }
          toaster("success", current ? "Note modifiée" : "Note ajoutée", values.title.trim());
          navigation.goBack();
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, submitCount }) => (
          <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }}
            >
              {apiError ? (
                <View style={{ backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md }} accessibilityRole="alert">
                  <AppText color="danger">{apiError}</AppText>
                </View>
              ) : null}
              <TextField
                label="Titre"
                placeholder="Wifi maison"
                value={values.title}
                onChangeText={handleChange("title")}
                onBlur={handleBlur("title")}
                error={(touched.title || submitCount > 0) && errors.title ? errors.title : undefined}
              />
              <TextField
                label="Contenu"
                placeholder="Saisissez le texte à protéger"
                value={values.text}
                onChangeText={handleChange("text")}
                multiline
                textAlignVertical="top"
                numberOfLines={8}
              />
              <Button
                title={current ? "Enregistrer" : "Ajouter"}
                icon="checkmark"
                size="lg"
                loading={isSubmitting}
                onPress={() => handleSubmit()}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Formik>
    </Screen>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
