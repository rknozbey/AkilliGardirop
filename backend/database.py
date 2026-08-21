from sqlalchemy import create_engine, Column, Integer, String, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime

# SQLite veritabanı dosyamızın adı ve yolu
SQLALCHEMY_DATABASE_URL = "sqlite:///./gardirop.db"

# Veritabanı motorunu başlatıyoruz
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Konuştuğumuz Kiyafetler tablosunun kod karşılığı
class Kiyafet(Base):
    __tablename__ = "kiyafetler"

    id = Column(Integer, primary_key=True, index=True)
    ad = Column(String(100), index=True)                     # Örn: Beyaz Tişört
    kategori = Column(String(50), index=True)                # Örn: ust_giyim
    renk = Column(String(30))                                # Örn: beyaz
    mevsim_uyumu = Column(String(20))                        # Örn: yazlik
    kullanim_alani = Column(String(50))                      # Örn: gunluk
    resim_url = Column(String(255), nullable=True)           # Fotoğraf yolu
    eklenme_tarihi = Column(DateTime, default=datetime.utcnow)

# Kodu çalıştırdığımızda tabloyu fiziksel olarak oluşturacak komut:
Base.metadata.create_all(bind=engine)

print("Veritabanı (gardirop.db) ve 'kiyafetler' tablosu başarıyla oluşturuldu!")