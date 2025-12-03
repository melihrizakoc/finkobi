from sqlalchemy import Column, Integer, String, Text, DECIMAL, Date, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Sirket(Base):
    __tablename__ = "sirket"
    
    sirket_id = Column(Integer, primary_key=True, autoincrement=True)
    ad = Column(String(255))
    vergi_no = Column(String(20))
    adres = Column(Text)
    telefon = Column(String(50))
    olusturma_tarihi = Column(TIMESTAMP, default=datetime.now)
    
    # İlişkiler
    banka_kasalar = relationship("BankaKasa", back_populates="sirket")
    cari_hesaplar = relationship("CariHesap", back_populates="sirket")
    kullanicilar = relationship("Kullanici", back_populates="sirket")
    urunler = relationship("UrunHizmet", back_populates="sirket")
    faturalar = relationship("Fatura", back_populates="sirket")
    tahsilatlar_odemeler = relationship("TahsilatOdeme", back_populates="sirket")


class BankaKasa(Base):
    __tablename__ = "banka_kasa"
    
    hesap_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    tip = Column(String(50))
    para_birimi = Column(String(10))
    bakiye = Column(DECIMAL(15, 2))
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="banka_kasalar")
    tahsilatlar_odemeler = relationship("TahsilatOdeme", back_populates="hesap")


class CariHesap(Base):
    __tablename__ = "cari_hesap"
    
    cari_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    ad = Column(String(255))
    vergi_no = Column(String(20))
    tip = Column(String(20))
    adres = Column(Text)
    telefon = Column(String(50))
    bakiye = Column(DECIMAL(15, 2))
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="cari_hesaplar")
    faturalar = relationship("Fatura", back_populates="cari")


class Kullanici(Base):
    __tablename__ = "kullanici"
    
    kullanici_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    ad_soyad = Column(String(255))
    email = Column(String(255), unique=True)
    sifre_hash = Column(String(255))
    rol = Column(String(50))
    durum = Column(String(20))
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="kullanicilar")
    faturalar = relationship("Fatura", back_populates="olusturan_kullanici")
    tahsilatlar_odemeler = relationship("TahsilatOdeme", back_populates="kullanici")


class UrunHizmet(Base):
    __tablename__ = "urun_hizmet"
    
    urun_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    ad = Column(String(255))
    birim = Column(String(20))
    varsayilan_kdv_oran = Column(Integer)
    fiyat = Column(DECIMAL(15, 2))
    stok_miktari = Column(Integer)
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="urunler")
    fatura_kalemleri = relationship("FaturaKalem", back_populates="urun")


class Fatura(Base):
    __tablename__ = "fatura"
    
    fatura_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    cari_id = Column(Integer, ForeignKey("cari_hesap.cari_id"))
    olusturan_kullanici_id = Column(Integer, ForeignKey("kullanici.kullanici_id"))
    fatura_no = Column(String(50), unique=True)
    tarih = Column(Date)
    tip = Column(String(20))
    durum = Column(String(20))
    genel_toplam = Column(DECIMAL(15, 2))
    kdv_toplam = Column(DECIMAL(15, 2))
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="faturalar")
    cari = relationship("CariHesap", back_populates="faturalar")
    olusturan_kullanici = relationship("Kullanici", back_populates="faturalar")
    kalemler = relationship("FaturaKalem", back_populates="fatura")
    odeme_faturalar = relationship("OdemeFatura", back_populates="fatura")


class FaturaKalem(Base):
    __tablename__ = "fatura_kalem"
    
    fatura_id = Column(Integer, ForeignKey("fatura.fatura_id"), primary_key=True)
    kalem_no = Column(Integer, primary_key=True)
    urun_id = Column(Integer, ForeignKey("urun_hizmet.urun_id"))
    miktar = Column(Integer)
    birim_fiyat = Column(DECIMAL(15, 2))
    iskonto = Column(DECIMAL(5, 2))
    kdv_oran = Column(Integer)
    kdv_tutar = Column(DECIMAL(15, 2))
    satir_tutar = Column(DECIMAL(15, 2))
    
    # İlişkiler
    fatura = relationship("Fatura", back_populates="kalemler")
    urun = relationship("UrunHizmet", back_populates="fatura_kalemleri")


class TahsilatOdeme(Base):
    __tablename__ = "tahsilat_odeme"
    
    odeme_id = Column(Integer, primary_key=True, autoincrement=True)
    sirket_id = Column(Integer, ForeignKey("sirket.sirket_id"))
    hesap_id = Column(Integer, ForeignKey("banka_kasa.hesap_id"))
    kullanici_id = Column(Integer, ForeignKey("kullanici.kullanici_id"))
    tutar = Column(DECIMAL(15, 2))
    tarih = Column(Date)
    tur = Column(String(20))
    aciklama = Column(Text)
    
    # İlişkiler
    sirket = relationship("Sirket", back_populates="tahsilatlar_odemeler")
    hesap = relationship("BankaKasa", back_populates="tahsilatlar_odemeler")
    kullanici = relationship("Kullanici", back_populates="tahsilatlar_odemeler")
    odeme_faturalar = relationship("OdemeFatura", back_populates="odeme")


class OdemeFatura(Base):
    __tablename__ = "odeme_fatura"
    
    odeme_id = Column(Integer, ForeignKey("tahsilat_odeme.odeme_id"), primary_key=True)
    fatura_id = Column(Integer, ForeignKey("fatura.fatura_id"), primary_key=True)
    tutar = Column(DECIMAL(15, 2))
    
    # İlişkiler
    odeme = relationship("TahsilatOdeme", back_populates="odeme_faturalar")
    fatura = relationship("Fatura", back_populates="odeme_faturalar")