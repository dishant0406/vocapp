export interface PaymentPackage {
  id: string;
  code: string;
  name: string;
  credits: number;
  description: string;
  amount: number;
  currency: string;
  pricing: unknown[];
}

export interface PaymentProvider {
  provider: string;
  displayName: string;
  logoUrl?: string;
  supportedCurrencies: string[];
}

export interface Order {
  id: string;
  amount: number | string;
  credits: number;
  package: string;
  provider: string;
  status: string;
  description: string;
  currency?: string;
  providerOrderId?: string | null;
  providerPaymentId?: string | null;
  payerEmail?: string | null;
  providerData?: {
    polarCheckoutData?: {
      url?: string;
    };
    [key: string]: unknown;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface GetOrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: Order[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalOrders: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    order: Order;
    paymentUrl: string;
  };
}

export interface GetOrderResponse {
  success: boolean;
  message: string;
  data: {
    order: Order;
  };
}

export interface GetPackagesResponse {
  success: boolean;
  message: string;
  data: {
    plans: PaymentPackage[];
  };
}

export interface GetProvidersResponse {
  success: boolean;
  message: string;
  data: {
    providers: PaymentProvider[];
  };
}
