import type { Page, APIRequestContext } from '@playwright/test';

export const API_BASE = 'http://127.0.0.1:5000';

export const apiToken = async (page: Page): Promise<string> => {
  const response = await page.request.post(`${API_BASE}/auth/login`, {
    data: { username: 'admin', password: 'admin123' },
  });
  const body = await response.json();
  return body.token as string;
};

export const authHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
});

export const createProduct = async (
  request: APIRequestContext,
  token: string,
  name: string,
  stock: number
) => {
  const response = await request.post(`${API_BASE}/products`, {
    headers: authHeaders(token),
    data: {
      name,
      description: 'Data uji',
      price: 75000,
      category: 'Paper bag',
      stock,
    },
  });
  const body = (await response.json()) as { _id?: string; data?: { _id: string } };
  return { _id: body.data?._id || body._id || '' };
};

export const createFeatured = async (
  request: APIRequestContext,
  token: string,
  nama: string,
  link: string,
  stock: number
) => {
  await request.post(`${API_BASE}/home/featured-products`, {
    headers: authHeaders(token),
    data: {
      nama,
      url: '/seed/hero1.png',
      link,
      price: 75000,
      stock,
    },
  });
};
