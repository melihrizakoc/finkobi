# Finkobi Frontend

React tabanlı KOBİ Muhasebe ve Fatura Sistemi frontend uygulaması.

## Kurulum

```bash
npm install
```

## Çalıştırma

### Development Mode
```bash
npm start
```
Uygulama http://localhost:3003 adresinde çalışacaktır.

### Backend
Backend'in http://localhost:5005 adresinde çalışıyor olması gerekir.

```bash
cd ../backend
source ../.venv/bin/activate
python app.py
```

## Teknolojiler

- **React 19.2.0** - UI Framework
- **React Router DOM** - Routing
- **Material-UI (MUI)** - UI Component Library
- **Axios** - HTTP Client
- **Recharts** - Charts & Graphs
- **Context API** - State Management (Auth, Snackbar)

## Proje Yapısı

```
src/
├── components/          # Reusable components
│   ├── Layout.js       # Ana layout (sidebar, header)
│   ├── PrivateRoute.js # Korumalı route wrapper
│   └── ConfirmDialog.js # Confirmation dialog
├── context/            # Context API
│   ├── AuthContext.js  # Authentication context
│   └── SnackbarContext.js # Notification context
├── pages/              # Page components
│   ├── Login.js
│   ├── Dashboard.js
│   ├── Cari/
│   ├── Fatura/
│   ├── Gider/
│   ├── Nakit/
│   ├── Urun/
│   ├── Rapor/
│   ├── Kullanici/
│   └── Profile.js
├── services/           # API services
│   └── api.js         # API endpoint wrappers
├── utils/              # Utility functions
│   └── helpers.js     # Helper functions
└── App.js             # Main app component
```

## Kullanıcı Rolleri

### 👑 Sahip (sahip)
- Tüm modüllerde tam yetki (CRUD)
- Kullanıcı ekleme/silme/düzenleme
- Rapor görüntüleme
- Sistem ayarları

### 💼 Muhasebeci (muhasebeci)
- Cari hesaplar (CRUD)
- Faturalar (CRUD)
- Giderler (CRUD)
- Nakit yönetimi (CRUD)
- Ürün/Stok (CRUD)
- Raporlar (Okuma)
- ❌ Kullanıcı yönetimi yok

### 🔑 Admin (admin)
- Finansal modüller (Sadece okuma)
- Kullanıcı rolleri düzenleme
- Raporlar (Okuma)
- ❌ Kullanıcı silme yok
- ❌ Finansal işlemler yok

## API Endpoints

Frontend, aşağıdaki backend API'lerini kullanır:

- **Auth**: `/api/auth/login`
- **Şirket**: `/api/sirket/*`
- **Cari**: `/api/sirket/{id}/cari/*`
- **Fatura**: `/api/sirket/{id}/fatura/*`
- **Gider**: `/api/sirket/{id}/gider/*`
- **Banka/Kasa**: `/api/sirket/{id}/banka-kasa/*`
- **Tahsilat/Ödeme**: `/api/sirket/{id}/tahsilat-odeme/*`
- **Ürün**: `/api/sirket/{id}/urun/*`
- **Rapor**: `/api/sirket/{id}/rapor/*`
- **Kullanıcı**: `/api/sirket/{id}/kullanici/*`
- **Profil**: `/api/profil/{id}` (GET, PUT), `/api/profil/{id}/sifre` (PUT)

## Geliştirme Durumu

✅ Temel yapı kuruldu
✅ API servisleri hazır
✅ Auth sistemi hazır
✅ Layout ve routing hazır
✅ Dashboard sayfası hazır
✅ Cari hesap yönetimi
✅ Fatura yönetimi
✅ Gider yönetimi
✅ Ürün ve stok yönetimi
✅ Nakit yönetimi (Banka/Kasa, Tahsilat/Ödeme)
✅ Raporlar (KDV, Karlılık, Genel)
✅ Kullanıcı yönetimi (Sadece sahip)
✅ Profil yönetimi ve şifre değiştirme
✅ Pagination (tüm listelerde)
✅ Modern bildirim sistemi (Snackbar)
✅ Onay dialogları (ConfirmDialog)

## Test Kullanıcıları

### Şirket: Kısakürek Zorlu Tic. (ID: 11)

**Sahip (Tüm Yetkiler)**
- 📧 Email: `gulselin50@example.net`
- 🔑 Şifre: `123456`
- 👤 Ad Soyad: Gülbani Çamurcuoğlu Yüksel

**Muhasebeci (Çoğu Finansal İşlemler)**
- 📧 Email: `soylerturk@example.com`
- 🔑 Şifre: `123456`
- 👤 Ad Soyad: Ergönül Zorlu

**Admin (Yönetici Yetkileri)**
- 📧 Email: `arslangulcegun@example.com`
- 🔑 Şifre: `123456`
- 👤 Ad Soyad: Yrd. Doç. Tunguç Akça

## ✨ Özellikler

### 📊 Dashboard
- Genel finansal özet
- Hızlı erişim kartları
- Son işlemler

### 👥 Cari Yönetimi
- Müşteri/Tedarikçi ekleme/düzenleme
- Bakiye takibi
- Arama ve filtreleme
- Pagination desteği

### 📄 Fatura Yönetimi
- Satış ve alış faturaları
- Çok kalemli fatura oluşturma
- Otomatik KDV hesaplama
- Fatura durum takibi

### 💰 Nakit Yönetimi
- Banka ve kasa hesapları
- Tahsilat/ödeme kayıtları
- Fatura ilişkilendirme

### 📦 Ürün/Stok
- Ürün kataloğu
- Stok takibi
- Kritik stok uyarıları

### 📈 Raporlar
- Genel rapor (finansal özet)
- KDV raporu (hesaplanan/indirilecek)
- Karlılık raporu (gelir/gider analizi)
- Tarih filtreli raporlar
- Grafik ve görsellerle zenginleştirilmiş

### 👥 Kullanıcı Yönetimi
- Kullanıcı ekleme/silme (sadece sahip)
- Rol atama
- Durum değiştirme (aktif/pasif)
- Şifre yenileme

### 🔔 Bildirimler
- Modern snackbar bildirimleri
- Başarı/hata/uyarı mesajları
- Otomatik kapanma
- Sağ üst köşede gösterim

### ✅ Onay Dialogları
- Silme işlemleri için onay
- Temiz ve modern UI
- Native confirm yerine Material-UI dialog

## 🛠️ Geliştirme Notları

- **Port Yapılandırması**: Frontend 3003, Backend 5005
- **Durum Değerleri**: Küçük harf kullanılıyor (`aktif`, `pasif`)
- **Pagination**: Tüm liste sayfalarında (25/50/100 seçenekleri)
- **State Management**: Context API (Auth, Snackbar)
- **Routing**: React Router DOM v6
- **Form Validasyon**: Material-UI form kontrolleri
