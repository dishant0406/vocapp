import { makeStyles, useTheme } from "@/utils/theme/useTheme";
import React from "react";
import { ActivityIndicator, Text, TextStyle, View, ViewStyle } from "react-native";

type LoaderProps = {
  text?: string;
  indicator?: React.ReactNode;
};

const Loader = ({ text, indicator }: LoaderProps) => {
  const { theme } = useTheme();
  const styles = madeStyles(theme);
  return (
    <View style={styles.container}>
      <View style={styles.indicator}>
        {indicator || <ActivityIndicator size="large" color={theme.colors.primary} />}
      </View>
      {text ? <Text style={styles.text}>{text}</Text> : null}
    </View>
  );
};

const madeStyles = makeStyles((theme) => {
  return {
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: theme.vw(6),
    },
    indicator: {
      marginBottom: theme.vh(1.2),
    } as ViewStyle,
    text: {
      fontSize: theme.fontSizes.small,
      color: theme.colors.mutedForeground,
      textAlign: "center",
    } as TextStyle,
  };
});

export default Loader;
