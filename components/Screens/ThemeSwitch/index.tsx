import Header from "@/components/Reusables/Header";
import { useColorScheme } from "@/hooks/useColorScheme";
import useThemeStore, { ThemeMode } from "@/utils/store/themeStore";
import { makeStyles } from "@/utils/theme/makeStyles";
import { useTheme } from "@/utils/theme/useTheme";
import React from "react";
import {
  SafeAreaView,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle
} from "react-native";

type ThemeOptionProps = {
  label: string;
  description: string;
  value: ThemeMode;
  active: boolean;
  onPress: (value: ThemeMode) => void;
};

const ThemeOption = ({
  label,
  description,
  value,
  active,
  onPress,
}: ThemeOptionProps) => {
  const { theme } = useTheme();
  const styles = madeStyles(theme);

  return (
    <TouchableOpacity
      style={styles.optionRow}
      activeOpacity={0.7}
      onPress={() => onPress(value)}
    >
      <View style={styles.optionText}>
        <Text style={styles.optionLabel}>{label}</Text>
        <Text style={styles.optionDescription}>{description}</Text>
      </View>
      <View style={[styles.radio, active && styles.radioActive]}>
        {active && <View style={styles.radioDot} />}
      </View>
    </TouchableOpacity>
  );
};

const ThemeSwitch = () => {
  const { theme, themeMode } = useTheme();
  const styles = madeStyles(theme);
  const { setThemeMode } = useThemeStore();
  const systemColorScheme = useColorScheme();

  const getEffectiveTheme = (): "light" | "dark" => {
    if (themeMode === "system") {
      return systemColorScheme === "dark" ? "dark" : "light";
    }
    return themeMode;
  };

  const effectiveTheme = getEffectiveTheme();
  const activeMode = themeMode;
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Theme" />

      <View style={styles.screenContainer}>
        <View style={styles.intro}>
          <Text style={styles.title}>Choose your appearance</Text>
          <Text style={styles.subtitle}>
            {themeMode === "system"
              ? `System theme is ${effectiveTheme === "dark" ? "dark" : "light"} right now`
              : `You are using ${effectiveTheme} mode`}
          </Text>
        </View>

        <View style={styles.options}>
          <ThemeOption
            label="Light"
            description="Bright, clean background"
            value="light"
            active={activeMode === "light"}
            onPress={setThemeMode}
          />
          <View style={styles.divider} />
          <ThemeOption
            label="Dark"
            description="Reduced glare for night"
            value="dark"
            active={activeMode === "dark"}
            onPress={setThemeMode}
          />
          <View style={styles.divider} />
          <ThemeOption
            label="System"
            description="Follows device setting"
            value="system"
            active={activeMode === "system"}
            onPress={setThemeMode}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ThemeSwitch;

const madeStyles = makeStyles((theme) => {
  return {
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: theme.statusBarHeight,
    } as ViewStyle,
    screenContainer: {
      flex: 1,
      paddingHorizontal: theme.vw(4),
      paddingTop: theme.vh(2),
      paddingBottom: theme.vh(4),
    } as ViewStyle,
    intro: {
      marginBottom: theme.vh(4),
    } as ViewStyle,
    title: {
      fontSize: theme.fontSizes.mediumLarge,
      fontWeight: theme.fontWeights.bold,
      fontFamily: theme.fontFamily.bold,
      color: theme.colors.text,
    } as TextStyle,
    subtitle: {
      marginTop: theme.vh(1),
      fontSize: theme.fontSizes.small,
      fontFamily: theme.fontFamily.regular,
      color: theme.colors.mutedForeground,
      marginBottom: theme.vh(2),
    } as TextStyle,
    options: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.vw(4),
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.vw(4),
    } as ViewStyle,
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.vh(2),
    } as ViewStyle,
    optionText: {
      flex: 1,
    } as ViewStyle,
    optionLabel: {
      fontSize: theme.fontSizes.medium,
      fontFamily: theme.fontFamily.medium,
      color: theme.colors.text,
    } as TextStyle,
    optionDescription: {
      marginTop: theme.vh(0.4),
      fontSize: theme.fontSizes.small,
      fontFamily: theme.fontFamily.regular,
      color: theme.colors.mutedForeground,
    } as TextStyle,
    divider: {
      height: 1,
      backgroundColor: theme.colors.border,
    } as ViewStyle,
    radio: {
      width: theme.vw(5),
      height: theme.vw(5),
      borderRadius: theme.vw(2.5),
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: theme.vw(3),
    } as ViewStyle,
    radioActive: {
      borderColor: theme.colors.primary,
    } as ViewStyle,
    radioDot: {
      width: theme.vw(2.6),
      height: theme.vw(2.6),
      borderRadius: theme.vw(1.3),
      backgroundColor: theme.colors.primary,
    } as ViewStyle,
  };
});
