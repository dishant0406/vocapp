import handleApiCall from "@/utils/api/apiHandler";
import { getOrderById } from "@/utils/api/calls";
import { makeStyles } from "@/utils/theme/makeStyles";
import { useTheme } from "@/utils/theme/useTheme";
import { GetOrderResponse } from "@/utils/types/order";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { SafeAreaView, Text, TextStyle, View, ViewStyle } from "react-native";

const Payment = () => {
  const { theme, themeMode } = useTheme();
  const styles = madeStyles(theme);
  const router = useRouter();
  const { orderId, paymentUrl } = useLocalSearchParams<{
    orderId?: string;
    paymentUrl?: string;
  }>();

  const didOpenRef = useRef(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inFlightRef = useRef(false);
  const settledRef = useRef(false);

  const resolvedOrderId = useMemo(() => {
    if (!orderId) return "";
    return Array.isArray(orderId) ? orderId[0] : orderId;
  }, [orderId]);

  const resolvedUrl = useMemo(() => {
    if (!paymentUrl) return "";
    const raw = Array.isArray(paymentUrl) ? paymentUrl[0] : paymentUrl;
    let decoded;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      decoded = raw;
    }

    // Add theme parameter
    try {
      const url = new URL(decoded);
      url.searchParams.set("theme", themeMode);
      return url.toString();
    } catch {
      // If URL parsing fails, append manually
      const separator = decoded.includes("?") ? "&" : "?";
      return `${decoded}${separator}theme=${themeMode}`;
    }
  }, [paymentUrl, themeMode]);

  const isPaidStatus = (rawStatus: string) => {
    const normalized = rawStatus.toLowerCase();
    return normalized.includes("paid") || normalized.includes("completed");
  };

  const checkStatus = useCallback(async () => {
    if (!resolvedOrderId || inFlightRef.current || settledRef.current) return;
    inFlightRef.current = true;

    await handleApiCall<GetOrderResponse>(getOrderById, [resolvedOrderId], {
      onSuccess: (data: GetOrderResponse) => {
        const currentStatus = data.data.order.status || "pending";
        if (isPaidStatus(currentStatus)) {
          settledRef.current = true;
          router.back();
        }
      },
      showErrorToast: false,
      final: () => {
        inFlightRef.current = false;
      },
    });
  }, [resolvedOrderId, router]);

  useEffect(() => {
    if (!resolvedOrderId) return;
    checkStatus();
    pollingRef.current = setInterval(checkStatus, 3000);
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [checkStatus, resolvedOrderId]);

  useEffect(() => {
    if (!resolvedUrl || didOpenRef.current) return;
    didOpenRef.current = true;
    Linking.openURL(resolvedUrl).catch(() => {
      didOpenRef.current = false;
    });
  }, [resolvedUrl]);

  if (!resolvedOrderId || !resolvedUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            Missing payment details. Please try again.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.statusContainer}>
        <Text style={styles.statusTitle}>Opening your browser...</Text>
        <Text style={styles.statusText}>
          Complete the payment in your default browser. We'll confirm it here
          once it settles.
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default Payment;

const madeStyles = makeStyles((theme) => {
  return {
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    } as ViewStyle,
    statusContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: theme.vw(6),
    } as ViewStyle,
    statusTitle: {
      textAlign: "center",
      fontSize: theme.fontSizes.medium,
      fontFamily: theme.fontFamily.medium,
      color: theme.colors.text,
      marginBottom: theme.vw(2),
    } as TextStyle,
    statusText: {
      textAlign: "center",
      fontSize: theme.fontSizes.small,
      fontFamily: theme.fontFamily.regular,
      color: theme.colors.mutedForeground,
    } as TextStyle,
    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: theme.vw(6),
    } as ViewStyle,
    errorText: {
      textAlign: "center",
      fontSize: theme.fontSizes.small,
      fontFamily: theme.fontFamily.regular,
      color: theme.colors.mutedForeground,
    } as TextStyle,
  };
});
