import axios from 'axios';

const API_BASE_URL = 'http://localhost:5005/api';

// Axios instance oluştur
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Token eklemek için
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Hata yönetimi
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, sifre) => api.post('/auth/login', { email, sifre }),
  sifreSifirlama: (email) => api.post('/sifre-sifirlama-talebi', { email }),
  sifreYenile: (kullaniciId, data) => api.post(`/kullanici/${kullaniciId}/sifre-yenile`, data),
};

// Profil API
export const profilAPI = {
  get: (kullaniciId) => api.get(`/profil/${kullaniciId}`),
  update: (kullaniciId, data) => api.put(`/profil/${kullaniciId}`, data),
  changePassword: (kullaniciId, data) => api.put(`/profil/${kullaniciId}/sifre`, data),
};

// Şirket API
export const sirketAPI = {
  getAll: () => api.get('/sirket'),
  create: (data) => api.post('/sirket', data),
  getById: (id) => api.get(`/sirket/${id}`),
  update: (id, data) => api.put(`/sirket/${id}`, data),
  getDashboard: (id) => api.get(`/sirket/${id}/dashboard`),
};

// Cari Hesap API
export const cariAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/cari`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/cari`, data),
  getById: (sirketId, cariId) => api.get(`/sirket/${sirketId}/cari/${cariId}`),
  update: (sirketId, cariId, data) => api.put(`/sirket/${sirketId}/cari/${cariId}`, data),
  delete: (sirketId, cariId) => api.delete(`/sirket/${sirketId}/cari/${cariId}`),
};

// Fatura API
export const faturaAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/fatura`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/fatura`, data),
  getById: (sirketId, faturaId) => api.get(`/sirket/${sirketId}/fatura/${faturaId}`),
  update: (sirketId, faturaId, data) => api.put(`/sirket/${sirketId}/fatura/${faturaId}`, data),
  delete: (sirketId, faturaId) => api.delete(`/sirket/${sirketId}/fatura/${faturaId}`),
};

// Gider API
export const giderAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/gider`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/gider`, data),
  getById: (sirketId, faturaId) => api.get(`/sirket/${sirketId}/gider/${faturaId}`),
  getKategoriRaporu: (sirketId, params) => api.get(`/sirket/${sirketId}/gider/kategori-raporu`, { params }),
  update: (sirketId, faturaId, data) => api.put(`/sirket/${sirketId}/gider/${faturaId}`, data),
  delete: (sirketId, faturaId) => api.delete(`/sirket/${sirketId}/gider/${faturaId}`),
};

// Banka/Kasa API
export const bankaKasaAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/banka-kasa`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/banka-kasa`, data),
  getById: (sirketId, hesapId) => api.get(`/sirket/${sirketId}/banka-kasa/${hesapId}`),
  update: (sirketId, hesapId, data) => api.put(`/sirket/${sirketId}/banka-kasa/${hesapId}`, data),
  delete: (sirketId, hesapId) => api.delete(`/sirket/${sirketId}/banka-kasa/${hesapId}`),
};

// Tahsilat/Ödeme API
export const tahsilatOdemeAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/tahsilat-odeme`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/tahsilat-odeme`, data),
  getById: (sirketId, odemeId) => api.get(`/sirket/${sirketId}/tahsilat-odeme/${odemeId}`),
  delete: (sirketId, odemeId) => api.delete(`/sirket/${sirketId}/tahsilat-odeme/${odemeId}`),
};

// Ürün API
export const urunAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/urun`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/urun`, data),
  getById: (sirketId, urunId) => api.get(`/sirket/${sirketId}/urun/${urunId}`),
  update: (sirketId, urunId, data) => api.put(`/sirket/${sirketId}/urun/${urunId}`, data),
  updateStok: (sirketId, urunId, data) => api.post(`/sirket/${sirketId}/urun/${urunId}/stok`, data),
  delete: (sirketId, urunId) => api.delete(`/sirket/${sirketId}/urun/${urunId}`),
};

// Rapor API
export const raporAPI = {
  getKDV: (sirketId, baslangic, bitis) => api.get(`/sirket/${sirketId}/rapor/kdv?baslangic_tarih=${baslangic}&bitis_tarih=${bitis}`),
  getKarlilik: (sirketId, baslangic, bitis) => api.get(`/sirket/${sirketId}/rapor/karlilik?baslangic_tarih=${baslangic}&bitis_tarih=${bitis}`),
  getGenel: (sirketId) => api.get(`/sirket/${sirketId}/rapor/genel`),
};

// Kullanıcı API
export const kullaniciAPI = {
  getAll: (sirketId, params) => api.get(`/sirket/${sirketId}/kullanici`, { params }),
  create: (sirketId, data) => api.post(`/sirket/${sirketId}/kullanici`, data),
  getById: (sirketId, kullaniciId) => api.get(`/sirket/${sirketId}/kullanici/${kullaniciId}`),
  update: (sirketId, kullaniciId, data) => api.put(`/sirket/${sirketId}/kullanici/${kullaniciId}`, data),
  delete: (sirketId, kullaniciId) => api.delete(`/sirket/${sirketId}/kullanici/${kullaniciId}`),
  durumDegistir: (kullaniciId, data) => api.post(`/kullanici/${kullaniciId}/durum-degistir`, data),
};

// Roller API
export const rollerAPI = {
  getAll: () => api.get('/roller'),
};

export default api;
