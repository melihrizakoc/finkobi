// Tarih formatlama
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('tr-TR');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleString('tr-TR');
};

export const formatDateForAPI = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

// Para formatlama
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '0,00 ₺';
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(amount);
};

export const formatNumber = (number, decimals = 2) => {
  if (number === null || number === undefined) return '0';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number);
};

// Yüzde formatlama
export const formatPercent = (value) => {
  if (value === null || value === undefined) return '0%';
  return `%${formatNumber(value, 2)}`;
};

// Telefon formatlama
export const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8)}`;
  }
  return phone;
};

// Vergi numarası formatlama
export const formatTaxNumber = (taxNumber) => {
  if (!taxNumber) return '';
  const cleaned = taxNumber.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return taxNumber;
};

// Stok durumu renkleri
export const getStokDurumColor = (durum) => {
  const colors = {
    'Tükendi': 'error',
    'Kritik': 'warning',
    'Düşük': 'info',
    'Normal': 'success',
  };
  return colors[durum] || 'default';
};

// Fatura tipi badge renkleri
export const getFaturaTipColor = (tip) => {
  const colors = {
    'Satış': 'success',
    'Alış': 'primary',
  };
  return colors[tip] || 'default';
};

// Cari tip badge renkleri
export const getCariTipColor = (tip) => {
  const colors = {
    'Müşteri': 'success',      // Yeşil - Müşteriler
    'Tedarikçi': 'error',       // Kırmızı - Tedarikçiler
    'Her ikisi': 'primary',     // Mavi - Her ikisi
  };
  return colors[tip] || 'default';
};

// Hesap tipi badge renkleri
export const getHesapTipColor = (tip) => {
  const colors = {
    'Banka': 'primary',
    'Kasa': 'success',
  };
  return colors[tip] || 'default';
};

// İşlem tipi badge renkleri
export const getIslemTipColor = (tip) => {
  const colors = {
    'Tahsilat': 'success',
    'Ödeme': 'error',
  };
  return colors[tip] || 'default';
};

// Durum badge renkleri
export const getDurumColor = (durum) => {
  const colors = {
    'Aktif': 'success',
    'Pasif': 'error',
    'Beklemede': 'warning',
  };
  return colors[durum] || 'default';
};

// Fatura/Gider durum renkleri
export const getFaturaDurumColor = (durum) => {
  const colors = {
    'Ödendi': 'success',        // Yeşil - Ödeme tamamlandı
    'Beklemede': 'warning',     // Sarı - Ödeme bekliyor
    'Kısmi Ödendi': 'info',     // Mavi - Kısmi ödeme yapıldı
    'İptal': 'error',           // Kırmızı - İptal edildi
  };
  return colors[durum] || 'default';
};

// Rol badge renkleri
export const getRolColor = (rol) => {
  const colors = {
    'sahip': 'error',
    'muhasebeci': 'primary',
    'admin': 'warning',
  };
  return colors[rol] || 'default';
};

// Rol görünen adı
export const getRolLabel = (rol) => {
  const labels = {
    'sahip': 'Sahip',
    'muhasebeci': 'Muhasebeci',
    'admin': 'Admin',
  };
  return labels[rol] || rol;
};

// KDV oranı seçenekleri
export const KDV_ORANLARI = [0, 1, 8, 10, 20];

// Gider kategorileri
export const GIDER_KATEGORILERI = [
  'Kira',
  'Maaş',
  'Elektrik',
  'Su',
  'İnternet',
  'Telefon',
  'Kırtasiye',
  'Temizlik',
  'Nakliye',
  'Bakım-Onarım',
  'Vergi-Resim',
  'Sigorta',
  'Danışmanlık',
  'Reklam',
  'Yemek',
  'Diğer',
];

// Ödeme yöntemleri
export const ODEME_YONTEMLERI = [
  'Nakit',
  'Banka Havale/EFT',
  'Kredi Kartı',
  'Çek',
  'Senet',
];

// Vade opsiyonları (gün cinsinden)
export const VADE_OPSIYONLARI = [
  { label: 'Peşin', value: 0 },
  { label: '15 Gün', value: 15 },
  { label: '30 Gün', value: 30 },
  { label: '45 Gün', value: 45 },
  { label: '60 Gün', value: 60 },
  { label: '90 Gün', value: 90 },
];

// Tablo sayfa boyutu seçenekleri
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// Varsayılan sayfa boyutu
export const DEFAULT_PAGE_SIZE = 25;

// Validation fonksiyonları
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10;
};

export const validateTaxNumber = (taxNumber) => {
  const cleaned = taxNumber.replace(/\D/g, '');
  return cleaned.length === 10 || cleaned.length === 11;
};

// Error handling
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'Bir hata oluştu';
};

// Başarı mesajı göster
export const showSuccess = (message) => {
  // Bu fonksiyon toast/snackbar kütüphanesi ile kullanılacak
  console.log('Success:', message);
};

// Hata mesajı göster
export const showError = (error) => {
  // Bu fonksiyon toast/snackbar kütüphanesi ile kullanılacak
  console.error('Error:', getErrorMessage(error));
};

// Debounce fonksiyonu (search için)
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Deep clone
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

// Array'i gruplama
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

// Toplam hesaplama
export const sum = (array, key) => {
  return array.reduce((total, item) => total + (item[key] || 0), 0);
};

// Ortalama hesaplama
export const average = (array, key) => {
  if (array.length === 0) return 0;
  return sum(array, key) / array.length;
};
