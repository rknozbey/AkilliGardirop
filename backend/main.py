from fastapi import FastAPI, Depends, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session
import random
import os
import shutil
import database

app = FastAPI(title="Akıllı Gardırop API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# YENİ: Fotoğrafların kaydedileceği klasörü oluştur ve dışa aç
UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Bu ayar sayesinde React, "http://127.0.0.1:8000/uploads/foto.png" linkiyle fotoğrafları görebilecek
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

class KiyafetModeli(BaseModel):
    ad: str
    kategori: str
    renk: str
    mevsim_uyumu: str
    kullanim_alani: str
    resim_url: str = None

class KombinIstegi(BaseModel):
    enlem: float
    boylam: float
    etkinlik_turu: str

def hava_durumunu_getir(enlem: float, boylam: float):
    sicaklik = random.randint(15, 35)
    if sicaklik > 25: return sicaklik, "yazlik"
    elif sicaklik < 20: return sicaklik, "kislik"
    else: return sicaklik, "baharlik"
        
RENK_UYUMLARI = {
    "siyah": ["beyaz", "siyah", "gri", "kirmizi"],
    "mavi": ["beyaz", "siyah", "gri"],
    "lacivert": ["beyaz", "gri", "acik_mavi"],
    "beyaz": ["siyah", "mavi", "lacivert", "haki"]
}

# ----------------- YENİ: YAPAY ZEKA SİMÜLASYONU -----------------
def yapay_zeka_gorsel_analiz(dosya_adi: str):
    """
    İleride buraya gerçek bir AI Modeli (Örn: OpenAI Vision veya HuggingFace) bağlanacak.
    Şimdilik gelen fotoğrafın ismine bakarak veya rastgele mantıklı tahminler üretiyoruz.
    """
    # Basit bir simülasyon mantığı: Dosya adında geçen kelimelere göre AI tahmini
    isim = dosya_adi.lower()
    
    kategori = "ust_giyim" # Varsayılan
    if "ceket" in isim or "mont" in isim: kategori = "dis_giyim"
    elif "jean" in isim or "pantolon" in isim or "sort" in isim: kategori = "alt_giyim"
    
    renk = random.choice(["siyah", "beyaz", "mavi", "lacivert"])
    mevsim = random.choice(["yazlik", "kislik", "baharlik", "her_mevsim"])
    
    return {
        "ad": f"AI Tanımlı {dosya_adi.split('.')[0].capitalize()}",
        "kategori": kategori,
        "renk": renk,
        "mevsim_uyumu": mevsim,
        "kullanim_alani": "gunluk" # Şimdilik günlük kabul edelim
    }


# ----------------- API UÇ NOKTALARI -----------------

@app.get("/")
def ana_sayfa():
    return {"mesaj": "Akıllı Gardırop API çalışıyor!"}

# YENİ: Fotoğraf Yükleme ve Yapay Zeka ile Otomatik Kayıt Uç Noktası
@app.post("/kiyafet-yukle/")
def kiyafet_yukle(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # 1. Gelen fotoğrafı uploads/ klasörüne kaydet
    dosya_yolu = f"{UPLOAD_DIR}/{file.filename}"
    with open(dosya_yolu, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # 2. Fotoğrafı Yapay Zeka'ya gönder ve özellikleri çek
    ai_sonucu = yapay_zeka_gorsel_analiz(file.filename)
    
    # 3. AI'dan gelen verilerle SQL Veritabanına yeni kıyafeti otomatik ekle
    yeni_kiyafet = database.Kiyafet(
        ad=ai_sonucu["ad"],
        kategori=ai_sonucu["kategori"],
        renk=ai_sonucu["renk"],
        mevsim_uyumu=ai_sonucu["mevsim_uyumu"],
        kullanim_alani=ai_sonucu["kullanim_alani"],
        resim_url=f"/uploads/{file.filename}"
    )
    db.add(yeni_kiyafet)
    db.commit()
    db.refresh(yeni_kiyafet)
    
    return {
        "mesaj": "Fotoğraf başarıyla yüklendi ve AI tarafından analiz edilip dolaba eklendi!",
        "ai_analizi": ai_sonucu,
        "resim_url": yeni_kiyafet.resim_url
    }

@app.post("/kiyafet-ekle/")
def kiyafet_ekle(kiyafet: KiyafetModeli, db: Session = Depends(get_db)):
    yeni_kiyafet = database.Kiyafet(
        ad=kiyafet.ad, kategori=kiyafet.kategori, renk=kiyafet.renk,
        mevsim_uyumu=kiyafet.mevsim_uyumu, kullanim_alani=kiyafet.kullanim_alani,
        resim_url=kiyafet.resim_url
    )
    db.add(yeni_kiyafet)
    db.commit()
    db.refresh(yeni_kiyafet)
    return {"mesaj": f"{kiyafet.ad} dolaba eklendi!"}

@app.get("/dolap/")
def dolabi_getir(db: Session = Depends(get_db)):
    return db.query(database.Kiyafet).all()

@app.post("/kombin-oner/")
def kombin_oner(istek: KombinIstegi, db: Session = Depends(get_db)):
    sicaklik, mevsim_sarti = hava_durumunu_getir(istek.enlem, istek.boylam)
    
    secilen_dis = None
    secilen_ust = None
    secilen_alt = None

    uygun_altlar = db.query(database.Kiyafet).filter(
        database.Kiyafet.kategori == "alt_giyim",
        database.Kiyafet.kullanim_alani == istek.etkinlik_turu
    ).all()
    
    if uygun_altlar: secilen_alt = uygun_altlar[0]

    if sicaklik <= 25:
        uygun_dislar = db.query(database.Kiyafet).filter(
            database.Kiyafet.kategori == "dis_giyim",
            database.Kiyafet.mevsim_uyumu.in_([mevsim_sarti, "her_mevsim"])
        ).all()
        if uygun_dislar: secilen_dis = uygun_dislar[0]

    referans_renk = secilen_dis.renk if secilen_dis else (secilen_alt.renk if secilen_alt else "siyah")
    uyumlu_renk_listesi = RENK_UYUMLARI.get(referans_renk, ["beyaz", "siyah"])

    uygun_ustler = db.query(database.Kiyafet).filter(database.Kiyafet.kategori == "ust_giyim").all()

    for ust in uygun_ustler:
        if ust.renk in uyumlu_renk_listesi:
            secilen_ust = ust
            break
    
    if not secilen_ust and uygun_ustler: secilen_ust = uygun_ustler[0]

    if not secilen_ust or not secilen_alt:
        return {"mesaj": f"Sıcaklık {sicaklik}°C. Temel parçalar (üst ve alt giyim) eksik!"}

    kombin_sonucu = {"ust": secilen_ust.ad, "alt": secilen_alt.ad}
    if secilen_dis: kombin_sonucu["dis"] = secilen_dis.ad

    return {
        "sicaklik": f"{sicaklik}°C",
        "durum": mevsim_sarti,
        "mesaj": "İşte bugünkü renk uyumlu kombininiz!",
        "kombin": kombin_sonucu
    }