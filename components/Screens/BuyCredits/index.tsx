import Header from "@/components/Reusables/Header";
import Loader from "@/components/Reusables/Loader";
import { Button } from "@/components/Micro/Button";
import { makeStyles, useTheme } from "@/utils/theme/useTheme";
import { getPaymentPackages, createOrder } from "@/utils/api/calls";
import handleApiCall from "@/utils/api/apiHandler";
import { PaymentPackage, CreateOrderResponse, GetPackagesResponse } from "@/utils/types/order";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ViewStyle,
  View,
  Text,
  TextStyle,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

type Props = {};

const BuyCredits = (props: Props) => {
  const { theme } = useTheme();
  const styles = madeStyles(theme);
  const router = useRouter();
  
  const [packages, setPackages] = useState<PaymentPackage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [creatingOrderId, setCreatingOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    await handleApiCall<GetPackagesResponse>(
      getPaymentPackages,
      [],
      {
        setLoading,
        onSuccess: (data: GetPackagesResponse) => {
          console.log("Packages loaded:", data);
          setPackages(Array.isArray(data.data?.plans) ? data.data.plans : []);
        },
        onError: (errorCode?: string, message?: string) => {
          console.error("Failed to load packages:", errorCode, message);
          Alert.alert("Error", "Failed to load payment packages");
        },
        showErrorToast: true,
      }
    );
  };

  const handleCreateOrder = async (packageType: string) => {
    if (!packageType || creatingOrderId) return;

    console.log("Creating order for package:", packageType);
    setCreatingOrderId(packageType);
    
    await handleApiCall<CreateOrderResponse>(
      createOrder,
      [packageType, "POLAR"], // Using Polar as default provider
      {
        onSuccess: (data: CreateOrderResponse) => {
          console.log("Order created successfully:", data);
          router.push({
            pathname: "/payment",
            params: {
              orderId: data.data.order.id,
              paymentUrl: data.data.paymentUrl,
            },
          });
        },
        onError: (errorCode?: string, message?: string, rawError?: any) => {
          console.error("Failed to create order:", errorCode, message, rawError);
          Alert.alert("Error", message || "Failed to create order");
        },
        showErrorToast: true,
        final: () => {
          setCreatingOrderId(null);
        },
      }
    );
  };

  const renderPackageCard = (pkg: PaymentPackage) => {
    const isSelected = selectedPackage === pkg.code;
    const isCreating = creatingOrderId === pkg.code;
    const isDisabled = !!creatingOrderId && !isCreating;
    
    return (
      <TouchableOpacity
        key={pkg.id}
        style={[styles.packageCard, isSelected && styles.selectedPackageCard]}
        onPress={() => setSelectedPackage(pkg.code)}
        disabled={isDisabled}
      >
        <View style={styles.packageHeader}>
          <Text style={styles.packageType}>{pkg.name}</Text>
          <Text style={styles.packageAmount}>${pkg.amount}</Text>
        </View>
        <Text style={styles.packageCredits}>{pkg.credits} Credits</Text>
        <Text style={styles.packageDescription}>{pkg.description}</Text>
        
        <Button
          variant={isSelected ? "default" : "outline"}
          style={styles.selectButton}
          onPress={() => handleCreateOrder(pkg.code)}
          loading={isCreating}
          disabled={isDisabled}
        >
          Buy Now
        </Button>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Buy Credits" />
      {loading ? (
        <View style={styles.loaderWrap}>
          <Loader text="Loading packages..." />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <Text style={styles.title}>Choose Your Credit Package</Text>
            <Text style={styles.subtitle}>
              Select a package to purchase credits and start creating podcasts
            </Text>

            <View style={styles.packagesContainer}>
              {packages.map(renderPackageCard)}
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.infoTitle}>How it works:</Text>
              <Text style={styles.infoText}>
                • Select a credit package above{"\n"}
                • Complete payment through Polar{"\n"}
                • Credits will be added to your account{"\n"}
                • Use credits to create new podcasts
              </Text>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default BuyCredits;

const madeStyles = makeStyles((theme) => {
  return {
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: theme.statusBarHeight,
    } as ViewStyle,
    scrollContainer: {
      flex: 1,
    } as ViewStyle,
    content: {
      padding: theme.vw(3),
    } as ViewStyle,
    loaderWrap: {
      flex: 1,
      paddingHorizontal: theme.vw(3),
    } as ViewStyle,
    title: {
      fontSize: theme.fontSizes.mediumLarge,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.text,
      textAlign: "center",
      marginBottom: theme.vh(0.5),
    } as TextStyle,
    subtitle: {
      fontSize: theme.fontSizes.small,
      color: theme.colors.mutedForeground,
      textAlign: "center",
      marginBottom: theme.vh(2),
      lineHeight: theme.fontSizes.small * 1.4,
    } as TextStyle,
    packagesContainer: {
      gap: theme.vh(1.5),
    } as ViewStyle,
    packageCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.vw(2),
      padding: theme.vw(3),
      borderWidth: 1,
      borderColor: theme.colors.border,
    } as ViewStyle,
    selectedPackageCard: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.accent,
    } as ViewStyle,
    packageHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: theme.vh(0.5),
    } as ViewStyle,
    packageType: {
      fontSize: theme.fontSizes.medium,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.text,
      textTransform: "capitalize",
    } as TextStyle,
    packageAmount: {
      fontSize: theme.fontSizes.mediumLarge,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.primary,
    } as TextStyle,
    packageCredits: {
      fontSize: theme.fontSizes.small,
      fontWeight: theme.fontWeights.medium,
      color: theme.colors.text,
      marginBottom: theme.vh(0.3),
    } as TextStyle,
    packageDescription: {
      fontSize: theme.fontSizes.extraSmall,
      color: theme.colors.mutedForeground,
      marginBottom: theme.vh(1),
      lineHeight: theme.fontSizes.extraSmall * 1.4,
    } as TextStyle,
    selectButton: {
      width: "100%",
    } as ViewStyle,
    infoContainer: {
      marginTop: theme.vh(2),
      padding: theme.vw(3),
      backgroundColor: theme.colors.card,
      borderRadius: theme.vw(2),
    } as ViewStyle,
    infoTitle: {
      fontSize: theme.fontSizes.small,
      fontWeight: theme.fontWeights.bold,
      color: theme.colors.text,
      marginBottom: theme.vh(0.5),
    } as TextStyle,
    infoText: {
      fontSize: theme.fontSizes.extraSmall,
      color: theme.colors.mutedForeground,
      lineHeight: theme.fontSizes.extraSmall * 1.4,
    } as TextStyle,
  };
});
