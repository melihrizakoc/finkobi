# FinKOBİ Backend API

Multi-tenant KOBİ Muhasebe ve Finans Yönetim Sistemi

## 🚀 Başlangıç

### Kurulum

```bash
# Virtual environment oluştur
python -m venv .venv

# Aktifleştir
source .venv/bin/activate  # macOS/Linux
# veya
.venv\Scripts\activate  # Windows

# Bağımlılıkları kur
pip install flask flask-cors sqlalchemy pymysql
```

### Veritabanı

MySQL veritabanını başlat ve dump'ı yükle:
```bash
mysql -u root -p finkobi < finkobi_full_dump.sql
```

### Sunucuyu Başlat

```bash
cd backend
python app.py
```

API: http://127.0.0.1:5005

## 📋 Fonksiyonel Gereksinimler

### ✅ 1. Şirket Yönetimi
- Yeni şirket kaydı
- Multi-tenant yapı
- Çoklu kullanıcı rolü

### ✅ 2. Cari Hesap Yönetimi
- Müşteri/Tedarikçi kaydı
- Cari tip seçimi
- Vergi no ve bakiye takibi

### ✅ 3. Ürün ve Hizmet Yönetimi
- Ürün/hizmet kartı
- Birim, KDV, stok bilgisi
- Fatura entegrasyonu

### ✅ 4. Fatura Yönetimi
- Satış ve alış faturaları
- Otomatik hesaplamalar
- Fatura kalemleri

### ✅ 5. Nakit, Tahsilat ve Ödeme
- Banka/kasa hesapları
- Tahsilat/ödeme kayıtları
- Fatura ilişkilendirme

### ✅ 6. Raporlama ve Dashboard
- Finansal durum panosu
- KDV raporu
- Karlılık analizi

### ✅ 7. Kullanıcı ve Yetki Yönetimi
- Email/şifre girişi
- Rol bazlı yetkiler
- Şifre yenileme

## 👥 Kullanıcı Rolleri

### Şirket Sahibi (sahip)
- ✅ Kullanıcı ekleme/silme
- ✅ Paket seçimi
- ✅ Kritik raporlar
- ✅ Tüm işlemler

### Muhasebeci (muhasebeci)
- ✅ Fatura işlemleri
- ✅ Cari hesap yönetimi
- ✅ Banka/kasa hareketleri
- ❌ Kullanıcı yönetimi
- ❌ Sistem ayarları

### Yönetici/Admin (admin)
- ✅ Kullanıcı rolleri düzenleme
- ✅ Sistem ayarları
- ✅ Raporlar
- ❌ Kullanıcı silme
- ❌ Paket seçimi

## 🔌 API Endpoint'leri

### Authentication
```
POST   /api/auth/login
POST   /api/kullanici/{id}/sifre-yenile
POST   /api/kullanici/{id}/durum-degistir
POST   /api/sifre-sifirlama-talebi
```

### Şirket Yönetimi
```
GET    /api/sirket
POST   /api/sirket
GET    /api/sirket/{id}
PUT    /api/sirket/{id}
```

### Dashboard
```
GET    /api/sirket/{id}/dashboard
```

### Cari Hesaplar
```
GET    /api/sirket/{id}/cari
POST   /api/sirket/{id}/cari
GET    /api/sirket/{id}/cari/{cari_id}
PUT    /api/sirket/{id}/cari/{cari_id}
DELETE /api/sirket/{id}/cari/{cari_id}
```

### Faturalar (Satış & Alış)
```
GET    /api/sirket/{id}/fatura
POST   /api/sirket/{id}/fatura
GET    /api/sirket/{id}/fatura/{fatura_id}
PUT    /api/sirket/{id}/fatura/{fatura_id}
DELETE /api/sirket/{id}/fatura/{fatura_id}
```

### Giderler
```
GET    /api/sirket/{id}/gider
POST   /api/sirket/{id}/gider
GET    /api/sirket/{id}/gider/{fatura_id}
GET    /api/sirket/{id}/gider/kategori-raporu
PUT    /api/sirket/{id}/gider/{fatura_id}
DELETE /api/sirket/{id}/gider/{fatura_id}
```

### Nakit Yönetimi
```
GET    /api/sirket/{id}/banka-kasa
POST   /api/sirket/{id}/banka-kasa
GET    /api/sirket/{id}/banka-kasa/{hesap_id}
PUT    /api/sirket/{id}/banka-kasa/{hesap_id}
DELETE /api/sirket/{id}/banka-kasa/{hesap_id}

GET    /api/sirket/{id}/tahsilat-odeme
POST   /api/sirket/{id}/tahsilat-odeme
GET    /api/sirket/{id}/tahsilat-odeme/{odeme_id}
DELETE /api/sirket/{id}/tahsilat-odeme/{odeme_id}
```

### Ürün ve Stok
```
GET    /api/sirket/{id}/urun
POST   /api/sirket/{id}/urun
GET    /api/sirket/{id}/urun/{urun_id}
PUT    /api/sirket/{id}/urun/{urun_id}
POST   /api/sirket/{id}/urun/{urun_id}/stok
DELETE /api/sirket/{id}/urun/{urun_id}
```

### Raporlar
```
GET    /api/sirket/{id}/rapor/kdv
GET    /api/sirket/{id}/rapor/karlilik
GET    /api/sirket/{id}/rapor/genel
```

### Kullanıcı Yönetimi
```
GET    /api/sirket/{id}/kullanici
POST   /api/sirket/{id}/kullanici
GET    /api/sirket/{id}/kullanici/{kullanici_id}
PUT    /api/sirket/{id}/kullanici/{kullanici_id}
DELETE /api/sirket/{id}/kullanici/{kullanici_id}

GET    /api/roller
```

### Kullanıcı Profili
```
GET    /api/profil/{kullanici_id}
PUT    /api/profil/{kullanici_id}
PUT    /api/profil/{kullanici_id}/sifre
```

### Sistem
```
GET    /
GET    /api/health
GET    /api/gereksinimler
```

## 📊 Örnek Kullanım

### 1. Yeni Şirket Kaydı
```bash
curl -X POST http://127.0.0.1:5005/api/sirket \
  -H "Content-Type: application/json" \
  -d '{
    "ad": "Örnek Ltd. Şti.",
    "vergi_no": "1234567890",
    "adres": "İstanbul",
    "telefon": "0555 123 4567",
    "sahip_ad_soyad": "Ahmet Yılmaz",
    "sahip_email": "ahmet@ornek.com",
    "sahip_sifre": "123456"
  }'
```

### 2. Kullanıcı Girişi
```bash
curl -X POST http://127.0.0.1:5005/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmet@ornek.com",
    "sifre": "123456"
  }'
```

### 3. Dashboard Görüntüleme
```bash
curl http://127.0.0.1:5005/api/sirket/11/dashboard
```

### 4. Yeni Fatura Oluşturma
```bash
curl -X POST http://127.0.0.1:5005/api/sirket/11/fatura \
  -H "Content-Type: application/json" \
  -d '{
    "cari_id": 1,
    "tip": "Satış",
    "tarih": "2025-12-02",
    "kalemler": [
      {
        "urun_id": 1,
        "miktar": 5,
        "birim_fiyat": 100,
        "iskonto": 10,
        "kdv_oran": 20
      }
    ]
  }'
```

## 🗄️ Veritabanı Yapısı

- **sirket**: Şirket bilgileri
- **kullanici**: Kullanıcılar (rol: sahip, muhasebeci, admin)
- **cari_hesap**: Müşteri/Tedarikçi kayıtları
- **urun_hizmet**: Ürün ve hizmet kataloğu
- **fatura**: Fatura başlık bilgileri
- **fatura_kalem**: Fatura satırları
- **banka_kasa**: Banka ve kasa hesapları
- **tahsilat_odeme**: Tahsilat/ödeme kayıtları
- **odeme_fatura**: Ödeme-fatura ilişkileri (M:N)

## 🔒 Güvenlik

- SHA-256 şifre hash'leme
- Rol bazlı yetkilendirme
- Email benzersizliği
- Vergi no benzersizliği
- Multi-tenant veri izolasyonu

## 📝 Notlar

- Varsayılan şifre: `finkobi123`
- Backend port: `5005`
- Frontend port: `3003`
- Veritabanı: MySQL 8.0+
- Python: 3.8+
- Kullanıcı durumları: `aktif`, `pasif` (küçük harf)

## 🎯 Özellikler

✅ Multi-tenant şirket yönetimi
✅ Rol bazlı yetkilendirme
✅ Cari hesap yönetimi
✅ Satış ve alış faturaları
✅ Gider takibi ve kategorizasyon
✅ Nakit, tahsilat, ödeme yönetimi
✅ Ürün/hizmet ve stok takibi
✅ KDV raporu
✅ Karlılık analizi
✅ Dashboard ve finansal özetler
✅ Pagination desteği (tüm liste endpoint'lerinde)
✅ Kullanıcı profil yönetimi
✅ Otomatik veritabanı bağlantı yönetimi

## 🔍 Pagination Kullanımı

Tüm liste endpoint'leri pagination desteği sağlar:

```bash
# Cari listesi - sayfa 1, sayfa başına 25 kayıt
curl "http://127.0.0.1:5005/api/sirket/11/cari?page=1&per_page=25"

# Fatura listesi - sayfa 2, sayfa başına 50 kayıt
curl "http://127.0.0.1:5005/api/sirket/11/fatura?page=2&per_page=50"

# Ürün listesi - arama ile birlikte pagination
curl "http://127.0.0.1:5005/api/sirket/11/urun?search=laptop&page=1&per_page=10"
```

**Parametreler:**
- `page`: Sayfa numarası (varsayılan: 1)
- `per_page`: Sayfa başına kayıt sayısı (varsayılan: 25)
- `search` veya `q`: Arama terimi

**Response formatı:**
```json
{
  "cariler": [...],  // veya "faturalar", "urunler", "giderler"
  "total": 156       // Toplam kayıt sayısı
}
```

## 📞 Destek

Backend API dokümantasyonu için: http://127.0.0.1:5005/
Gereksinimler kontrolü için: http://127.0.0.1:5005/api/gereksinimler
Health check: http://127.0.0.1:5005/api/health
