import apiClient, { clearAuthToken } from "#/lib/axios";
import type { LoginPayload, LoginResponse } from "#/types/auth";
import type { MenuItemRaw, MenuOptionGroupRaw, MenuOptionsResponse, MenuResponse, } from "#/types/menu";
import type { CreateSalesOrderBody, CreateSalesOrderResult, CreateSalesOrderResponse, QrisCharge, QrisChargeResponse, QrisStatusResponse } from "#/types/salesOrder";
import type { SalesType, SalesTypeResponse } from "#/types/salesType";
import type { TableInformation, TableInformationResponse } from "#/types/table";


export const authApi = {

  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>(
      "/auth/login",
      payload,
    );
    return data;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      clearAuthToken();
    }
  },

  me: async (): Promise<unknown> => {
    const { data } = await apiClient.get("/auth/login/refresh-credentials");
    return data;
  },
};

export const salesTypeApi = {
  getSalesTypes: async (): Promise<SalesType[]> => {
    const { data } = await apiClient.get<SalesTypeResponse>('/master/sales-type')
    return data.data.salesTypes
  },
};


export const tableApi = {
  getTables: async (): Promise<TableInformation[]> => {
    const { data } = await apiClient.get<TableInformationResponse>(
      '/master/table-information',
    )
    return data.data.tables
  },
};

export const salesOrderApi = {
  createSalesOrder: async (
    body: CreateSalesOrderBody,
  ): Promise<CreateSalesOrderResult> => {
    const { data } = await apiClient.post<CreateSalesOrderResponse>(
      "/sales-order/create-sales-order",
      body,
    );
    return data.data
  },
};


export const paymentApi = {
  createQris: async (salesDocument: string): Promise<QrisCharge> => {
    const { data } = await apiClient.post<QrisChargeResponse>('/sales-order/midtrans', {
      bookingID: salesDocument,
    })
    return data.data
  },

  getQrisStatus: async (salesDocument: string): Promise<string> => {
    const { data } = await apiClient.get('/sales-order/midtrans/status', {
      params: { bookingID: salesDocument },
    })
    return data.data[0]?.paymentStatus?.trim() === 'ZPD' ? 'settlement' : 'pending'
  },

  holdOrder: async (salesDocument: string): Promise<void> => {
    await apiClient.post('/sales-order/payment/hold', { bookingID: salesDocument })
  },
}




export const menuApi = {
  getMenu: async (): Promise<MenuItemRaw[]> => {
    const { data } = await apiClient.get<MenuResponse>('/resto/menu')
    return data.data.listMenu
  },

  getMenuOptions: async (materialName: string): Promise<MenuOptionGroupRaw[]> => {
    const { data } = await apiClient.get<MenuOptionsResponse>('/resto/option', {
      params: { materialName },
    })
    return data.data.groups
  },
}