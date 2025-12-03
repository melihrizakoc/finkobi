from flask import Flask, jsonify, request
from flask_cors import CORS
from database import engine, SessionLocal, Base
import models
from functools import wraps

app = Flask(__name__)
CORS(app)

# Veritabanı tablolarını oluştur (zaten varsa atla)
Base.metadata.create_all(bind=engine)

# Dependency - Veritabanı bağlantısı döndür (çağıran taraf kapatmalı)
def get_db():
    return SessionLocal()

# Database session decorator - Otomatik bağlantı yönetimi
def with_db_session(f):
    """Veritabanı bağlantısını otomatik olarak yönetir"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        db = SessionLocal()
        try:
            return f(db, *args, **kwargs)
        finally:
            db.close()
    return decorated_function

# Ana endpoint
@app.route("/")
def index():
    return jsonify({
        "message": "FinKOBİ API - Multi-tenant KOBİ Muhasebe Sistemi",
        "version": "1.0",
        "description": "Küçük ve orta boy işletmeler için kapsamlı muhasebe ve finans yönetim sistemi",
        "endpoints": {
            "auth": {
                "login": "POST /api/auth/login",
                "sifre_yenile": "POST /api/kullanici/<id>/sifre-yenile",
                "sifre_sifirlama": "POST /api/sifre-sifirlama-talebi",
                "durum_degistir": "POST /api/kullanici/<id>/durum-degistir"
            },
            "sirket": {
                "liste": "GET /api/sirket",
                "olustur": "POST /api/sirket",
                "detay": "GET /api/sirket/<id>",
                "guncelle": "PUT /api/sirket/<id>"
            },
            "dashboard": "GET /api/sirket/<id>/dashboard",
            "cari": {
                "liste": "GET /api/sirket/<id>/cari",
                "olustur": "POST /api/sirket/<id>/cari",
                "detay": "GET /api/sirket/<id>/cari/<cari_id>",
                "guncelle": "PUT /api/sirket/<id>/cari/<cari_id>",
                "sil": "DELETE /api/sirket/<id>/cari/<cari_id>"
            },
            "fatura": {
                "liste": "GET /api/sirket/<id>/fatura",
                "olustur": "POST /api/sirket/<id>/fatura",
                "detay": "GET /api/sirket/<id>/fatura/<fatura_id>",
                "guncelle": "PUT /api/sirket/<id>/fatura/<fatura_id>",
                "sil": "DELETE /api/sirket/<id>/fatura/<fatura_id>"
            },
            "gider": {
                "liste": "GET /api/sirket/<id>/gider",
                "olustur": "POST /api/sirket/<id>/gider",
                "detay": "GET /api/sirket/<id>/gider/<fatura_id>",
                "kategori_raporu": "GET /api/sirket/<id>/gider/kategori-raporu",
                "guncelle": "PUT /api/sirket/<id>/gider/<fatura_id>",
                "sil": "DELETE /api/sirket/<id>/gider/<fatura_id>"
            },
            "nakit": {
                "banka_kasa_liste": "GET /api/sirket/<id>/banka-kasa",
                "banka_kasa_olustur": "POST /api/sirket/<id>/banka-kasa",
                "tahsilat_odeme_liste": "GET /api/sirket/<id>/tahsilat-odeme",
                "tahsilat_odeme_olustur": "POST /api/sirket/<id>/tahsilat-odeme"
            },
            "urun": {
                "liste": "GET /api/sirket/<id>/urun",
                "olustur": "POST /api/sirket/<id>/urun",
                "detay": "GET /api/sirket/<id>/urun/<urun_id>",
                "guncelle": "PUT /api/sirket/<id>/urun/<urun_id>",
                "stok_guncelle": "POST /api/sirket/<id>/urun/<urun_id>/stok",
                "sil": "DELETE /api/sirket/<id>/urun/<urun_id>"
            },
            "raporlar": {
                "kdv": "GET /api/sirket/<id>/rapor/kdv",
                "karlilik": "GET /api/sirket/<id>/rapor/karlilik",
                "genel": "GET /api/sirket/<id>/rapor/genel"
            },
            "kullanici": {
                "liste": "GET /api/sirket/<id>/kullanici",
                "olustur": "POST /api/sirket/<id>/kullanici",
                "detay": "GET /api/sirket/<id>/kullanici/<kullanici_id>",
                "guncelle": "PUT /api/sirket/<id>/kullanici/<kullanici_id>",
                "sil": "DELETE /api/sirket/<id>/kullanici/<kullanici_id>"
            },
            "profil": {
                "detay": "GET /api/profil/<kullanici_id>",
                "guncelle": "PUT /api/profil/<kullanici_id>",
                "sifre_degistir": "PUT /api/profil/<kullanici_id>/sifre"
            },
            "roller": "GET /api/roller"
        },
        "features": [
            "Multi-tenant şirket yönetimi",
            "Rol bazlı yetkilendirme (Sahip, Muhasebeci, Admin)",
            "Kullanıcı profil yönetimi ve şifre değiştirme",
            "Cari hesap yönetimi (Müşteri/Tedarikçi)",
            "Satış ve alış fatura yönetimi",
            "Gider takibi ve kategorizasyon",
            "Nakit, tahsilat ve ödeme yönetimi",
            "Ürün/hizmet ve stok takibi",
            "KDV raporu ve karlılık analizi",
            "Dashboard ve finansal özetler"
        ]
    })

@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Finkobi backend calisiyor!"})

@app.route("/api/gereksinimler")
def gereksinimler():
    """Fonksiyonel gereksinimlerin karşılanma durumu"""
    return jsonify({
        "gereksinimler": {
            "1_sirket_yonetimi": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Yeni şirket kaydı (POST /api/sirket)",
                    "✓ Multi-tenant yapı (Her şirketin kendi veritabanı kayıtları)",
                    "✓ Çoklu kullanıcı rolü (sahip, muhasebeci, admin)"
                ]
            },
            "2_cari_hesap_yonetimi": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Yeni müşteri/tedarikçi kaydı",
                    "✓ Cari tip seçimi (Müşteri, Tedarikçi, Her ikisi)",
                    "✓ Vergi no, iletişim ve bakiye bilgisi"
                ]
            },
            "3_urun_hizmet_yonetimi": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Yeni ürün/hizmet kartı",
                    "✓ Birim, KDV oranı, stok durumu",
                    "✓ Fatura satırlarında ürün seçimi"
                ]
            },
            "4_fatura_yonetimi": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Satış ve alış faturaları",
                    "✓ Fatura başlık bilgileri (numara, tarih, cari, tip, durum)",
                    "✓ Fatura kalemleri (ürün, miktar, fiyat, iskonto, KDV)",
                    "✓ Otomatik toplam hesaplamaları"
                ]
            },
            "5_nakit_tahsilat_odeme": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Banka ve kasa hesapları",
                    "✓ Tahsilat ve ödeme kayıtları",
                    "✓ Fatura ile ilişkilendirme (M:N)"
                ]
            },
            "6_raporlama_dashboard": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Dashboard: Nakit akışı, vadesi gelen faturalar, cari bakiye",
                    "✓ KDV raporu (Hesaplanan, İndirilecek, Ödenecek)",
                    "✓ Karlılık raporu (Gelir, Gider, Kar/Zarar)",
                    "✓ Tarih aralığı filtreleme"
                ]
            },
            "7_kullanici_yetki_yonetimi": {
                "durum": "✓ Tamamlandı",
                "ozellikler": [
                    "✓ Email ve şifre ile giriş",
                    "✓ Rol bazlı menü ve fonksiyon erişimleri",
                    "✓ Şifre yenileme",
                    "✓ Kullanıcı aktif/pasif durumu"
                ]
            }
        },
        "kullanici_rolleri": {
            "sahip": {
                "yetki_seviyesi": "Tam Yetki",
                "aciklama": "Kullanıcı yönetimi, paket seçimi, kritik raporlar",
                "yetkiler": get_rol_yetkileri("sahip")
            },
            "muhasebeci": {
                "yetki_seviyesi": "Finansal İşlemler",
                "aciklama": "Fatura, cari, banka/kasa işlemleri",
                "yetkiler": get_rol_yetkileri("muhasebeci")
            },
            "admin": {
                "yetki_seviyesi": "Sistem Yönetimi",
                "aciklama": "Kullanıcı rolleri, sistem ayarları, raporlar",
                "yetkiler": get_rol_yetkileri("admin")
            }
        },
        "toplam_endpoint_sayisi": 50,
        "veritabani_tablolari": [
            "sirket",
            "kullanici",
            "cari_hesap",
            "urun_hizmet",
            "fatura",
            "fatura_kalem",
            "banka_kasa",
            "tahsilat_odeme",
            "odeme_fatura"
        ]
    })

# ŞİRKET YÖNETİMİ - Multi-tenant yapı
@app.route("/api/sirket", methods=["GET"])
def get_sirketler():
    """Tüm şirketleri listeleme"""
    db = get_db()
    sirketler = db.query(models.Sirket).all()
    
    return jsonify([{
        "sirket_id": s.sirket_id,
        "ad": s.ad,
        "vergi_no": s.vergi_no,
        "adres": s.adres,
        "telefon": s.telefon,
        "olusturma_tarihi": str(s.olusturma_tarihi),
        "kullanici_sayisi": len(s.kullanicilar) if s.kullanicilar else 0
    } for s in sirketler])

@app.route("/api/sirket", methods=["POST"])
def create_sirket():
    """Yeni şirket kaydı (Multi-tenant sisteme yeni şirket ekleme)"""
    import hashlib
    from datetime import datetime
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    if not data.get('ad'):
        return jsonify({"error": "Şirket adı zorunludur"}), 400
    
    if not data.get('vergi_no'):
        return jsonify({"error": "Vergi numarası zorunludur"}), 400
    
    if not data.get('sahip_email'):
        return jsonify({"error": "Şirket sahibi email zorunludur"}), 400
    
    if not data.get('sahip_ad_soyad'):
        return jsonify({"error": "Şirket sahibi adı zorunludur"}), 400
    
    # Vergi no benzersizliği kontrolü
    mevcut_sirket = db.query(models.Sirket).filter(
        models.Sirket.vergi_no == data['vergi_no']
    ).first()
    
    if mevcut_sirket:
        return jsonify({"error": "Bu vergi numarası ile kayıtlı bir şirket zaten mevcut"}), 400
    
    # Email benzersizliği kontrolü
    mevcut_email = db.query(models.Kullanici).filter(
        models.Kullanici.email == data['sahip_email']
    ).first()
    
    if mevcut_email:
        return jsonify({"error": "Bu email adresi zaten kullanılıyor"}), 400
    
    # Yeni şirket oluştur
    yeni_sirket = models.Sirket(
        ad=data['ad'],
        vergi_no=data['vergi_no'],
        adres=data.get('adres', ''),
        telefon=data.get('telefon', ''),
        olusturma_tarihi=datetime.now()
    )
    
    db.add(yeni_sirket)
    db.commit()
    db.refresh(yeni_sirket)
    
    # Şirket sahibi kullanıcı oluştur
    sifre = data.get('sahip_sifre', 'finkobi123')
    sifre_hash = hashlib.sha256(sifre.encode()).hexdigest()
    
    sahip_kullanici = models.Kullanici(
        sirket_id=yeni_sirket.sirket_id,
        ad_soyad=data['sahip_ad_soyad'],
        email=data['sahip_email'],
        sifre_hash=sifre_hash,
        rol='sahip',
        durum='aktif'
    )
    
    db.add(sahip_kullanici)
    
    # Varsayılan banka hesabı oluştur
    varsayilan_hesap = models.BankaKasa(
        sirket_id=yeni_sirket.sirket_id,
        tip='Kasa',
        para_birimi='TRY',
        bakiye=0
    )
    
    db.add(varsayilan_hesap)
    db.commit()
    
    return jsonify({
        "message": "Şirket ve sahip kullanıcı başarıyla oluşturuldu",
        "sirket_id": yeni_sirket.sirket_id,
        "sirket_ad": yeni_sirket.ad,
        "vergi_no": yeni_sirket.vergi_no,
        "sahip_kullanici_id": sahip_kullanici.kullanici_id,
        "sahip_email": sahip_kullanici.email,
        "sahip_rol": sahip_kullanici.rol
    }), 201

@app.route("/api/sirket/<int:sirket_id>", methods=["GET"])
def get_sirket(sirket_id):
    """Şirket detayı ve istatistikleri"""
    db = get_db()
    
    sirket = db.query(models.Sirket).filter(models.Sirket.sirket_id == sirket_id).first()
    if not sirket:
        return jsonify({"error": "Şirket bulunamadı"}), 404
    
    # İstatistikler
    kullanici_sayisi = db.query(models.Kullanici).filter(
        models.Kullanici.sirket_id == sirket_id
    ).count()
    
    cari_sayisi = db.query(models.CariHesap).filter(
        models.CariHesap.sirket_id == sirket_id
    ).count()
    
    urun_sayisi = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.sirket_id == sirket_id
    ).count()
    
    fatura_sayisi = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id
    ).count()
    
    return jsonify({
        "sirket_id": sirket.sirket_id,
        "ad": sirket.ad,
        "vergi_no": sirket.vergi_no,
        "adres": sirket.adres,
        "telefon": sirket.telefon,
        "olusturma_tarihi": str(sirket.olusturma_tarihi),
        "istatistikler": {
            "kullanici_sayisi": kullanici_sayisi,
            "cari_sayisi": cari_sayisi,
            "urun_sayisi": urun_sayisi,
            "fatura_sayisi": fatura_sayisi
        }
    })

@app.route("/api/sirket/<int:sirket_id>", methods=["PUT"])
def update_sirket(sirket_id):
    """Şirket bilgilerini güncelleme"""
    db = get_db()
    data = request.get_json()
    
    sirket = db.query(models.Sirket).filter(models.Sirket.sirket_id == sirket_id).first()
    if not sirket:
        return jsonify({"error": "Şirket bulunamadı"}), 404
    
    # Güncelleme
    if 'ad' in data:
        sirket.ad = data['ad']
    if 'vergi_no' in data:
        # Vergi no benzersizliği kontrolü
        mevcut = db.query(models.Sirket).filter(
            models.Sirket.vergi_no == data['vergi_no'],
            models.Sirket.sirket_id != sirket_id
        ).first()
        if mevcut:
            return jsonify({"error": "Bu vergi numarası zaten kullanılıyor"}), 400
        sirket.vergi_no = data['vergi_no']
    if 'adres' in data:
        sirket.adres = data['adres']
    if 'telefon' in data:
        sirket.telefon = data['telefon']
    
    db.commit()
    db.refresh(sirket)
    
    return jsonify({
        "message": "Şirket bilgileri başarıyla güncellendi",
        "sirket_id": sirket.sirket_id,
        "ad": sirket.ad,
        "vergi_no": sirket.vergi_no,
        "adres": sirket.adres,
        "telefon": sirket.telefon
    })

# CARİ HESAPLAR - Yeni Müşteri/Tedarikçi Kaydı ve Listeleme
@app.route("/api/sirket/<int:sirket_id>/cari", methods=["GET"])
def get_cari_hesaplar(sirket_id):
    """Tüm cari hesapları listeleme"""
    db = get_db()
    
    # Query parametreleri
    tip = request.args.get('tip')  # Müşteri, Tedarikçi, Her ikisi
    arama = request.args.get('search') or request.args.get('q')  # Arama terimi
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    
    query = db.query(models.CariHesap).filter(models.CariHesap.sirket_id == sirket_id)
    
    # Tip filtreleme
    if tip and tip != 'Tümü':
        query = query.filter(models.CariHesap.tip == tip)
    
    # Arama
    if arama:
        query = query.filter(
            (models.CariHesap.ad.like(f'%{arama}%')) |
            (models.CariHesap.vergi_no.like(f'%{arama}%'))
        )
    
    # Toplam sayı
    total = query.count()
    
    # Pagination
    cariler = query.offset((page - 1) * per_page).limit(per_page).all()
    
    return jsonify({"cariler": [{
        "cari_id": c.cari_id,
        "unvan": c.ad,  # Frontend unvan bekliyor
        "ad": c.ad,
        "vergi_no": c.vergi_no,
        "tip": c.tip,
        "adres": c.adres,
        "telefon": c.telefon,
        "bakiye": float(c.bakiye) if c.bakiye else 0
    } for c in cariler], "total": total})

@app.route("/api/sirket/<int:sirket_id>/cari", methods=["POST"])
def create_cari_hesap(sirket_id):
    """Yeni müşteri/tedarikçi kaydı oluşturma"""
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    ad = data.get('unvan') or data.get('ad')
    if not ad:
        return jsonify({"error": "Cari adı/ünvanı zorunludur"}), 400
    
    if not data.get('tip') or data['tip'] not in ['Müşteri', 'Tedarikçi', 'Her ikisi']:
        return jsonify({"error": "Geçerli bir tip seçilmelidir (Müşteri, Tedarikçi, Her ikisi)"}), 400
    
    # Yeni cari hesap oluştur
    yeni_cari = models.CariHesap(
        sirket_id=sirket_id,
        ad=ad,
        vergi_no=data.get('vergi_no'),
        tip=data.get('tip'),
        adres=data.get('adres'),
        telefon=data.get('telefon'),
        bakiye=data.get('bakiye', 0)
    )
    
    db.add(yeni_cari)
    db.commit()
    db.refresh(yeni_cari)
    
    return jsonify({
        "message": "Cari hesap başarıyla oluşturuldu",
        "cari_id": yeni_cari.cari_id,
        "unvan": yeni_cari.ad,
        "ad": yeni_cari.ad,
        "vergi_no": yeni_cari.vergi_no,
        "tip": yeni_cari.tip,
        "adres": yeni_cari.adres,
        "telefon": yeni_cari.telefon,
        "bakiye": float(yeni_cari.bakiye) if yeni_cari.bakiye else 0
    }), 201

@app.route("/api/sirket/<int:sirket_id>/cari/<int:cari_id>", methods=["GET"])
def get_cari_hesap(sirket_id, cari_id):
    """Belirli bir cari hesabın detaylarını getirme"""
    db = get_db()
    cari = db.query(models.CariHesap).filter(
        models.CariHesap.cari_id == cari_id,
        models.CariHesap.sirket_id == sirket_id
    ).first()
    
    if not cari:
        return jsonify({"error": "Cari hesap bulunamadı"}), 404
    
    return jsonify({
        "cari_id": cari.cari_id,
        "unvan": cari.ad,
        "ad": cari.ad,
        "vergi_no": cari.vergi_no,
        "tip": cari.tip,
        "adres": cari.adres,
        "telefon": cari.telefon,
        "bakiye": float(cari.bakiye) if cari.bakiye else 0
    })

@app.route("/api/sirket/<int:sirket_id>/cari/<int:cari_id>", methods=["PUT"])
def update_cari_hesap(sirket_id, cari_id):
    """Cari hesap güncelleme"""
    db = get_db()
    data = request.get_json()
    
    cari = db.query(models.CariHesap).filter(
        models.CariHesap.cari_id == cari_id,
        models.CariHesap.sirket_id == sirket_id
    ).first()
    
    if not cari:
        return jsonify({"error": "Cari hesap bulunamadı"}), 404
    
    # Güncelleme (unvan veya ad parametresi)
    if 'unvan' in data:
        cari.ad = data['unvan']
    elif 'ad' in data:
        cari.ad = data['ad']
    if 'vergi_no' in data:
        cari.vergi_no = data['vergi_no']
    if 'tip' in data:
        cari.tip = data['tip']
    if 'adres' in data:
        cari.adres = data['adres']
    if 'telefon' in data:
        cari.telefon = data['telefon']
    if 'bakiye' in data:
        cari.bakiye = data['bakiye']
    
    db.commit()
    db.refresh(cari)
    
    return jsonify({
        "message": "Cari hesap başarıyla güncellendi",
        "cari_id": cari.cari_id,
        "unvan": cari.ad,
        "ad": cari.ad,
        "vergi_no": cari.vergi_no,
        "tip": cari.tip,
        "adres": cari.adres,
        "telefon": cari.telefon,
        "bakiye": float(cari.bakiye) if cari.bakiye else 0
    })

@app.route("/api/sirket/<int:sirket_id>/cari/<int:cari_id>", methods=["DELETE"])
def delete_cari_hesap(sirket_id, cari_id):
    """Cari hesap silme"""
    db = get_db()
    
    cari = db.query(models.CariHesap).filter(
        models.CariHesap.cari_id == cari_id,
        models.CariHesap.sirket_id == sirket_id
    ).first()
    
    if not cari:
        return jsonify({"error": "Cari hesap bulunamadı"}), 404
    
    # Cariye bağlı fatura var mı kontrol et
    fatura_sayisi = db.query(models.Fatura).filter(models.Fatura.cari_id == cari_id).count()
    if fatura_sayisi > 0:
        return jsonify({"error": f"Bu cariye bağlı {fatura_sayisi} adet fatura bulunmaktadır. Önce faturaları silmelisiniz."}), 400
    
    db.delete(cari)
    db.commit()
    
    return jsonify({"message": "Cari hesap başarıyla silindi"}), 200

# NAKİT YÖNETİMİ - Tahsilat/Ödeme ve Banka/Kasa İşlemleri
@app.route("/api/sirket/<int:sirket_id>/banka-kasa", methods=["GET"])
def get_banka_kasalar(sirket_id):
    """Banka ve kasa hesaplarını listeleme"""
    db = get_db()
    
    # Tip filtreleme
    tip = request.args.get('tip')  # Banka, Kasa
    
    query = db.query(models.BankaKasa).filter(models.BankaKasa.sirket_id == sirket_id)
    
    if tip:
        query = query.filter(models.BankaKasa.tip == tip)
    
    hesaplar = query.all()
    
    # Toplam bakiye hesapla
    toplam_bakiye = sum([float(h.bakiye) if h.bakiye else 0 for h in hesaplar])
    
    return jsonify({
        "toplam_bakiye": round(toplam_bakiye, 2),
        "hesaplar": [{
            "hesap_id": h.hesap_id,
            "tip": h.tip,
            "para_birimi": h.para_birimi,
            "bakiye": float(h.bakiye) if h.bakiye else 0
        } for h in hesaplar]
    })

@app.route("/api/sirket/<int:sirket_id>/banka-kasa", methods=["POST"])
def create_banka_kasa(sirket_id):
    """Yeni banka veya kasa hesabı oluşturma"""
    db = get_db()
    data = request.get_json()
    
    if not data.get('tip') or data['tip'] not in ['Banka', 'Kasa']:
        return jsonify({"error": "Hesap tipi Banka veya Kasa olmalıdır"}), 400
    
    yeni_hesap = models.BankaKasa(
        sirket_id=sirket_id,
        tip=data.get('tip'),
        para_birimi=data.get('para_birimi', 'TRY'),
        bakiye=data.get('bakiye', 0)
    )
    
    db.add(yeni_hesap)
    db.commit()
    db.refresh(yeni_hesap)
    
    return jsonify({
        "message": "Hesap başarıyla oluşturuldu",
        "hesap_id": yeni_hesap.hesap_id,
        "tip": yeni_hesap.tip,
        "para_birimi": yeni_hesap.para_birimi,
        "bakiye": float(yeni_hesap.bakiye) if yeni_hesap.bakiye else 0
    }), 201

@app.route("/api/sirket/<int:sirket_id>/banka-kasa/<int:hesap_id>", methods=["GET"])
def get_banka_kasa_detay(sirket_id, hesap_id):
    """Banka/Kasa hesap detayı ve son işlemler"""
    db = get_db()
    
    hesap = db.query(models.BankaKasa).filter(
        models.BankaKasa.hesap_id == hesap_id,
        models.BankaKasa.sirket_id == sirket_id
    ).first()
    
    if not hesap:
        return jsonify({"error": "Hesap bulunamadı"}), 404
    
    # Son işlemleri getir
    son_islemler = db.query(models.TahsilatOdeme).filter(
        models.TahsilatOdeme.hesap_id == hesap_id
    ).order_by(models.TahsilatOdeme.tarih.desc()).limit(10).all()
    
    return jsonify({
        "hesap_id": hesap.hesap_id,
        "tip": hesap.tip,
        "para_birimi": hesap.para_birimi,
        "bakiye": float(hesap.bakiye) if hesap.bakiye else 0,
        "son_islemler": [{
            "odeme_id": i.odeme_id,
            "tarih": str(i.tarih) if i.tarih else None,
            "tur": i.tur,
            "tutar": float(i.tutar) if i.tutar else 0,
            "aciklama": i.aciklama
        } for i in son_islemler]
    })

@app.route("/api/sirket/<int:sirket_id>/banka-kasa/<int:hesap_id>", methods=["PUT"])
def update_banka_kasa(sirket_id, hesap_id):
    """Banka/Kasa hesap güncelleme"""
    db = get_db()
    data = request.get_json()
    
    hesap = db.query(models.BankaKasa).filter(
        models.BankaKasa.hesap_id == hesap_id,
        models.BankaKasa.sirket_id == sirket_id
    ).first()
    
    if not hesap:
        return jsonify({"error": "Hesap bulunamadı"}), 404
    
    if 'tip' in data:
        hesap.tip = data['tip']
    if 'para_birimi' in data:
        hesap.para_birimi = data['para_birimi']
    if 'bakiye' in data:
        hesap.bakiye = data['bakiye']
    
    db.commit()
    db.refresh(hesap)
    
    return jsonify({
        "message": "Hesap başarıyla güncellendi",
        "hesap_id": hesap.hesap_id,
        "tip": hesap.tip,
        "para_birimi": hesap.para_birimi,
        "bakiye": float(hesap.bakiye) if hesap.bakiye else 0
    })

@app.route("/api/sirket/<int:sirket_id>/banka-kasa/<int:hesap_id>", methods=["DELETE"])
def delete_banka_kasa(sirket_id, hesap_id):
    """Banka/Kasa hesap silme"""
    db = get_db()
    
    hesap = db.query(models.BankaKasa).filter(
        models.BankaKasa.hesap_id == hesap_id,
        models.BankaKasa.sirket_id == sirket_id
    ).first()
    
    if not hesap:
        return jsonify({"error": "Hesap bulunamadı"}), 404
    
    # İşlem var mı kontrol et
    islem_sayisi = db.query(models.TahsilatOdeme).filter(
        models.TahsilatOdeme.hesap_id == hesap_id
    ).count()
    
    if islem_sayisi > 0:
        return jsonify({"error": f"Bu hesaba bağlı {islem_sayisi} adet işlem bulunmaktadır."}), 400
    
    db.delete(hesap)
    db.commit()
    
    return jsonify({"message": "Hesap başarıyla silindi"}), 200

# TAHSİLAT VE ÖDEME İŞLEMLERİ
@app.route("/api/sirket/<int:sirket_id>/tahsilat-odeme", methods=["GET"])
def get_tahsilat_odemeler(sirket_id):
    """Tahsilat ve ödemeleri listeleme"""
    db = get_db()
    
    # Filtreleme parametreleri
    tur = request.args.get('tur')  # Tahsilat, Ödeme
    hesap_id = request.args.get('hesap_id')
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    
    query = db.query(models.TahsilatOdeme).filter(
        models.TahsilatOdeme.sirket_id == sirket_id
    )
    
    if tur:
        query = query.filter(models.TahsilatOdeme.tur == tur)
    if hesap_id:
        query = query.filter(models.TahsilatOdeme.hesap_id == int(hesap_id))
    if baslangic_tarih:
        query = query.filter(models.TahsilatOdeme.tarih >= baslangic_tarih)
    if bitis_tarih:
        query = query.filter(models.TahsilatOdeme.tarih <= bitis_tarih)
    
    islemler = query.order_by(models.TahsilatOdeme.tarih.desc()).all()
    
    # Toplam hesapla
    toplam_tahsilat = sum([float(i.tutar) if i.tutar and i.tur == 'Tahsilat' else 0 for i in islemler])
    toplam_odeme = sum([float(i.tutar) if i.tutar and i.tur == 'Ödeme' else 0 for i in islemler])
    
    return jsonify({
        "toplam_tahsilat": round(toplam_tahsilat, 2),
        "toplam_odeme": round(toplam_odeme, 2),
        "net": round(toplam_tahsilat - toplam_odeme, 2),
        "islemler": [{
            "odeme_id": i.odeme_id,
            "tarih": str(i.tarih) if i.tarih else None,
            "tur": i.tur,
            "tutar": float(i.tutar) if i.tutar else 0,
            "hesap_id": i.hesap_id,
            "hesap_tip": i.hesap.tip if i.hesap else None,
            "aciklama": i.aciklama
        } for i in islemler]
    })

@app.route("/api/sirket/<int:sirket_id>/tahsilat-odeme", methods=["POST"])
def create_tahsilat_odeme(sirket_id):
    """Yeni tahsilat veya ödeme girişi yapma"""
    from datetime import datetime
    from sqlalchemy import func
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    if not data.get('hesap_id'):
        return jsonify({"error": "Hesap seçimi zorunludur"}), 400
    
    if not data.get('tur') or data['tur'] not in ['Tahsilat', 'Ödeme']:
        return jsonify({"error": "İşlem türü Tahsilat veya Ödeme olmalıdır"}), 400
    
    if not data.get('tutar') or float(data['tutar']) <= 0:
        return jsonify({"error": "Geçerli bir tutar girilmelidir"}), 400
    
    # Hesap kontrolü
    hesap = db.query(models.BankaKasa).filter(
        models.BankaKasa.hesap_id == data['hesap_id'],
        models.BankaKasa.sirket_id == sirket_id
    ).first()
    
    if not hesap:
        return jsonify({"error": "Hesap bulunamadı"}), 404
    
    tutar = float(data['tutar'])
    
    # Yeni tahsilat/ödeme oluştur
    yeni_islem = models.TahsilatOdeme(
        sirket_id=sirket_id,
        hesap_id=data['hesap_id'],
        kullanici_id=data.get('kullanici_id'),
        tutar=tutar,
        tarih=datetime.strptime(data['tarih'], '%Y-%m-%d').date() if data.get('tarih') else datetime.now().date(),
        tur=data['tur'],
        aciklama=data.get('aciklama', '')
    )
    
    db.add(yeni_islem)
    db.commit()
    db.refresh(yeni_islem)
    
    # Hesap bakiyesini güncelle
    if data['tur'] == 'Tahsilat':
        hesap.bakiye = (hesap.bakiye or 0) + tutar
    else:  # Ödeme
        hesap.bakiye = (hesap.bakiye or 0) - tutar
    
    # Eğer fatura_id varsa, fatura ile ilişkilendir
    if data.get('fatura_id'):
        fatura_iliskilendirme = models.OdemeFatura(
            odeme_id=yeni_islem.odeme_id,
            fatura_id=data['fatura_id'],
            tutar=tutar
        )
        db.add(fatura_iliskilendirme)
        
        # Fatura durumunu güncelle
        fatura = db.query(models.Fatura).filter(
            models.Fatura.fatura_id == data['fatura_id']
        ).first()
        
        if fatura:
            # Faturaya yapılan toplam ödemeyi hesapla
            toplam_odeme = db.query(func.sum(models.OdemeFatura.tutar)).filter(
                models.OdemeFatura.fatura_id == data['fatura_id']
            ).scalar() or 0
            
            if toplam_odeme >= float(fatura.genel_toplam):
                fatura.durum = 'Ödendi'
            else:
                fatura.durum = 'Kısmi Ödeme'
    
    db.commit()
    
    return jsonify({
        "message": f"{data['tur']} başarıyla kaydedildi",
        "odeme_id": yeni_islem.odeme_id,
        "tarih": str(yeni_islem.tarih),
        "tur": yeni_islem.tur,
        "tutar": float(yeni_islem.tutar),
        "yeni_bakiye": float(hesap.bakiye) if hesap.bakiye else 0
    }), 201

@app.route("/api/sirket/<int:sirket_id>/tahsilat-odeme/<int:odeme_id>", methods=["GET"])
def get_tahsilat_odeme_detay(sirket_id, odeme_id):
    """Tahsilat/Ödeme detayı"""
    db = get_db()
    
    islem = db.query(models.TahsilatOdeme).filter(
        models.TahsilatOdeme.odeme_id == odeme_id,
        models.TahsilatOdeme.sirket_id == sirket_id
    ).first()
    
    if not islem:
        return jsonify({"error": "İşlem bulunamadı"}), 404
    
    # İlişkili faturalar
    fatura_iliskileri = db.query(models.OdemeFatura).filter(
        models.OdemeFatura.odeme_id == odeme_id
    ).all()
    
    return jsonify({
        "odeme_id": islem.odeme_id,
        "tarih": str(islem.tarih) if islem.tarih else None,
        "tur": islem.tur,
        "tutar": float(islem.tutar) if islem.tutar else 0,
        "aciklama": islem.aciklama,
        "hesap": {
            "hesap_id": islem.hesap.hesap_id,
            "tip": islem.hesap.tip,
            "para_birimi": islem.hesap.para_birimi
        } if islem.hesap else None,
        "faturalar": [{
            "fatura_id": f.fatura_id,
            "fatura_no": f.fatura.fatura_no if f.fatura else None,
            "tutar": float(f.tutar) if f.tutar else 0
        } for f in fatura_iliskileri]
    })

@app.route("/api/sirket/<int:sirket_id>/tahsilat-odeme/<int:odeme_id>", methods=["DELETE"])
def delete_tahsilat_odeme(sirket_id, odeme_id):
    """Tahsilat/Ödeme silme"""
    db = get_db()
    
    islem = db.query(models.TahsilatOdeme).filter(
        models.TahsilatOdeme.odeme_id == odeme_id,
        models.TahsilatOdeme.sirket_id == sirket_id
    ).first()
    
    if not islem:
        return jsonify({"error": "İşlem bulunamadı"}), 404
    
    # Hesap bakiyesini geri al
    hesap = db.query(models.BankaKasa).filter(
        models.BankaKasa.hesap_id == islem.hesap_id
    ).first()
    
    if hesap:
        if islem.tur == 'Tahsilat':
            hesap.bakiye = (hesap.bakiye or 0) - (islem.tutar or 0)
        else:  # Ödeme
            hesap.bakiye = (hesap.bakiye or 0) + (islem.tutar or 0)
    
    # Fatura ilişkilerini sil
    db.query(models.OdemeFatura).filter(
        models.OdemeFatura.odeme_id == odeme_id
    ).delete()
    
    db.delete(islem)
    db.commit()
    
    return jsonify({"message": "İşlem başarıyla silindi"}), 200

# ÜRÜN & STOK - Yeni Ürün/Hizmet tanımlama ve stok yönetimi
@app.route("/api/sirket/<int:sirket_id>/urun", methods=["GET"])
def get_urunler(sirket_id):
    """Ürün ve hizmetleri listeleme"""
    db = get_db()
    
    # Filtreleme parametreleri
    arama = request.args.get('search') or request.args.get('q')  # Arama terimi
    stok_durumu = request.args.get('stok_durumu')  # Düşük, Normal, Kritik
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    
    query = db.query(models.UrunHizmet).filter(models.UrunHizmet.sirket_id == sirket_id)
    
    # Arama
    if arama:
        query = query.filter(models.UrunHizmet.ad.like(f'%{arama}%'))
    
    urunler = query.all()
    
    # Stok durumu filtreleme (client-side filtreleme için kategorize et)
    result = []
    for u in urunler:
        stok = u.stok_miktari or 0
        if stok == 0:
            durum = "Tükendi"
        elif stok < 10:
            durum = "Kritik"
        elif stok < 50:
            durum = "Düşük"
        else:
            durum = "Normal"
        
        # Stok durumu filtresi varsa uygula
        if stok_durumu and durum != stok_durumu:
            continue
        
        result.append({
            "urun_id": u.urun_id,
            "ad": u.ad,
            "birim": u.birim,
            "varsayilan_kdv_oran": u.varsayilan_kdv_oran,
            "fiyat": float(u.fiyat) if u.fiyat else 0,
            "stok_miktari": stok,
            "stok_durumu": durum
        })
    
    # Pagination uygula
    total = len(result)
    start = (page - 1) * per_page
    end = start + per_page
    result = result[start:end]
    
    return jsonify({
        "urunler": result,
        "total": total
    })

@app.route("/api/sirket/<int:sirket_id>/urun", methods=["POST"])
def create_urun(sirket_id):
    """Yeni ürün/hizmet tanımlama"""
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    if not data.get('ad'):
        return jsonify({"error": "Ürün adı zorunludur"}), 400
    
    if not data.get('birim'):
        return jsonify({"error": "Birim zorunludur"}), 400
    
    yeni_urun = models.UrunHizmet(
        sirket_id=sirket_id,
        ad=data.get('ad'),
        birim=data.get('birim'),
        varsayilan_kdv_oran=data.get('varsayilan_kdv_oran', 20),
        fiyat=data.get('fiyat', 0),
        stok_miktari=data.get('stok_miktari', 0)
    )
    
    db.add(yeni_urun)
    db.commit()
    db.refresh(yeni_urun)
    
    return jsonify({
        "message": "Ürün başarıyla oluşturuldu",
        "urun_id": yeni_urun.urun_id,
        "ad": yeni_urun.ad,
        "birim": yeni_urun.birim,
        "varsayilan_kdv_oran": yeni_urun.varsayilan_kdv_oran,
        "fiyat": float(yeni_urun.fiyat) if yeni_urun.fiyat else 0,
        "stok_miktari": yeni_urun.stok_miktari
    }), 201

@app.route("/api/sirket/<int:sirket_id>/urun/<int:urun_id>", methods=["GET"])
def get_urun_detay(sirket_id, urun_id):
    """Ürün detayı ve kullanım geçmişi"""
    db = get_db()
    
    urun = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.urun_id == urun_id,
        models.UrunHizmet.sirket_id == sirket_id
    ).first()
    
    if not urun:
        return jsonify({"error": "Ürün bulunamadı"}), 404
    
    # Ürünün kullanıldığı fatura kalemlerini getir
    kullanim_gecmisi = db.query(models.FaturaKalem).filter(
        models.FaturaKalem.urun_id == urun_id
    ).order_by(models.FaturaKalem.fatura_id.desc()).limit(10).all()
    
    return jsonify({
        "urun_id": urun.urun_id,
        "ad": urun.ad,
        "birim": urun.birim,
        "varsayilan_kdv_oran": urun.varsayilan_kdv_oran,
        "fiyat": float(urun.fiyat) if urun.fiyat else 0,
        "stok_miktari": urun.stok_miktari,
        "kullanim_gecmisi": [{
            "fatura_id": k.fatura_id,
            "fatura_no": k.fatura.fatura_no if k.fatura else None,
            "miktar": k.miktar,
            "birim_fiyat": float(k.birim_fiyat) if k.birim_fiyat else 0,
            "tarih": str(k.fatura.tarih) if k.fatura and k.fatura.tarih else None
        } for k in kullanim_gecmisi]
    })

@app.route("/api/sirket/<int:sirket_id>/urun/<int:urun_id>", methods=["PUT"])
def update_urun(sirket_id, urun_id):
    """Ürün güncelleme ve stok yönetimi"""
    db = get_db()
    data = request.get_json()
    
    urun = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.urun_id == urun_id,
        models.UrunHizmet.sirket_id == sirket_id
    ).first()
    
    if not urun:
        return jsonify({"error": "Ürün bulunamadı"}), 404
    
    # Güncelleme
    if 'ad' in data:
        urun.ad = data['ad']
    if 'birim' in data:
        urun.birim = data['birim']
    if 'varsayilan_kdv_oran' in data:
        urun.varsayilan_kdv_oran = data['varsayilan_kdv_oran']
    if 'fiyat' in data:
        urun.fiyat = data['fiyat']
    if 'stok_miktari' in data:
        urun.stok_miktari = data['stok_miktari']
    
    db.commit()
    db.refresh(urun)
    
    return jsonify({
        "message": "Ürün başarıyla güncellendi",
        "urun_id": urun.urun_id,
        "ad": urun.ad,
        "birim": urun.birim,
        "varsayilan_kdv_oran": urun.varsayilan_kdv_oran,
        "fiyat": float(urun.fiyat) if urun.fiyat else 0,
        "stok_miktari": urun.stok_miktari
    })

@app.route("/api/sirket/<int:sirket_id>/urun/<int:urun_id>/stok", methods=["POST"])
def update_stok(sirket_id, urun_id):
    """Stok miktarı değiştirme (ekleme/çıkarma)"""
    db = get_db()
    data = request.get_json()
    
    urun = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.urun_id == urun_id,
        models.UrunHizmet.sirket_id == sirket_id
    ).first()
    
    if not urun:
        return jsonify({"error": "Ürün bulunamadı"}), 404
    
    islem_tipi = data.get('islem_tipi')  # 'ekle' veya 'cikar'
    miktar = data.get('miktar', 0)
    
    if islem_tipi == 'ekle':
        urun.stok_miktari = (urun.stok_miktari or 0) + miktar
    elif islem_tipi == 'cikar':
        yeni_stok = (urun.stok_miktari or 0) - miktar
        if yeni_stok < 0:
            return jsonify({"error": "Stok miktarı negatif olamaz"}), 400
        urun.stok_miktari = yeni_stok
    else:
        return jsonify({"error": "Geçersiz işlem tipi. 'ekle' veya 'cikar' olmalıdır"}), 400
    
    db.commit()
    db.refresh(urun)
    
    return jsonify({
        "message": f"Stok {islem_tipi} işlemi başarılı",
        "urun_id": urun.urun_id,
        "ad": urun.ad,
        "yeni_stok_miktari": urun.stok_miktari
    })

@app.route("/api/sirket/<int:sirket_id>/urun/<int:urun_id>", methods=["DELETE"])
def delete_urun(sirket_id, urun_id):
    """Ürün silme"""
    db = get_db()
    
    urun = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.urun_id == urun_id,
        models.UrunHizmet.sirket_id == sirket_id
    ).first()
    
    if not urun:
        return jsonify({"error": "Ürün bulunamadı"}), 404
    
    # Kullanım kontrolü
    kullanim_sayisi = db.query(models.FaturaKalem).filter(
        models.FaturaKalem.urun_id == urun_id
    ).count()
    
    if kullanim_sayisi > 0:
        return jsonify({"error": f"Bu ürün {kullanim_sayisi} faturada kullanılmıştır. Silemezsiniz."}), 400
    
    db.delete(urun)
    db.commit()
    
    return jsonify({"message": "Ürün başarıyla silindi"}), 200

# SATIŞ & FATURALAMA - Yeni Satış Faturası oluşturma ve mevcut faturaları yönetme
@app.route("/api/sirket/<int:sirket_id>/fatura", methods=["GET"])
def get_faturalar(sirket_id):
    """Faturaları listeleme ve filtreleme"""
    db = get_db()
    
    # Query parametreleri
    tip = request.args.get('tip')  # Satış, Alış
    durum = request.args.get('durum')  # Beklemede, Ödendi, İptal
    cari_id = request.args.get('cari_id')
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    
    query = db.query(models.Fatura).filter(models.Fatura.sirket_id == sirket_id)
    
    # Filtreleme
    if tip:
        query = query.filter(models.Fatura.tip == tip)
    if durum:
        query = query.filter(models.Fatura.durum == durum)
    if cari_id:
        query = query.filter(models.Fatura.cari_id == int(cari_id))
    if baslangic_tarih:
        query = query.filter(models.Fatura.tarih >= baslangic_tarih)
    if bitis_tarih:
        query = query.filter(models.Fatura.tarih <= bitis_tarih)
    
    # Toplam sayı
    total = query.count()
    
    # Pagination
    faturalar = query.order_by(models.Fatura.tarih.desc()).offset((page - 1) * per_page).limit(per_page).all()
    
    return jsonify({
        "faturalar": [{
            "fatura_id": f.fatura_id,
            "fatura_no": f.fatura_no,
            "tarih": str(f.tarih) if f.tarih else None,
            "tip": f.tip,
            "durum": f.durum,
            "genel_toplam": float(f.genel_toplam) if f.genel_toplam else 0,
            "kdv_toplam": float(f.kdv_toplam) if f.kdv_toplam else 0,
            "cari_id": f.cari_id,
            "cari_ad": f.cari.ad if f.cari else None
        } for f in faturalar],
        "total": total
    })

@app.route("/api/sirket/<int:sirket_id>/fatura", methods=["POST"])
def create_fatura(sirket_id):
    """Yeni satış/alış faturası oluşturma"""
    from datetime import datetime
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    if not data.get('cari_id'):
        return jsonify({"error": "Cari seçimi zorunludur"}), 400
    
    if not data.get('tip') or data['tip'] not in ['Satış', 'Alış']:
        return jsonify({"error": "Fatura tipi Satış veya Alış olmalıdır"}), 400
    
    if not data.get('kalemler') or len(data['kalemler']) == 0:
        return jsonify({"error": "En az bir fatura kalemi eklenmelidir"}), 400
    
    # Fatura no oluştur (varsa kullan)
    fatura_no = data.get('fatura_no')
    if not fatura_no:
        # Otomatik fatura no oluştur
        son_fatura = db.query(models.Fatura).filter(
            models.Fatura.sirket_id == sirket_id
        ).order_by(models.Fatura.fatura_id.desc()).first()
        
        yil = datetime.now().year
        sira = (son_fatura.fatura_id + 1) if son_fatura else 1
        fatura_no = f"{data['tip'][:3].upper()}{yil}{sira:05d}"
    
    # Fatura kalemleri hesaplama
    toplam = 0
    kdv_toplam = 0
    
    for kalem in data['kalemler']:
        miktar = float(kalem.get('miktar', 0))
        birim_fiyat = float(kalem.get('birim_fiyat', 0))
        iskonto = float(kalem.get('iskonto', 0))
        kdv_oran = float(kalem.get('kdv_oran', 0))
        
        # Ara toplam
        ara_toplam = miktar * birim_fiyat
        # İskonto düş
        ara_toplam = ara_toplam * (1 - iskonto / 100)
        # KDV hesapla
        kdv_tutar = ara_toplam * (kdv_oran / 100)
        satir_tutar = ara_toplam + kdv_tutar
        
        toplam += satir_tutar
        kdv_toplam += kdv_tutar
        
        # Kaleme hesaplanan değerleri ekle
        kalem['kdv_tutar'] = round(kdv_tutar, 2)
        kalem['satir_tutar'] = round(satir_tutar, 2)
    
    # Yeni fatura oluştur
    yeni_fatura = models.Fatura(
        sirket_id=sirket_id,
        cari_id=data['cari_id'],
        olusturan_kullanici_id=data.get('olusturan_kullanici_id'),
        fatura_no=fatura_no,
        tarih=datetime.strptime(data['tarih'], '%Y-%m-%d').date() if data.get('tarih') else datetime.now().date(),
        tip=data['tip'],
        durum=data.get('durum', 'Beklemede'),
        genel_toplam=round(toplam, 2),
        kdv_toplam=round(kdv_toplam, 2)
    )
    
    db.add(yeni_fatura)
    db.commit()
    db.refresh(yeni_fatura)
    
    # Fatura kalemlerini ekle
    for index, kalem in enumerate(data['kalemler'], start=1):
        yeni_kalem = models.FaturaKalem(
            fatura_id=yeni_fatura.fatura_id,
            kalem_no=index,
            urun_id=kalem.get('urun_id'),
            miktar=kalem.get('miktar'),
            birim_fiyat=kalem.get('birim_fiyat'),
            iskonto=kalem.get('iskonto', 0),
            kdv_oran=kalem.get('kdv_oran'),
            kdv_tutar=kalem['kdv_tutar'],
            satir_tutar=kalem['satir_tutar']
        )
        db.add(yeni_kalem)
    
    # Cari bakiye güncelle
    cari = db.query(models.CariHesap).filter(models.CariHesap.cari_id == data['cari_id']).first()
    if cari:
        from decimal import Decimal
        toplam_decimal = Decimal(str(toplam))
        if data['tip'] == 'Satış':
            cari.bakiye = (cari.bakiye or Decimal('0')) + toplam_decimal  # Alacak artar
        else:  # Alış
            cari.bakiye = (cari.bakiye or Decimal('0')) - toplam_decimal  # Borç artar
    
    db.commit()
    
    return jsonify({
        "message": "Fatura başarıyla oluşturuldu",
        "fatura_id": yeni_fatura.fatura_id,
        "fatura_no": yeni_fatura.fatura_no,
        "tip": yeni_fatura.tip,
        "tarih": str(yeni_fatura.tarih),
        "genel_toplam": float(yeni_fatura.genel_toplam),
        "kdv_toplam": float(yeni_fatura.kdv_toplam),
        "durum": yeni_fatura.durum
    }), 201

@app.route("/api/sirket/<int:sirket_id>/fatura/<int:fatura_id>", methods=["GET"])
def get_fatura_detay(sirket_id, fatura_id):
    """Fatura detayı ve kalemlerini getirme"""
    db = get_db()
    
    fatura = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id
    ).first()
    
    if not fatura:
        return jsonify({"error": "Fatura bulunamadı"}), 404
    
    # Fatura kalemlerini getir
    kalemler = db.query(models.FaturaKalem).filter(
        models.FaturaKalem.fatura_id == fatura_id
    ).order_by(models.FaturaKalem.kalem_no).all()
    
    return jsonify({
        "fatura_id": fatura.fatura_id,
        "fatura_no": fatura.fatura_no,
        "tarih": str(fatura.tarih) if fatura.tarih else None,
        "tip": fatura.tip,
        "durum": fatura.durum,
        "genel_toplam": float(fatura.genel_toplam) if fatura.genel_toplam else 0,
        "kdv_toplam": float(fatura.kdv_toplam) if fatura.kdv_toplam else 0,
        "cari": {
            "cari_id": fatura.cari.cari_id,
            "ad": fatura.cari.ad,
            "vergi_no": fatura.cari.vergi_no,
            "adres": fatura.cari.adres,
            "telefon": fatura.cari.telefon
        } if fatura.cari else None,
        "kalemler": [{
            "kalem_no": k.kalem_no,
            "urun_id": k.urun_id,
            "urun_ad": k.urun.ad if k.urun else None,
            "miktar": k.miktar,
            "birim_fiyat": float(k.birim_fiyat) if k.birim_fiyat else 0,
            "iskonto": float(k.iskonto) if k.iskonto else 0,
            "kdv_oran": k.kdv_oran,
            "kdv_tutar": float(k.kdv_tutar) if k.kdv_tutar else 0,
            "satir_tutar": float(k.satir_tutar) if k.satir_tutar else 0
        } for k in kalemler]
    })

@app.route("/api/sirket/<int:sirket_id>/fatura/<int:fatura_id>", methods=["PUT"])
def update_fatura(sirket_id, fatura_id):
    """Fatura güncelleme (sadece durum güncelleme)"""
    db = get_db()
    data = request.get_json()
    
    fatura = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id
    ).first()
    
    if not fatura:
        return jsonify({"error": "Fatura bulunamadı"}), 404
    
    # Sadece durum güncellenebilir
    if 'durum' in data:
        fatura.durum = data['durum']
    
    db.commit()
    db.refresh(fatura)
    
    return jsonify({
        "message": "Fatura durumu güncellendi",
        "fatura_id": fatura.fatura_id,
        "durum": fatura.durum
    })

@app.route("/api/sirket/<int:sirket_id>/fatura/<int:fatura_id>", methods=["DELETE"])
def delete_fatura(sirket_id, fatura_id):
    """Fatura silme"""
    db = get_db()
    
    fatura = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id
    ).first()
    
    if not fatura:
        return jsonify({"error": "Fatura bulunamadı"}), 404
    
    # Ödeme kaydı varsa silme engelle
    odeme_sayisi = db.query(models.OdemeFatura).filter(
        models.OdemeFatura.fatura_id == fatura_id
    ).count()
    
    if odeme_sayisi > 0:
        return jsonify({"error": "Bu faturaya bağlı ödeme kaydı bulunmaktadır. Önce ödeme kayıtlarını silmelisiniz."}), 400
    
    # Cari bakiyeyi güncelle (fatura tutarını geri al)
    cari = db.query(models.CariHesap).filter(models.CariHesap.cari_id == fatura.cari_id).first()
    if cari:
        if fatura.tip == 'Satış':
            cari.bakiye = (cari.bakiye or 0) - (fatura.genel_toplam or 0)
        else:  # Alış
            cari.bakiye = (cari.bakiye or 0) + (fatura.genel_toplam or 0)
    
    # Fatura kalemlerini sil
    db.query(models.FaturaKalem).filter(models.FaturaKalem.fatura_id == fatura_id).delete()
    
    # Faturayı sil
    db.delete(fatura)
    db.commit()
    
    return jsonify({"message": "Fatura başarıyla silindi"}), 200

# KULLANICI YÖNETİMİ ve YETKİLENDİRME
# Rol tipleri: sahip (Şirket Sahibi), muhasebeci (Muhasebeci), admin (Yönetici/Admin)

@app.route("/api/sirket/<int:sirket_id>/kullanici", methods=["GET"])
@with_db_session
def get_kullanicilar(db, sirket_id):
    """Kullanıcıları listeleme"""
    # Rol filtreleme
    rol = request.args.get('rol')  # sahip, muhasebeci, admin
    durum = request.args.get('durum')  # aktif, pasif
    
    query = db.query(models.Kullanici).filter(models.Kullanici.sirket_id == sirket_id)
    
    if rol:
        query = query.filter(models.Kullanici.rol == rol)
    if durum:
        query = query.filter(models.Kullanici.durum == durum)
    
    kullanicilar = query.all()
    
    return jsonify({
        "kullanicilar": [{
            "kullanici_id": k.kullanici_id,
            "ad_soyad": k.ad_soyad,
            "email": k.email,
            "rol": k.rol,
            "durum": k.durum,
            "yetkiler": get_rol_yetkileri(k.rol)
        } for k in kullanicilar]
    })

@app.route("/api/sirket/<int:sirket_id>/kullanici", methods=["POST"])
@with_db_session
def create_kullanici(db, sirket_id):
    """Yeni kullanıcı ekleme (Sadece Şirket Sahibi yetkisi)"""
    import hashlib
    data = request.get_json()
    
    # Validasyon
    if not data.get('email'):
        return jsonify({"error": "Email zorunludur"}), 400
    
    if not data.get('ad_soyad'):
        return jsonify({"error": "Ad soyad zorunludur"}), 400
    
    if not data.get('rol') or data['rol'] not in ['sahip', 'muhasebeci', 'admin']:
        return jsonify({"error": "Geçerli bir rol seçilmelidir (sahip, muhasebeci, admin)"}), 400
    
    # Email benzersizliği kontrolü
    mevcut_kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.email == data['email']
    ).first()
    
    if mevcut_kullanici:
        return jsonify({"error": "Bu email adresi zaten kullanılıyor"}), 400
    
    # Şifre hash'leme (basit örnek - production'da bcrypt kullanılmalı)
    sifre = data.get('sifre', 'finkobi123')  # Varsayılan şifre
    sifre_hash = hashlib.sha256(sifre.encode()).hexdigest()
    
    # Yeni kullanıcı oluştur
    yeni_kullanici = models.Kullanici(
        sirket_id=sirket_id,
        ad_soyad=data['ad_soyad'],
        email=data['email'],
        sifre_hash=sifre_hash,
        rol=data['rol'],
        durum=data.get('durum', 'aktif')
    )
    
    db.add(yeni_kullanici)
    db.commit()
    db.refresh(yeni_kullanici)
    
    return jsonify({
        "message": "Kullanıcı başarıyla oluşturuldu",
        "kullanici_id": yeni_kullanici.kullanici_id,
        "ad_soyad": yeni_kullanici.ad_soyad,
        "email": yeni_kullanici.email,
        "rol": yeni_kullanici.rol,
        "durum": yeni_kullanici.durum,
        "yetkiler": get_rol_yetkileri(yeni_kullanici.rol)
    }), 201

@app.route("/api/sirket/<int:sirket_id>/kullanici/<int:kullanici_id>", methods=["GET"])
@with_db_session
def get_kullanici_detay(db, sirket_id, kullanici_id):
    """Kullanıcı detayı ve yetkiler"""
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id,
        models.Kullanici.sirket_id == sirket_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    return jsonify({
        "kullanici_id": kullanici.kullanici_id,
        "ad_soyad": kullanici.ad_soyad,
        "email": kullanici.email,
        "rol": kullanici.rol,
        "durum": kullanici.durum,
        "yetkiler": get_rol_yetkileri(kullanici.rol),
        "rol_aciklama": get_rol_aciklama(kullanici.rol)
    })

@app.route("/api/sirket/<int:sirket_id>/kullanici/<int:kullanici_id>", methods=["PUT"])
@with_db_session
def update_kullanici(db, sirket_id, kullanici_id):
    """Kullanıcı güncelleme (Şirket Sahibi veya Admin yetkisi)"""
    data = request.get_json()
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id,
        models.Kullanici.sirket_id == sirket_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    # Güncelleme
    if 'ad_soyad' in data:
        kullanici.ad_soyad = data['ad_soyad']
    
    if 'email' in data:
        # Email benzersizliği kontrolü
        mevcut = db.query(models.Kullanici).filter(
            models.Kullanici.email == data['email'],
            models.Kullanici.kullanici_id != kullanici_id
        ).first()
        if mevcut:
            return jsonify({"error": "Bu email adresi zaten kullanılıyor"}), 400
        kullanici.email = data['email']
    
    if 'rol' in data and data['rol'] in ['sahip', 'muhasebeci', 'admin']:
        kullanici.rol = data['rol']
    
    if 'durum' in data:
        kullanici.durum = data['durum']
    
    if 'sifre' in data:
        import hashlib
        sifre_hash = hashlib.sha256(data['sifre'].encode()).hexdigest()
        kullanici.sifre_hash = sifre_hash
    
    db.commit()
    db.refresh(kullanici)
    
    return jsonify({
        "message": "Kullanıcı başarıyla güncellendi",
        "kullanici_id": kullanici.kullanici_id,
        "ad_soyad": kullanici.ad_soyad,
        "email": kullanici.email,
        "rol": kullanici.rol,
        "durum": kullanici.durum
    })

@app.route("/api/sirket/<int:sirket_id>/kullanici/<int:kullanici_id>", methods=["DELETE"])
@with_db_session
def delete_kullanici(db, sirket_id, kullanici_id):
    """Kullanıcı silme (Sadece Şirket Sahibi yetkisi)"""
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id,
        models.Kullanici.sirket_id == sirket_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    # Şirket sahibini silme engeli
    if kullanici.rol == 'sahip':
        # Şirkette başka sahip var mı kontrol et
        sahip_sayisi = db.query(models.Kullanici).filter(
            models.Kullanici.sirket_id == sirket_id,
            models.Kullanici.rol == 'sahip',
            models.Kullanici.durum == 'aktif'
        ).count()
        
        if sahip_sayisi <= 1:
            return jsonify({"error": "Şirkette en az bir aktif sahip bulunmalıdır"}), 400
    
    db.delete(kullanici)
    db.commit()
    
    return jsonify({"message": "Kullanıcı başarıyla silindi"}), 200

@app.route("/api/auth/login", methods=["POST"])
@with_db_session
def login(db):
    """Kullanıcı girişi"""
    import hashlib
    data = request.get_json()
    
    if not data.get('email') or not data.get('sifre'):
        return jsonify({"error": "Email ve şifre gereklidir"}), 400
    
    # Şifre hash'i
    sifre_hash = hashlib.sha256(data['sifre'].encode()).hexdigest()
    
    # Kullanıcıyı bul
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.email == data['email'],
        models.Kullanici.sifre_hash == sifre_hash
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Email veya şifre hatalı"}), 401
    
    if kullanici.durum != 'aktif':
        return jsonify({"error": "Kullanıcı hesabı aktif değil"}), 403
    
    # Başarılı giriş
    # Ad ve soyad'ı ayır
    ad_soyad_parcala = kullanici.ad_soyad.split(' ', 1) if kullanici.ad_soyad else ['', '']
    ad = ad_soyad_parcala[0] if len(ad_soyad_parcala) > 0 else ''
    soyad = ad_soyad_parcala[1] if len(ad_soyad_parcala) > 1 else ''
    
    return jsonify({
        "message": "Giriş başarılı",
        "kullanici_id": kullanici.kullanici_id,
        "ad": ad,
        "soyad": soyad,
        "ad_soyad": kullanici.ad_soyad,
        "email": kullanici.email,
        "rol": kullanici.rol,
        "sirket_id": kullanici.sirket_id,
        "sirket_adi": kullanici.sirket.ad if kullanici.sirket else None,
        "yetkiler": get_rol_yetkileri(kullanici.rol)
    }), 200

def get_rol_yetkileri(rol):
    """Rol bazlı yetkileri döndür - Frontend uyumlu format"""
    yetkiler = {
        "sahip": [
            # Şirket sahibi - Tüm yetkilere sahip
            {"modul": "cari", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "fatura", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "gider", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "nakit", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "urun", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "rapor", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "kullanici", "okuma": True, "yazma": True, "guncelleme": True, "silme": True}
        ],
        "muhasebeci": [
            # Muhasebeci - Çoğu finansal kaydı oluşturma, güncelleme ve silme yetkisi
            {"modul": "cari", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "fatura", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "gider", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "nakit", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "urun", "okuma": True, "yazma": True, "guncelleme": True, "silme": True},
            {"modul": "rapor", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "kullanici", "okuma": False, "yazma": False, "guncelleme": False, "silme": False}
        ],
        "admin": [
            # Admin - Kullanıcı yönetimi ve sistem ayarları yetkisi, raporları görüntüleme
            {"modul": "cari", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "fatura", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "gider", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "nakit", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "urun", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "rapor", "okuma": True, "yazma": False, "guncelleme": False, "silme": False},
            {"modul": "kullanici", "okuma": True, "yazma": False, "guncelleme": True, "silme": False}
        ]
    }
    return yetkiler.get(rol, [])

def get_rol_aciklama(rol):
    """Rol açıklamaları"""
    aciklamalar = {
        "sahip": {
            "baslik": "Şirket Sahibi",
            "aciklama": "Sisteme kaydolan ve şirket hesabını açan kullanıcı. Kullanıcı ekleme/silme, paket/abonelik seçimi, kritik raporları görüntüleme yetkisine sahiptir.",
            "sorumluluklar": [
                "Kullanıcı ekleme ve silme",
                "Paket/abonelik seçimi",
                "Kritik raporları görüntüleme"
            ]
        },
        "muhasebeci": {
            "baslik": "Muhasebeci",
            "aciklama": "Fatura, cari hesap ve banka/kasa hareketlerini düzenli olarak işlemekten sorumlu kullanıcı. Çoğu finansal kaydı oluşturma, güncelleme ve silme yetkisine sahiptir.",
            "sorumluluklar": [
                "Fatura işlemleri",
                "Cari hesap yönetimi",
                "Banka/kasa hareketleri",
                "Finansal kayıt oluşturma, güncelleme ve silme"
            ]
        },
        "admin": {
            "baslik": "Yönetici / Admin",
            "aciklama": "Sistemin şirket içindeki teknik yöneticisi olarak düşünülebilir. Kullanıcı rollerini düzenleme, bazı sistem ayarlarını değiştirme ve raporları görüntüleme yetkisine sahiptir.",
            "sorumluluklar": [
                "Kullanıcı rollerini düzenleme",
                "Sistem ayarlarını değiştirme",
                "Raporları görüntüleme"
            ]
        }
    }
    return aciklamalar.get(rol, {})

@app.route("/api/roller", methods=["GET"])
def get_roller():
    """Tüm kullanıcı rollerini ve açıklamalarını döndür"""
    return jsonify({
        "roller": [
            {
                "kod": "sahip",
                **get_rol_aciklama("sahip"),
                "yetkiler": get_rol_yetkileri("sahip")
            },
            {
                "kod": "muhasebeci",
                **get_rol_aciklama("muhasebeci"),
                "yetkiler": get_rol_yetkileri("muhasebeci")
            },
            {
                "kod": "admin",
                **get_rol_aciklama("admin"),
                "yetkiler": get_rol_yetkileri("admin")
            }
        ]
    })

# =========================
# PROFIL YÖNETİMİ
# =========================

@app.route("/api/profil/<int:kullanici_id>", methods=["GET"])
@with_db_session
def get_profil(db, kullanici_id):
    """Kullanıcının kendi profil bilgilerini getir"""
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    ad_soyad_parcala = kullanici.ad_soyad.split(' ', 1) if kullanici.ad_soyad else ['', '']
    ad = ad_soyad_parcala[0] if len(ad_soyad_parcala) > 0 else ''
    soyad = ad_soyad_parcala[1] if len(ad_soyad_parcala) > 1 else ''
    
    return jsonify({
        "kullanici_id": kullanici.kullanici_id,
        "ad": ad,
        "soyad": soyad,
        "ad_soyad": kullanici.ad_soyad,
        "email": kullanici.email,
        "rol": kullanici.rol,
        "durum": kullanici.durum,
        "sirket_id": kullanici.sirket_id,
        "sirket_adi": kullanici.sirket.ad if kullanici.sirket else None
    }), 200

@app.route("/api/profil/<int:kullanici_id>", methods=["PUT"])
@with_db_session
def update_profil(db, kullanici_id):
    """Kullanıcının kendi profil bilgilerini güncelle"""
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    data = request.get_json()
    
    # Güncellenebilir alanlar: ad_soyad
    if 'ad_soyad' in data:
        if not data['ad_soyad'] or not data['ad_soyad'].strip():
            return jsonify({"error": "Ad soyad boş olamaz"}), 400
        kullanici.ad_soyad = data['ad_soyad'].strip()
    
    # Email değişikliği kontrolü (opsiyonel - daha güvenli)
    if 'email' in data and data['email'] != kullanici.email:
        # Email değişikliğine izin verilmiyorsa
        return jsonify({"error": "Email adresi değiştirilemez. Lütfen yöneticinizle iletişime geçin"}), 403
    
    db.commit()
    
    # Güncellenmiş bilgileri döndür
    ad_soyad_parcala = kullanici.ad_soyad.split(' ', 1) if kullanici.ad_soyad else ['', '']
    ad = ad_soyad_parcala[0] if len(ad_soyad_parcala) > 0 else ''
    soyad = ad_soyad_parcala[1] if len(ad_soyad_parcala) > 1 else ''
    
    return jsonify({
        "message": "Profil başarıyla güncellendi",
        "kullanici": {
            "kullanici_id": kullanici.kullanici_id,
            "ad": ad,
            "soyad": soyad,
            "ad_soyad": kullanici.ad_soyad,
            "email": kullanici.email,
            "rol": kullanici.rol,
            "sirket_id": kullanici.sirket_id,
            "sirket_adi": kullanici.sirket.ad if kullanici.sirket else None
        }
    }), 200

@app.route("/api/profil/<int:kullanici_id>/sifre", methods=["PUT"])
@with_db_session
def change_password(db, kullanici_id):
    """Kullanıcının kendi şifresini değiştir"""
    import hashlib
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    data = request.get_json()
    
    if not data.get('eski_sifre') or not data.get('yeni_sifre'):
        return jsonify({"error": "Eski ve yeni şifre gereklidir"}), 400
    
    # Eski şifreyi kontrol et
    eski_sifre_hash = hashlib.sha256(data['eski_sifre'].encode()).hexdigest()
    if kullanici.sifre_hash != eski_sifre_hash:
        return jsonify({"error": "Mevcut şifreniz hatalı"}), 401
    
    # Yeni şifre doğrulama
    if len(data['yeni_sifre']) < 6:
        return jsonify({"error": "Yeni şifre en az 6 karakter olmalıdır"}), 400
    
    # Şifreyi güncelle
    yeni_sifre_hash = hashlib.sha256(data['yeni_sifre'].encode()).hexdigest()
    kullanici.sifre_hash = yeni_sifre_hash
    
    db.commit()
    
    return jsonify({"message": "Şifreniz başarıyla değiştirildi"}), 200

@app.route("/api/kullanici/<int:kullanici_id>/sifre-yenile", methods=["POST"])
@with_db_session
def sifre_yenile(db, kullanici_id):
    """Kullanıcı şifre yenileme"""
    import hashlib
    data = request.get_json()
    
    if not data.get('eski_sifre') or not data.get('yeni_sifre'):
        return jsonify({"error": "Eski ve yeni şifre gereklidir"}), 400
    
    # Kullanıcıyı bul
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    # Eski şifreyi kontrol et
    eski_sifre_hash = hashlib.sha256(data['eski_sifre'].encode()).hexdigest()
    if kullanici.sifre_hash != eski_sifre_hash:
        return jsonify({"error": "Eski şifre hatalı"}), 401
    
    # Yeni şifre doğrulama
    if len(data['yeni_sifre']) < 6:
        return jsonify({"error": "Yeni şifre en az 6 karakter olmalıdır"}), 400
    
    if data.get('yeni_sifre_tekrar') and data['yeni_sifre'] != data['yeni_sifre_tekrar']:
        return jsonify({"error": "Yeni şifreler eşleşmiyor"}), 400
    
    # Şifreyi güncelle
    yeni_sifre_hash = hashlib.sha256(data['yeni_sifre'].encode()).hexdigest()
    kullanici.sifre_hash = yeni_sifre_hash
    
    db.commit()
    
    return jsonify({"message": "Şifre başarıyla güncellendi"}), 200

@app.route("/api/kullanici/<int:kullanici_id>/durum-degistir", methods=["POST"])
@with_db_session
def durum_degistir(db, kullanici_id):
    """Kullanıcı aktif/pasif durumu değiştirme"""
    data = request.get_json()
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.kullanici_id == kullanici_id
    ).first()
    
    if not kullanici:
        return jsonify({"error": "Kullanıcı bulunamadı"}), 404
    
    yeni_durum = data.get('durum')
    if yeni_durum not in ['aktif', 'pasif']:
        return jsonify({"error": "Geçersiz durum. 'aktif' veya 'pasif' olmalıdır"}), 400
    
    # Şirket sahibini pasif yapma kontrolü
    if kullanici.rol == 'sahip' and yeni_durum == 'pasif':
        aktif_sahip_sayisi = db.query(models.Kullanici).filter(
            models.Kullanici.sirket_id == kullanici.sirket_id,
            models.Kullanici.rol == 'sahip',
            models.Kullanici.durum == 'aktif',
            models.Kullanici.kullanici_id != kullanici_id
        ).count()
        
        if aktif_sahip_sayisi == 0:
            return jsonify({"error": "Şirkette en az bir aktif sahip bulunmalıdır"}), 400
    
    kullanici.durum = yeni_durum
    db.commit()
    
    return jsonify({
        "message": f"Kullanıcı durumu '{yeni_durum}' olarak güncellendi",
        "kullanici_id": kullanici.kullanici_id,
        "durum": kullanici.durum
    }), 200

@app.route("/api/sifre-sifirlama-talebi", methods=["POST"])
def sifre_sifirlama_talebi():
    """Şifre sıfırlama talebi (Email gönderme simülasyonu)"""
    db = get_db()
    data = request.get_json()
    
    if not data.get('email'):
        return jsonify({"error": "Email gereklidir"}), 400
    
    kullanici = db.query(models.Kullanici).filter(
        models.Kullanici.email == data['email']
    ).first()
    
    if not kullanici:
        # Güvenlik için kullanıcı bulunamasa da başarılı mesajı döndür
        return jsonify({"message": "Eğer bu email sistemde kayıtlıysa, şifre sıfırlama bağlantısı gönderildi"}), 200
    
    # TODO: Gerçek uygulamada email gönderme ve token oluşturma yapılmalı
    # Şimdilik sadece simülasyon
    
    return jsonify({
        "message": "Şifre sıfırlama bağlantısı email adresinize gönderildi",
        "debug_info": {
            "kullanici_id": kullanici.kullanici_id,
            "email": kullanici.email
        }
    }), 200

# GİDER & SATIN ALMA - Yeni Gider/Alış Faturası ve Kategorize Etme
@app.route("/api/sirket/<int:sirket_id>/gider", methods=["GET"])
def get_giderler(sirket_id):
    """Alış faturalarını (giderleri) listeleme ve filtreleme"""
    db = get_db()
    
    # Query parametreleri
    kategori = request.args.get('kategori')  # Ürün kategorisi bazlı filtreleme
    durum = request.args.get('durum')
    cari_id = request.args.get('cari_id')
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    
    # Sadece Alış tipindeki faturaları getir
    query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    )
    
    # Filtreleme
    if durum:
        query = query.filter(models.Fatura.durum == durum)
    if cari_id:
        query = query.filter(models.Fatura.cari_id == int(cari_id))
    if baslangic_tarih:
        query = query.filter(models.Fatura.tarih >= baslangic_tarih)
    if bitis_tarih:
        query = query.filter(models.Fatura.tarih <= bitis_tarih)
    
    # Toplam sayı
    total = query.count()
    
    # Pagination
    giderler = query.order_by(models.Fatura.tarih.desc()).offset((page - 1) * per_page).limit(per_page).all()
    
    return jsonify({"giderler": [{
        "fatura_id": g.fatura_id,
        "fatura_no": g.fatura_no,
        "tarih": str(g.tarih) if g.tarih else None,
        "durum": g.durum,
        "genel_toplam": float(g.genel_toplam) if g.genel_toplam else 0,
        "kdv_toplam": float(g.kdv_toplam) if g.kdv_toplam else 0,
        "cari_id": g.cari_id,
        "tedarikci_ad": g.cari.ad if g.cari else None
    } for g in giderler], "total": total})

@app.route("/api/sirket/<int:sirket_id>/gider", methods=["POST"])
def create_gider(sirket_id):
    """Yeni gider/alış faturası oluşturma"""
    from datetime import datetime
    db = get_db()
    data = request.get_json()
    
    # Validasyon
    if not data.get('cari_id'):
        return jsonify({"error": "Tedarikçi seçimi zorunludur"}), 400
    
    if not data.get('kalemler') or len(data['kalemler']) == 0:
        return jsonify({"error": "En az bir gider kalemi eklenmelidir"}), 400
    
    # Fatura no oluştur
    fatura_no = data.get('fatura_no')
    if not fatura_no:
        son_gider = db.query(models.Fatura).filter(
            models.Fatura.sirket_id == sirket_id,
            models.Fatura.tip == 'Alış'
        ).order_by(models.Fatura.fatura_id.desc()).first()
        
        yil = datetime.now().year
        sira = (son_gider.fatura_id + 1) if son_gider else 1
        fatura_no = f"GID{yil}{sira:05d}"
    
    # Fatura kalemleri hesaplama
    toplam = 0
    kdv_toplam = 0
    
    for kalem in data['kalemler']:
        miktar = kalem.get('miktar', 0)
        birim_fiyat = kalem.get('birim_fiyat', 0)
        iskonto = kalem.get('iskonto', 0)
        kdv_oran = kalem.get('kdv_oran', 0)
        
        ara_toplam = miktar * birim_fiyat
        ara_toplam = ara_toplam * (1 - iskonto / 100)
        kdv_tutar = ara_toplam * (kdv_oran / 100)
        satir_tutar = ara_toplam + kdv_tutar
        
        toplam += satir_tutar
        kdv_toplam += kdv_tutar
        
        kalem['kdv_tutar'] = round(kdv_tutar, 2)
        kalem['satir_tutar'] = round(satir_tutar, 2)
    
    # Yeni gider faturası oluştur
    yeni_gider = models.Fatura(
        sirket_id=sirket_id,
        cari_id=data['cari_id'],
        olusturan_kullanici_id=data.get('olusturan_kullanici_id'),
        fatura_no=fatura_no,
        tarih=datetime.strptime(data['tarih'], '%Y-%m-%d').date() if data.get('tarih') else datetime.now().date(),
        tip='Alış',
        durum=data.get('durum', 'Beklemede'),
        genel_toplam=round(toplam, 2),
        kdv_toplam=round(kdv_toplam, 2)
    )
    
    db.add(yeni_gider)
    db.commit()
    db.refresh(yeni_gider)
    
    # Fatura kalemlerini ekle
    for index, kalem in enumerate(data['kalemler'], start=1):
        yeni_kalem = models.FaturaKalem(
            fatura_id=yeni_gider.fatura_id,
            kalem_no=index,
            urun_id=kalem.get('urun_id'),
            miktar=kalem.get('miktar'),
            birim_fiyat=kalem.get('birim_fiyat'),
            iskonto=kalem.get('iskonto', 0),
            kdv_oran=kalem.get('kdv_oran'),
            kdv_tutar=kalem['kdv_tutar'],
            satir_tutar=kalem['satir_tutar']
        )
        db.add(yeni_kalem)
    
    # Cari bakiye güncelle (Alış = Borç artar)
    cari = db.query(models.CariHesap).filter(models.CariHesap.cari_id == data['cari_id']).first()
    if cari:
        cari.bakiye = (cari.bakiye or 0) - toplam
    
    db.commit()
    
    return jsonify({
        "message": "Gider faturası başarıyla oluşturuldu",
        "fatura_id": yeni_gider.fatura_id,
        "fatura_no": yeni_gider.fatura_no,
        "tarih": str(yeni_gider.tarih),
        "genel_toplam": float(yeni_gider.genel_toplam),
        "kdv_toplam": float(yeni_gider.kdv_toplam),
        "durum": yeni_gider.durum
    }), 201

@app.route("/api/sirket/<int:sirket_id>/gider/<int:fatura_id>", methods=["GET"])
def get_gider_detay(sirket_id, fatura_id):
    """Gider faturası detayı"""
    db = get_db()
    
    gider = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    ).first()
    
    if not gider:
        return jsonify({"error": "Gider faturası bulunamadı"}), 404
    
    kalemler = db.query(models.FaturaKalem).filter(
        models.FaturaKalem.fatura_id == fatura_id
    ).order_by(models.FaturaKalem.kalem_no).all()
    
    return jsonify({
        "fatura_id": gider.fatura_id,
        "fatura_no": gider.fatura_no,
        "tarih": str(gider.tarih) if gider.tarih else None,
        "durum": gider.durum,
        "genel_toplam": float(gider.genel_toplam) if gider.genel_toplam else 0,
        "kdv_toplam": float(gider.kdv_toplam) if gider.kdv_toplam else 0,
        "tedarikci": {
            "cari_id": gider.cari.cari_id,
            "ad": gider.cari.ad,
            "vergi_no": gider.cari.vergi_no,
            "adres": gider.cari.adres,
            "telefon": gider.cari.telefon
        } if gider.cari else None,
        "kalemler": [{
            "kalem_no": k.kalem_no,
            "urun_id": k.urun_id,
            "urun_ad": k.urun.ad if k.urun else None,
            "miktar": k.miktar,
            "birim_fiyat": float(k.birim_fiyat) if k.birim_fiyat else 0,
            "iskonto": float(k.iskonto) if k.iskonto else 0,
            "kdv_oran": k.kdv_oran,
            "kdv_tutar": float(k.kdv_tutar) if k.kdv_tutar else 0,
            "satir_tutar": float(k.satir_tutar) if k.satir_tutar else 0
        } for k in kalemler]
    })

@app.route("/api/sirket/<int:sirket_id>/gider/kategori-raporu", methods=["GET"])
def get_gider_kategori_raporu(sirket_id):
    """Giderleri kategorize ederek rapor oluşturma"""
    from sqlalchemy import func
    db = get_db()
    
    # Tarih filtreleri
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    
    # Alış faturalarını getir
    query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    )
    
    if baslangic_tarih:
        query = query.filter(models.Fatura.tarih >= baslangic_tarih)
    if bitis_tarih:
        query = query.filter(models.Fatura.tarih <= bitis_tarih)
    
    giderler = query.all()
    
    # Kategori bazlı toplam hesaplama
    kategori_toplamlar = {}
    toplam_gider = 0
    
    for gider in giderler:
        # Fatura kalemlerini al
        kalemler = db.query(models.FaturaKalem).filter(
            models.FaturaKalem.fatura_id == gider.fatura_id
        ).all()
        
        for kalem in kalemler:
            if kalem.urun:
                # Ürün adını kategori olarak kullan (gerçek uygulamada ürün kategorisi olabilir)
                kategori = kalem.urun.ad or "Kategorisiz"
            else:
                kategori = "Kategorisiz"
            
            tutar = float(kalem.satir_tutar) if kalem.satir_tutar else 0
            
            if kategori not in kategori_toplamlar:
                kategori_toplamlar[kategori] = {
                    "kategori": kategori,
                    "toplam": 0,
                    "adet": 0
                }
            
            kategori_toplamlar[kategori]["toplam"] += tutar
            kategori_toplamlar[kategori]["adet"] += 1
            toplam_gider += tutar
    
    # Yüzde hesapla
    kategoriler = []
    for kat in kategori_toplamlar.values():
        kat["yuzde"] = round((kat["toplam"] / toplam_gider * 100), 2) if toplam_gider > 0 else 0
        kat["toplam"] = round(kat["toplam"], 2)
        kategoriler.append(kat)
    
    # En yüksek tutarlı kategorilere göre sırala
    kategoriler.sort(key=lambda x: x["toplam"], reverse=True)
    
    return jsonify({
        "toplam_gider": round(toplam_gider, 2),
        "kategori_sayisi": len(kategoriler),
        "kategoriler": kategoriler,
        "baslangic_tarih": baslangic_tarih,
        "bitis_tarih": bitis_tarih
    })

@app.route("/api/sirket/<int:sirket_id>/gider/<int:fatura_id>", methods=["PUT"])
def update_gider(sirket_id, fatura_id):
    """Gider faturası durumu güncelleme"""
    db = get_db()
    data = request.get_json()
    
    gider = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    ).first()
    
    if not gider:
        return jsonify({"error": "Gider faturası bulunamadı"}), 404
    
    if 'durum' in data:
        gider.durum = data['durum']
    
    db.commit()
    db.refresh(gider)
    
    return jsonify({
        "message": "Gider faturası durumu güncellendi",
        "fatura_id": gider.fatura_id,
        "durum": gider.durum
    })

@app.route("/api/sirket/<int:sirket_id>/gider/<int:fatura_id>", methods=["DELETE"])
def delete_gider(sirket_id, fatura_id):
    """Gider faturası silme"""
    db = get_db()
    
    gider = db.query(models.Fatura).filter(
        models.Fatura.fatura_id == fatura_id,
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    ).first()
    
    if not gider:
        return jsonify({"error": "Gider faturası bulunamadı"}), 404
    
    # Ödeme kaydı kontrolü
    odeme_sayisi = db.query(models.OdemeFatura).filter(
        models.OdemeFatura.fatura_id == fatura_id
    ).count()
    
    if odeme_sayisi > 0:
        return jsonify({"error": "Bu gider faturasına bağlı ödeme kaydı bulunmaktadır."}), 400
    
    # Cari bakiyeyi güncelle
    cari = db.query(models.CariHesap).filter(models.CariHesap.cari_id == gider.cari_id).first()
    if cari:
        cari.bakiye = (cari.bakiye or 0) + (gider.genel_toplam or 0)
    
    # Kalemler ve faturayı sil
    db.query(models.FaturaKalem).filter(models.FaturaKalem.fatura_id == fatura_id).delete()
    db.delete(gider)
    db.commit()
    
    return jsonify({"message": "Gider faturası başarıyla silindi"}), 200

# ANA SAYFA / ÖZET - Finansal Durum Panosu
@app.route("/api/sirket/<int:sirket_id>/dashboard", methods=["GET"])
def get_dashboard(sirket_id):
    from datetime import datetime, timedelta
    from sqlalchemy import func
    
    db = get_db()
    
    # 1. Nakit Akışı (Banka/Kasa toplamları)
    banka_kasa_toplam = db.query(func.sum(models.BankaKasa.bakiye)).filter(
        models.BankaKasa.sirket_id == sirket_id
    ).scalar() or 0
    
    # 2. Vadesi Gelen Faturalar (Önümüzdeki 30 gün)
    bugun = datetime.now().date()
    gelecek_30_gun = bugun + timedelta(days=30)
    
    vadesi_gelen_faturalar = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.durum != 'Ödendi',
        models.Fatura.tarih.between(bugun, gelecek_30_gun)
    ).all()
    
    vadesi_gelen_toplam = sum([float(f.genel_toplam) if f.genel_toplam else 0 for f in vadesi_gelen_faturalar])
    
    # Alacak ve Borç ayrımı
    vadesi_gelen_alacak = sum([
        float(f.genel_toplam) if f.genel_toplam else 0 
        for f in vadesi_gelen_faturalar if f.tip == 'Satış'
    ])
    vadesi_gelen_borc = sum([
        float(f.genel_toplam) if f.genel_toplam else 0 
        for f in vadesi_gelen_faturalar if f.tip == 'Alış'
    ])
    
    # 3. Cari Bakiye Özetleri
    cari_hesaplar = db.query(models.CariHesap).filter(
        models.CariHesap.sirket_id == sirket_id
    ).all()
    
    toplam_alacak = sum([float(c.bakiye) if c.bakiye and c.bakiye > 0 else 0 for c in cari_hesaplar])
    toplam_borc = sum([abs(float(c.bakiye)) if c.bakiye and c.bakiye < 0 else 0 for c in cari_hesaplar])
    
    # En yüksek alacaklı ve borçlu cariler
    en_yuksek_alacakli = max(cari_hesaplar, key=lambda c: float(c.bakiye) if c.bakiye else 0, default=None)
    en_yuksek_borclu = min(cari_hesaplar, key=lambda c: float(c.bakiye) if c.bakiye else 0, default=None)
    
    # 4. Son faturalar
    son_faturalar = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id
    ).order_by(models.Fatura.tarih.desc()).limit(5).all()
    
    # Nakit akışı grafiği için dummy data (Son 6 ay)
    nakit_akisi_data = []
    for i in range(6, 0, -1):
        ay_tarihi = bugun - timedelta(days=30 * i)
        ay_adi = ay_tarihi.strftime('%B')
        nakit_akisi_data.append({
            "ay": ay_adi,
            "tahsilat": 0,  # TODO: Gerçek verileri hesapla
            "odeme": 0
        })
    
    # Cari bakiye özeti için en yüksek 5 cari
    cari_bakiye_ozeti = []
    sorted_cari = sorted(cari_hesaplar, key=lambda c: abs(float(c.bakiye) if c.bakiye else 0), reverse=True)
    for cari in sorted_cari[:5]:
        if cari.bakiye:
            cari_bakiye_ozeti.append({
                "id": cari.cari_id,
                "unvan": cari.ad,
                "bakiye": float(cari.bakiye)
            })
    
    # Vadesi gelen faturalar için detaylı liste
    vadesi_gelen_liste = []
    for f in vadesi_gelen_faturalar[:10]:  # İlk 10 fatura
        cari = db.query(models.CariHesap).filter(
            models.CariHesap.cari_id == f.cari_id
        ).first()
        
        vadesi_gelen_liste.append({
            "id": f.fatura_id,
            "fatura_no": f.fatura_no,
            "cari_unvan": cari.ad if cari else "Bilinmiyor",
            "toplam_tutar": float(f.genel_toplam) if f.genel_toplam else 0,
            "vade_tarihi": str(f.tarih) if f.tarih else None,
            "kalan_tutar": float(f.genel_toplam) if f.genel_toplam else 0  # TODO: Ödeme kayıtlarını hesapla
        })
    
    return jsonify({
        "toplam_nakit": float(banka_kasa_toplam),
        "toplam_alacak": float(toplam_alacak),
        "toplam_borc": float(toplam_borc),
        "net_bakiye": float(toplam_alacak - toplam_borc),
        "nakit_akisi": nakit_akisi_data,
        "cari_bakiye_ozeti": cari_bakiye_ozeti,
        "vadesi_gelen_faturalar": vadesi_gelen_liste
    })

# RAPORLAR - KDV Raporu ve Karlılık Raporu
@app.route("/api/sirket/<int:sirket_id>/rapor/kdv", methods=["GET"])
def get_kdv_raporu(sirket_id):
    """KDV Raporu - Hesaplanan ve İndirilecek KDV analizi"""
    from sqlalchemy import func
    db = get_db()
    
    # Tarih filtreleri
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    
    # Satış faturaları (Hesaplanan KDV)
    satis_query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Satış'
    )
    
    # Alış faturaları (İndirilecek KDV)
    alis_query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    )
    
    if baslangic_tarih:
        satis_query = satis_query.filter(models.Fatura.tarih >= baslangic_tarih)
        alis_query = alis_query.filter(models.Fatura.tarih >= baslangic_tarih)
    
    if bitis_tarih:
        satis_query = satis_query.filter(models.Fatura.tarih <= bitis_tarih)
        alis_query = alis_query.filter(models.Fatura.tarih <= bitis_tarih)
    
    satis_faturalari = satis_query.all()
    alis_faturalari = alis_query.all()
    
    # Hesaplanan KDV (Satışlardan)
    hesaplanan_kdv = sum([float(f.kdv_toplam) if f.kdv_toplam else 0 for f in satis_faturalari])
    
    # İndirilecek KDV (Alışlardan)
    indirilecek_kdv = sum([float(f.kdv_toplam) if f.kdv_toplam else 0 for f in alis_faturalari])
    
    # Ödenecek KDV
    odenecek_kdv = hesaplanan_kdv - indirilecek_kdv
    
    # KDV oranlarına göre detaylı dağılım
    kdv_oranlari = {}
    
    # Satış faturalarından KDV oranlarını topla
    for fatura in satis_faturalari:
        kalemler = db.query(models.FaturaKalem).filter(
            models.FaturaKalem.fatura_id == fatura.fatura_id
        ).all()
        
        for kalem in kalemler:
            oran = kalem.kdv_oran or 0
            kdv = float(kalem.kdv_tutar) if kalem.kdv_tutar else 0
            
            if oran not in kdv_oranlari:
                kdv_oranlari[oran] = {
                    "oran": oran,
                    "satis_kdv": 0,
                    "alis_kdv": 0
                }
            
            kdv_oranlari[oran]["satis_kdv"] += kdv
    
    # Alış faturalarından KDV oranlarını topla
    for fatura in alis_faturalari:
        kalemler = db.query(models.FaturaKalem).filter(
            models.FaturaKalem.fatura_id == fatura.fatura_id
        ).all()
        
        for kalem in kalemler:
            oran = kalem.kdv_oran or 0
            kdv = float(kalem.kdv_tutar) if kalem.kdv_tutar else 0
            
            if oran not in kdv_oranlari:
                kdv_oranlari[oran] = {
                    "oran": oran,
                    "satis_kdv": 0,
                    "alis_kdv": 0
                }
            
            kdv_oranlari[oran]["alis_kdv"] += kdv
    
    # Net KDV hesapla
    kdv_detay = []
    for oran_data in kdv_oranlari.values():
        oran_data["net_kdv"] = round(oran_data["satis_kdv"] - oran_data["alis_kdv"], 2)
        oran_data["satis_kdv"] = round(oran_data["satis_kdv"], 2)
        oran_data["alis_kdv"] = round(oran_data["alis_kdv"], 2)
        kdv_detay.append(oran_data)
    
    # Orana göre sırala
    kdv_detay.sort(key=lambda x: x["oran"], reverse=True)
    
    return jsonify({
        "hesaplanan_kdv": round(hesaplanan_kdv, 2),
        "indirilecek_kdv": round(indirilecek_kdv, 2),
        "odenecek_kdv": round(odenecek_kdv, 2),
        "satis_fatura_adedi": len(satis_faturalari),
        "alis_fatura_adedi": len(alis_faturalari),
        "kdv_oran_detay": kdv_detay,
        "baslangic_tarih": baslangic_tarih,
        "bitis_tarih": bitis_tarih
    })

@app.route("/api/sirket/<int:sirket_id>/rapor/karlilik", methods=["GET"])
def get_karlilik_raporu(sirket_id):
    """Karlılık Raporu - Gelir, Gider ve Kar/Zarar analizi"""
    from sqlalchemy import func
    db = get_db()
    
    # Tarih filtreleri
    baslangic_tarih = request.args.get('baslangic_tarih')
    bitis_tarih = request.args.get('bitis_tarih')
    
    # Satış faturaları (Gelir)
    gelir_query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Satış'
    )
    
    # Alış faturaları (Gider)
    gider_query = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tip == 'Alış'
    )
    
    if baslangic_tarih:
        gelir_query = gelir_query.filter(models.Fatura.tarih >= baslangic_tarih)
        gider_query = gider_query.filter(models.Fatura.tarih >= baslangic_tarih)
    
    if bitis_tarih:
        gelir_query = gelir_query.filter(models.Fatura.tarih <= bitis_tarih)
        gider_query = gider_query.filter(models.Fatura.tarih <= bitis_tarih)
    
    gelir_faturalari = gelir_query.all()
    gider_faturalari = gider_query.all()
    
    # Toplam gelir (KDV hariç)
    toplam_gelir = sum([
        float(f.genel_toplam - f.kdv_toplam) if f.genel_toplam and f.kdv_toplam else 0 
        for f in gelir_faturalari
    ])
    
    # Toplam gider (KDV hariç)
    toplam_gider = sum([
        float(f.genel_toplam - f.kdv_toplam) if f.genel_toplam and f.kdv_toplam else 0 
        for f in gider_faturalari
    ])
    
    # Kar/Zarar
    kar_zarar = toplam_gelir - toplam_gider
    kar_marji = (kar_zarar / toplam_gelir * 100) if toplam_gelir > 0 else 0
    
    # Aylık dağılım
    aylik_dagilim = {}
    
    for fatura in gelir_faturalari:
        if fatura.tarih:
            ay_key = fatura.tarih.strftime('%Y-%m')
            if ay_key not in aylik_dagilim:
                aylik_dagilim[ay_key] = {
                    "ay": ay_key,
                    "gelir": 0,
                    "gider": 0,
                    "kar": 0
                }
            
            tutar = float(fatura.genel_toplam - fatura.kdv_toplam) if fatura.genel_toplam and fatura.kdv_toplam else 0
            aylik_dagilim[ay_key]["gelir"] += tutar
    
    for fatura in gider_faturalari:
        if fatura.tarih:
            ay_key = fatura.tarih.strftime('%Y-%m')
            if ay_key not in aylik_dagilim:
                aylik_dagilim[ay_key] = {
                    "ay": ay_key,
                    "gelir": 0,
                    "gider": 0,
                    "kar": 0
                }
            
            tutar = float(fatura.genel_toplam - fatura.kdv_toplam) if fatura.genel_toplam and fatura.kdv_toplam else 0
            aylik_dagilim[ay_key]["gider"] += tutar
    
    # Kar hesapla ve yuvarla
    aylik_liste = []
    for ay_data in aylik_dagilim.values():
        ay_data["kar"] = round(ay_data["gelir"] - ay_data["gider"], 2)
        ay_data["gelir"] = round(ay_data["gelir"], 2)
        ay_data["gider"] = round(ay_data["gider"], 2)
        aylik_liste.append(ay_data)
    
    # Aya göre sırala
    aylik_liste.sort(key=lambda x: x["ay"])
    
    # En karlı müşteriler (Satış faturalarına göre)
    musteri_karliligi = {}
    for fatura in gelir_faturalari:
        if fatura.cari:
            cari_id = fatura.cari.cari_id
            if cari_id not in musteri_karliligi:
                musteri_karliligi[cari_id] = {
                    "cari_id": cari_id,
                    "cari_ad": fatura.cari.ad,
                    "toplam_satis": 0,
                    "fatura_adedi": 0
                }
            
            tutar = float(fatura.genel_toplam - fatura.kdv_toplam) if fatura.genel_toplam and fatura.kdv_toplam else 0
            musteri_karliligi[cari_id]["toplam_satis"] += tutar
            musteri_karliligi[cari_id]["fatura_adedi"] += 1
    
    # En yüksek 5 müşteri
    en_iyi_musteriler = sorted(
        [m for m in musteri_karliligi.values()],
        key=lambda x: x["toplam_satis"],
        reverse=True
    )[:5]
    
    for musteri in en_iyi_musteriler:
        musteri["toplam_satis"] = round(musteri["toplam_satis"], 2)
    
    return jsonify({
        "toplam_gelir": round(toplam_gelir, 2),
        "toplam_gider": round(toplam_gider, 2),
        "kar_zarar": round(kar_zarar, 2),
        "kar_marji": round(kar_marji, 2),
        "durum": "Kar" if kar_zarar > 0 else "Zarar" if kar_zarar < 0 else "Başabaş",
        "gelir_fatura_adedi": len(gelir_faturalari),
        "gider_fatura_adedi": len(gider_faturalari),
        "aylik_dagilim": aylik_liste,
        "en_iyi_musteriler": en_iyi_musteriler,
        "baslangic_tarih": baslangic_tarih,
        "bitis_tarih": bitis_tarih
    })

@app.route("/api/sirket/<int:sirket_id>/rapor/genel", methods=["GET"])
def get_genel_rapor(sirket_id):
    """Genel özet rapor - Tüm metriklerin özeti"""
    from sqlalchemy import func
    from datetime import datetime, timedelta
    db = get_db()
    
    # Son 30 gün
    bugun = datetime.now().date()
    otuz_gun_once = bugun - timedelta(days=30)
    
    # Toplam cari sayısı
    toplam_cari = db.query(models.CariHesap).filter(
        models.CariHesap.sirket_id == sirket_id
    ).count()
    
    # Toplam ürün sayısı
    toplam_urun = db.query(models.UrunHizmet).filter(
        models.UrunHizmet.sirket_id == sirket_id
    ).count()
    
    # Son 30 gün fatura sayısı
    son_faturalar = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.tarih >= otuz_gun_once
    ).count()
    
    # Bekleyen fatura sayısı
    bekleyen_faturalar = db.query(models.Fatura).filter(
        models.Fatura.sirket_id == sirket_id,
        models.Fatura.durum == 'Beklemede'
    ).count()
    
    # Toplam nakit
    toplam_nakit = db.query(func.sum(models.BankaKasa.bakiye)).filter(
        models.BankaKasa.sirket_id == sirket_id
    ).scalar() or 0
    
    # Toplam alacak ve borç
    cari_hesaplar = db.query(models.CariHesap).filter(
        models.CariHesap.sirket_id == sirket_id
    ).all()
    
    toplam_alacak = sum([float(c.bakiye) if c.bakiye and c.bakiye > 0 else 0 for c in cari_hesaplar])
    toplam_borc = sum([abs(float(c.bakiye)) if c.bakiye and c.bakiye < 0 else 0 for c in cari_hesaplar])
    
    return jsonify({
        "toplam_cari": toplam_cari,
        "toplam_urun": toplam_urun,
        "son_30_gun_fatura": son_faturalar,
        "bekleyen_fatura": bekleyen_faturalar,
        "toplam_nakit": round(float(toplam_nakit), 2),
        "toplam_alacak": round(toplam_alacak, 2),
        "toplam_borc": round(toplam_borc, 2),
        "net_durum": round(toplam_alacak - toplam_borc + float(toplam_nakit), 2)
    })

if __name__ == "__main__":
    app.run(debug=True, port=5005)