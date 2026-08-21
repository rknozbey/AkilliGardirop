from fastapi import FastAPI, Depends, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session
import os
import shutil
import database
import json
import re
from PIL import Image

# Google'ın Yeni Nesil Kütüphanesi
from google import genai

app = FastAPI(title="Akıllı Gardırop API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# YENİ NESİL GEMINI API BAĞLANTISI
client = genai.Client(api_key="AQ.Ab8RN6IwDnMskoYHe1EAdyTua0C13aoAUwneu96wRhA8szmPoQ")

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
    return 25, "yazlik"

RENK_UYUMLARI = {
    "siyah": ["beyaz", "siyah", "gri", "kirmizi"],
    "mavi": ["beyaz", "siyah", "gri"],
    "lacivert": ["beyaz", "gri", "acik_mavi"],
    "beyaz": ["siyah", "mavi", "lacivert", "haki"]
}

# ----------------- GERÇEK YAPAY ZEKA (GEMINI) ANALİZİ -----------------
def yapay_zeka_gorsel_analiz(dosya_yolu: str):
    try:
        # Görseli açıp .convert("RGB") ile standartlaştırıyoruz
        img = Image.open(dosya_yolu).convert("RGB")
        
        prompt = """
        Bu fotoğraftaki ana kıyafeti (örneğin gömlek, tişört veya jean) analiz et. 
        SADECE aşağıdaki formatta bir JSON verisi döndür, başka hiçbir şey yazma:
        {
            "ad": "Kısa Ad (Örn: Beyaz Gömlek)",
            "kategori": "ust_giyim, alt_giyim veya dis_giyim",
            "renk": "beyaz, siyah, mavi, kirmizi gibi ana renk",
            "mevsim_uyumu": "yazlik, kislik, baharlik veya her_mevsim"
        }
        """
        
        # Google'ın bizden istediği en güncel model sürümü (3.6)
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=[prompt, img]
        )
        
        match = re.search(r'\{.*?\}', response.text, re.DOTALL)
        if match:
            temiz_metin = match.group(0)
        else:
            temiz_metin = response.text.replace("```json", "").replace("```", "").strip()

        print("--- TEMİZLENMİŞ AI YANITI ---")
        print(temiz_metin)
        print("-----------------------------")
        
        veri = json.loads(temiz_metin)
        veri["kullanim_alani"] = "gunluk" 
        
        return veri
        
    except Exception as e:
        print(f"AI Hatası: {e}")
        return {
            "ad": "Bilinmeyen Kıyafet",
            "kategori": "ust_giyim",
            "renk": "siyah",
            "mevsim_uyumu": "her_mevsim",
            "kullanim_alani": "gunluk"
        }

@app.post("/kiyafet-yukle/")
def kiyafet_yukle(file: UploadFile = File(...), db: Session = Depends(get_db)):
    dosya_yolu = f"{UPLOAD_DIR}/{file.filename}"
    with open(dosya_yolu, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    ai_sonucu = yapay_zeka_gorsel_analiz(dosya_yolu)
    
    yeni_kiyafet = database.Kiyafet(
        ad=ai_sonucu.get("ad", "Kıyafet"),
        kategori=ai_sonucu.get("kategori", "ust_giyim"),
        renk=ai_sonucu.get("renk", "siyah"),
        mevsim_uyumu=ai_sonucu.get("mevsim_uyumu", "her_mevsim"),
        kullanim_alani=ai_sonucu.get("kullanim_alani", "gunluk"),
        resim_url=f"/uploads/{file.filename}"
    )
    db.add(yeni_kiyafet)
    db.commit() 
    db.refresh(yeni_kiyafet)
    
    return {
        "mesaj": "Fotoğraf Gemini AI tarafından başarıyla analiz edildi ve dolaba eklendi!",
        "ai_analizi": ai_sonucu,
        "resim_url": yeni_kiyafet.resim_url
    }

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