"""
Yardımcı fonksiyonlar ve ortak bağımlılıklar
"""
from database import SessionLocal

def get_db():
    """Veritabanı session'ı oluşturur"""
    db = SessionLocal()
    try:
        return db
    finally:
        db.close()

def get_rol_yetkileri(rol):
    """Rol bazlı yetki listesi"""
    yetkiler = {
        "sahip": [
            "Kullanıcı ekleme/silme/düzenleme",
            "Tüm finansal raporlara erişim",
            "Şirket ayarları yönetimi",
            "Paket ve fatura yönetimi"
        ],
        "muhasebeci": [
            "Fatura girişi ve düzenleme",
            "Cari hesap yönetimi",
            "Banka/kasa işlemleri",
            "Temel finansal raporlar"
        ],
        "admin": [
            "Kullanıcı yönetimi",
            "Sistem ayarları",
            "Tüm raporlar",
            "Veri dışa aktarma"
        ]
    }
    return yetkiler.get(rol, [])
