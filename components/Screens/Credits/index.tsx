import { Button } from "@/components/Micro/Button";
import Header from "@/components/Reusables/Header";
import Loader from "@/components/Reusables/Loader";
import handleApiCall from "@/utils/api/apiHandler";
import { getUserOrders } from "@/utils/api/calls";
import { makeStyles, useTheme } from "@/utils/theme/useTheme";
import { GetOrdersResponse, Order } from "@/utils/types/order";
import { Add01Icon } from "@hugeicons/core-free-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

type Props = {};

const Credits = (props: Props) => {
  const { theme } = useTheme();
  const styles = madeStyles(theme);
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersLoadingMore, setOrdersLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalOrders, setTotalOrders] = useState(0);
  const ordersLimit = 5;

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async (page: number = 1) => {
    await handleApiCall<GetOrdersResponse>(getUserOrders, [page, ordersLimit], {
      setLoading: page === 1 ? setOrdersLoading : setOrdersLoadingMore,
      onSuccess: (data: GetOrdersResponse) => {
        const nextOrders = data.data.orders || [];
        setOrders((prev) =>
          page === 1 ? nextOrders : [...prev, ...nextOrders],
        );
        setCurrentPage(data.data.pagination?.currentPage ?? page);
        setHasNextPage(Boolean(data.data.pagination?.hasNextPage));
        setTotalOrders(data.data.pagination?.totalOrders ?? nextOrders.length);
      },
      onError: (errorCode?: string, message?: string) => {
        console.error("Failed to load orders:", errorCode, message);
        // Don't show alert for orders loading error, might be empty
      },
      showErrorToast: false,
    });
  };

  const handleBuyCreditsPress = () => {
    router.push("/buy-credits" as any);
  };

  const handleLoadMore = () => {
    if (ordersLoadingMore || !hasNextPage) return;
    loadOrders(currentPage + 1);
  };

  const isPaidStatus = (status: string) => {
    const normalized = status.toLowerCase();
    return normalized.includes("paid") || normalized.includes("completed");
  };

  const getPaymentUrl = (order: Order) => {
    return (
      order.providerData?.polarCheckoutData?.url ||
      (order as unknown as { paymentUrl?: string }).paymentUrl
    );
  };

  const handlePayNow = (order: Order) => {
    const url = getPaymentUrl(order);
    if (!url) return;
    Linking.openURL(url).catch(() => undefined);
  };

  const formatAmount = (amount: number | string, currency?: string) => {
    const parsed = typeof amount === "string" ? Number(amount) : amount;
    const normalizedCurrency = currency ? currency.toUpperCase() : "USD";
    if (Number.isFinite(parsed)) {
      try {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: normalizedCurrency,
          maximumFractionDigits: 2,
        }).format(parsed);
      } catch {
        return `${normalizedCurrency} ${parsed.toFixed(2)}`;
      }
    }
    return `${normalizedCurrency} ${amount}`;
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderHeaderText}>
          <Text style={styles.orderPackage}>{item.package}</Text>
          <Text style={styles.orderCredits}>{item.credits} credits</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.orderMetaRow}>
        <Text style={styles.orderAmount}>
          {formatAmount(item.amount, item.currency)}
        </Text>
        <Text style={styles.orderDate}>
          {new Date(item.createdAt).toLocaleString()}
        </Text>
      </View>
      {!isPaidStatus(item.status) && getPaymentUrl(item) ? (
        <View style={styles.orderActions}>
          <Button
            variant="outline"
            size="sm"
            style={styles.payNowButton}
            onPress={() => handlePayNow(item)}
          >
            Pay Now
          </Button>
        </View>
      ) : null}
    </View>
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "paid":
        return theme.colors.tssecondary;
      case "pending":
        return theme.colors.tsprimary;
      case "failed":
      case "cancelled":
        return theme.colors.destructive;
      default:
        return theme.colors.muted;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Credits"
        rightIcon={Add01Icon}
        onRightPress={handleBuyCreditsPress}
        rightAccessibilityLabel="Buy credits"
      />

      {ordersLoading && orders.length === 0 ? (
        <View style={styles.loaderWrap}>
          <Loader text="Loading orders..." />
        </View>
      ) : (
        <View style={styles.listWrapper}>
          <View style={styles.ordersHeader}>
            <View style={styles.ordersSection}>
              <Text style={styles.sectionTitle}>My Orders</Text>
              <Text style={styles.sectionSubtitle}>
                {totalOrders > 0 ? `${totalOrders} total orders` : " "}
              </Text>
            </View>
          </View>
          <FlatList
            data={orders}
            renderItem={renderOrderItem}
            keyExtractor={(item, index) =>
              item.id ? `${item.id}-${index}` : `order-${index}`
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No orders yet</Text>
                <Text style={styles.emptyStateSubtext}>
                  Start by purchasing your first credit package
                </Text>
              </View>
            }
            ListFooterComponent={
              hasNextPage ? (
                <View style={styles.loadMoreSection}>
                  <Button
                    style={styles.loadMoreButton}
                    onPress={handleLoadMore}
                  >
                    {ordersLoadingMore ? "Loading..." : "Load More"}
                  </Button>
                </View>
              ) : null
            }
            ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default Credits;

const madeStyles = makeStyles((theme) => {
  return {
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: theme.statusBarHeight,
    } as ViewStyle,
    listWrapper: {
      flex: 1,
    } as ViewStyle,
    ordersHeader: {
      paddingHorizontal: theme.vw(3),
      paddingTop: theme.vh(1),
      paddingBottom: theme.vh(1.5),
    } as ViewStyle,
    content: {
      padding: theme.vw(3),
      flexGrow: 1,
    } as ViewStyle,
    loaderWrap: {
      flex: 1,
      paddingHorizontal: theme.vw(3),
    } as ViewStyle,

    // Orders Section
    ordersSection: {} as ViewStyle,
    sectionTitle: {
      fontSize: theme.fontSizes.mediumLarge,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.text,
      marginBottom: theme.vh(0.5),
    } as TextStyle,
    sectionSubtitle: {
      fontSize: theme.fontSizes.small,
      color: theme.colors.mutedForeground,
    } as TextStyle,
    listSeparator: {
      height: theme.vh(1),
    } as ViewStyle,
    orderCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.vw(2),
      padding: theme.vw(3),
      borderWidth: 1,
      borderColor: theme.colors.border,
    } as ViewStyle,
    orderHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: theme.vw(2),
      marginBottom: theme.vh(1),
    } as ViewStyle,
    orderHeaderText: {
      flex: 1,
    } as ViewStyle,
    orderPackage: {
      fontSize: theme.fontSizes.medium,
      fontWeight: theme.fontWeights.medium,
      color: theme.colors.text,
      textTransform: "capitalize",
    } as TextStyle,
    orderCredits: {
      fontSize: theme.fontSizes.extraSmall,
      color: theme.colors.mutedForeground,
      marginTop: theme.vh(0.3),
    } as TextStyle,
    statusBadge: {
      paddingHorizontal: theme.vw(2),
      paddingVertical: theme.vh(0.3),
      borderRadius: theme.vw(1),
    } as ViewStyle,
    statusText: {
      fontSize: theme.fontSizes.extraSmall,
      fontWeight: theme.fontWeights.medium,
      color: theme.colors.background,
      textTransform: "uppercase",
    } as TextStyle,
    orderMetaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: theme.vh(0.5),
    } as ViewStyle,
    orderAmount: {
      fontSize: theme.fontSizes.medium,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.primary,
    } as TextStyle,
    orderDate: {
      fontSize: theme.fontSizes.extraSmall,
      color: theme.colors.mutedForeground,
    } as TextStyle,
    orderActions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginTop: theme.vh(0.5),
    } as ViewStyle,
    payNowButton: {
      paddingHorizontal: theme.vw(4),
    } as ViewStyle,

    // Empty State
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.vh(4),
    } as ViewStyle,
    emptyStateText: {
      fontSize: theme.fontSizes.medium,
      fontWeight: theme.fontWeights.medium,
      color: theme.colors.text,
      marginBottom: theme.vh(0.5),
    } as TextStyle,
    emptyStateSubtext: {
      fontSize: theme.fontSizes.small,
      color: theme.colors.mutedForeground,
      textAlign: "center",
    } as TextStyle,

    // Load More
    loadMoreSection: {
      paddingVertical: theme.vh(2),
    } as ViewStyle,
    loadMoreButton: {
      width: "100%",
    } as ViewStyle,
  };
});
