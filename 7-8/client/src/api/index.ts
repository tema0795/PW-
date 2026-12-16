const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Ошибка сервера: ${response.statusText}`);
    }
    return await response.json();
  } catch (error: any) {
    console.error(`[API Error] ${options.method || 'GET'} ${url}:`, error.message);
    throw error;
  }
}

// Dashboard
export interface DashboardStats {
  user: string;
  stats: { label: string; value: string; note: string; icon: string }[];
  appointments: any[];
  attentionItems: { id: string; type: string; icon: string; title: string; subtitle: string; time: string }[];
}

export const getDashboardData = () => request<DashboardStats>('/dashboard/stats');
export const getReportsData = () => request<any>('/dashboard/reports');

// Appointments
export const getAppointments = (search = '') =>
  request<any[]>(`/appointments${search ? `?search=${encodeURIComponent(search)}` : ''}`);
export const createAppointment = (data: any) =>
  request<any>('/appointments', { method: 'POST', body: JSON.stringify(data) });
export const updateAppointment = (id: string, data: any) =>
  request<any>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteAppointment = (id: string) =>
  request<any>(`/appointments/${id}`, { method: 'DELETE' });

// Orders
export const getOrders = (status = 'Все', search = '') => {
  const params = new URLSearchParams();
  if (status && status !== 'Все') params.append('status', status);
  if (search) params.append('search', search);
  const qs = params.toString();
  return request<{ orders: any[]; tabs: { label: string; count: number }[] }>(`/orders${qs ? `?${qs}` : ''}`);
};
export const createOrder = (data: any) =>
  request<any>('/orders', { method: 'POST', body: JSON.stringify(data) });
export const updateOrder = (id: string, data: any) =>
  request<any>(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteOrder = (id: string) =>
  request<any>(`/orders/${id}`, { method: 'DELETE' });

// Clients
export const getClients = (search = '', page = 1) => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  params.append('page', String(page));
  return request<{ clients: any[]; total: number; page: number; pages: number }>(`/clients?${params.toString()}`);
};
export const createClient = (data: any) =>
  request<any>('/clients', { method: 'POST', body: JSON.stringify(data) });
export const updateClient = (id: string, data: any) =>
  request<any>(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteClient = (id: string) =>
  request<any>(`/clients/${id}`, { method: 'DELETE' });

// Vehicles
export const getVehicles = (search = '', status = '') => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status && status !== 'Все автомобили' && status !== 'Все') params.append('status', status);
  const qs = params.toString();
  return request<any[]>(`/vehicles${qs ? `?${qs}` : ''}`);
};
export const createVehicle = (data: any) =>
  request<any>('/vehicles', { method: 'POST', body: JSON.stringify(data) });
export const updateVehicle = (id: string, data: any) =>
  request<any>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteVehicle = (id: string) =>
  request<any>(`/vehicles/${id}`, { method: 'DELETE' });

// Services
export const getServices = (search = '', category = '') => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'Все категории' && category !== 'Все') params.append('category', category);
  const qs = params.toString();
  return request<any[]>(`/services${qs ? `?${qs}` : ''}`);
};
export const createService = (data: any) =>
  request<any>('/services', { method: 'POST', body: JSON.stringify(data) });
export const updateService = (id: string, data: any) =>
  request<any>(`/services/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteService = (id: string) =>
  request<any>(`/services/${id}`, { method: 'DELETE' });

// Parts
export const getParts = (search = '', status = '') => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status && status !== 'Все категории' && status !== 'Все') params.append('status', status);
  const qs = params.toString();
  return request<{ parts: any[]; totalCount: number; lowStockCount: number }>(`/parts${qs ? `?${qs}` : ''}`);
};
export const createPart = (data: any) =>
  request<any>('/parts', { method: 'POST', body: JSON.stringify(data) });
export const updatePart = (id: string, data: any) =>
  request<any>(`/parts/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePart = (id: string) =>
  request<any>(`/parts/${id}`, { method: 'DELETE' });

// Payments
export const getPayments = (search = '', status = '') => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status && status !== 'Все оплаты' && status !== 'Все') params.append('status', status);
  const qs = params.toString();
  return request<{
    payments: any[];
    stats: { servicesCost: number; partsCost: number; totalSum: number; paidSum: number };
  }>(`/payments${qs ? `?${qs}` : ''}`);
};
export const createPayment = (data: any) =>
  request<any>('/payments', { method: 'POST', body: JSON.stringify(data) });
export const updatePayment = (id: string, data: any) =>
  request<any>(`/payments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePayment = (id: string) =>
  request<any>(`/payments/${id}`, { method: 'DELETE' });

// Settings
export const getSettings = () => request<any>('/settings');
export const updateSettings = (data: any) =>
  request<any>('/settings', { method: 'PUT', body: JSON.stringify(data) });
