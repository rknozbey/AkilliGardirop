import React, { useState, useEffect } from 'react';
import { UploadCloud, ScanLine, Sparkles, CheckCircle2, Camera, Shirt, MapPin, Loader2, LayoutGrid, Tag, User, Search, Mail, Lock, LogIn, UserPlus, ArrowRight, Globe, Download, Menu } from 'lucide-react';

const AiKabin = () => {
  // ---------------- AUTHENTICATION (KİMLİK DOĞRULAMA) DURUMLARI ----------------
  const [oturumAcik, setOturumAcik] = useState(false);
  const [authModu, setAuthModu] = useState('giris'); 
  const [mesaj, setMesaj] = useState(null); 

  // Diğer tüm durumlar
  const [aktifSekme, setAktifSekme] = useState('dolap');
  const [dragAktif, setDragAktif] = useState(false);
  const [onIzleme, setOnIzleme] = useState(null);
  const [analizEdiliyor, setAnalizEdiliyor] = useState(false);
  const [sonuc, setSonuc] = useState(null);
  const [etkinlikTuru, setEtkinlikTuru] = useState('gunluk');
  const [kombinYukleniyor, setKombinYukleniyor] = useState(false);
  const [kombinSonuc, setKombinSonuc] = useState(null);
  const [dolapEsyalari, setDolapEsyalari] = useState([]);
  const [dolapYukleniyor, setDolapYukleniyor] = useState(false);

  useEffect(() => {
    if (oturumAcik && aktifSekme === 'dolap') dolabiGetir();
  }, [aktifSekme, oturumAcik]);

  // ---------------- GİRİŞ / KAYIT MANTIĞI ----------------
  const handleAuth = (e) => {
    e.preventDefault();
    if (authModu === 'kayit') {
      setMesaj({ tip: 'basarili', metin: 'Hesabınız başarıyla oluşturuldu! Lütfen giriş yapın.' });
      setAuthModu('giris');
      setTimeout(() => setMesaj(null), 4000); 
    } else {
      setOturumAcik(true);
    }
  };

  // ---------------- FONKSİYONLAR ----------------
  const dosyaIsle = async (file) => {
    if (!file) return;
    setOnIzleme(URL.createObjectURL(file));
    setAnalizEdiliyor(true);
    setSonuc(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("http://127.0.0.1:8000/kiyafet-yukle/", { method: "POST", body: formData });
      const data = await response.json();
      setSonuc(data.ai_analizi);
    } catch (error) { console.error("Yükleme hatası:", error); } 
    finally { setAnalizEdiliyor(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragAktif(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) dosyaIsle(e.dataTransfer.files[0]);
  };

  const dolabiGetir = async () => {
    setDolapYukleniyor(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/dolap/");
      const data = await response.json();
      setDolapEsyalari(data);
    } catch (error) { console.error("Dolap getirme hatası:", error); } 
    finally { setDolapYukleniyor(false); }
  };

  const kombinGetir = () => {
    setKombinYukleniyor(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => kombinIstegiAt(pos.coords.latitude, pos.coords.longitude),
        () => kombinIstegiAt(40.65, 29.27)
      );
    } else {
      kombinIstegiAt(40.65, 29.27);
    }
  };

  const kombinIstegiAt = async (lat, lng) => {
    try {
      const response = await fetch("http://127.0.0.1:8000/kombin-oner/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enlem: lat, boylam: lng, etkinlik_turu: etkinlikTuru }),
      });
      const data = await response.json();
      setKombinSonuc(data);
    } catch (error) { console.error("Kombin hatası:", error); } 
    finally { setKombinYukleniyor(false); }
  };

  const NavItem = ({ icon: Icon, text, secim }) => (
    <button onClick={() => setAktifSekme(secim)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${aktifSekme === secim ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.05)]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
      <Icon className="w-5 h-5" /> {text}
    </button>
  );

  // ================= EKRAN 0: YENİ AÇILIŞ SAYFASI (LANDING PAGE) =================
  if (!oturumAcik) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans overflow-y-auto overflow-x-hidden custom-scrollbar">
        
        {/* EN ÜST MENÜ (NAVBAR) */}
        <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          
          {/* Sol: Logo */}
          <div className="flex items-center gap-2 cursor-pointer">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-extrabold text-white tracking-wide">Gardırop AI</h1>
          </div>

          {/* Orta: Linkler (Masaüstü) */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#" className="hover:text-cyan-400 transition-colors">Özellikler</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Nasıl Çalışır?</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Hakkımızda</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">SSS</a>
          </div>

          {/* Sağ: Aksiyon Butonları */}
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex items-center gap-1 text-slate-300 hover:text-white text-sm font-medium transition-colors">
              <Globe className="w-4 h-4" /> Türkçe
            </button>
            <button className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white px-5 py-2 rounded-full font-bold text-sm shadow-lg shadow-pink-500/25 transition-all">
              <Download className="w-4 h-4" /> Uygulamayı İndir
            </button>
            {/* Mobil Menü İkonu */}
            <button className="lg:hidden text-slate-300 hover:text-white"><Menu className="w-6 h-6" /></button>
          </div>
        </nav>

        {/* HERO SECTION (Bölünmüş Ekran Giriş) */}
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-73px)]">
          
          {/* Sol Kısım (Görsel ve Slogan) */}
          <div className="lg:w-1/2 relative bg-slate-900 overflow-hidden flex items-center justify-center p-12 lg:p-16">
            <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop" alt="AI Fashion" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950/80 to-transparent"></div>
            
            <div className="relative z-10 w-full max-w-lg animate-[fadeIn_0.5s_ease-out]">
              <div className="inline-flex bg-slate-800/80 p-3 rounded-2xl mb-6 border border-slate-700 shadow-xl shadow-cyan-500/10">
                <Sparkles className="w-8 h-8 text-cyan-400" />
              </div>
              <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
                Tarzınızı Yapay Zeka ile <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Şekillendirin.</span>
              </h2>
              <p className="text-lg text-slate-400 mb-10 leading-relaxed">
                Kıyafetlerinizi dijitalleştirin, bölgesel hava durumunuza özel akıllı kombinler oluşturun ve gardırobunuzu tek dokunuşla yönetin.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/50 backdrop-blur-sm"><Camera className="w-5 h-5 text-cyan-400" /><p className="text-slate-200 text-sm font-medium">Görsel Yükle & Anında Analiz Et</p></div>
                <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/50 backdrop-blur-sm"><Shirt className="w-5 h-5 text-blue-400" /><p className="text-slate-200 text-sm font-medium">Hava Durumuna Uygun Kombinler</p></div>
              </div>
            </div>
          </div>

          {/* Sağ Kısım (Form) */}
          <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative bg-slate-950">
            <div className="w-full max-w-md relative z-10">
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-white mb-2">{authModu === 'giris' ? "Tekrar Hoş Geldiniz" : "Hesap Oluşturun"}</h2>
                <p className="text-slate-400 text-sm">{authModu === 'giris' ? "Dijital dolabınıza erişmek için bilgilerinizi girin." : "Akıllı dolap serüveninize hemen başlamak için doldurun."}</p>
              </div>

              {mesaj && (
                <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" /><p className="text-sm font-medium text-green-400">{mesaj.metin}</p></div>
              )}

              <form onSubmit={handleAuth} className="space-y-5">
                {authModu === 'kayit' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Ad Soyad</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                      <input required type="text" placeholder="Adınız Soyadınız" className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-cyan-500 focus:bg-slate-800/50 transition-all" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">E-Posta Adresi</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                    <input required type="email" placeholder="ornek@mail.com" className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-cyan-500 focus:bg-slate-800/50 transition-all" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-sm font-medium text-slate-300">Şifre</label>
                    {authModu === 'giris' && <a href="#" className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors">Şifremi Unuttum</a>}
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                    <input required type="password" placeholder="••••••••" className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-cyan-500 focus:bg-slate-800/50 transition-all" />
                  </div>
                </div>
                <button type="submit" className="w-full mt-4 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 group">
                  {authModu === 'giris' ? 'Giriş Yap' : 'Hesap Oluştur'}
                  <ArrowRight className="w-5 h-5 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-slate-400">
                {authModu === 'giris' ? "Hesabınız yok mu?" : "Zaten hesabınız var mı?"}
                <button onClick={() => { setAuthModu(authModu === 'giris' ? 'kayit' : 'giris'); setMesaj(null); }} className="ml-2 font-bold text-cyan-400 hover:text-cyan-300 transition-colors">
                  {authModu === 'giris' ? 'Ücretsiz Kayıt Ol' : 'Giriş Yap'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ÖZELLİKLER BÖLÜMÜ (Görseldeki "Tanıdık Geldi mi?" kısmı) */}
        <div className="py-24 px-6 md:px-12 bg-slate-900 border-t border-slate-800">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-center text-white mb-16">
              Bu durumlar <span className="text-cyan-400">tanıdık geldi mi?</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Kart 1: Pembe/Kırmızı */}
              <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-3xl hover:bg-red-500/15 transition-colors">
                <h3 className="text-xl font-bold text-red-100 mb-3">Kıyafetin var ama giyemiyorsun</h3>
                <p className="text-red-200/70 text-sm leading-relaxed">
                  Dolabının sadece %20'sini aktif kullanıyorsun. Neyin nerede olduğunu bilmediğin için dolu bir dolap bile boş hissettiriyor. Yapay zeka ile tüm parçalarını tek ekranda gör.
                </p>
              </div>
              
              {/* Kart 2: Sarı/Turuncu */}
              <div className="bg-orange-500/10 border border-orange-500/20 p-8 rounded-3xl hover:bg-orange-500/15 transition-colors">
                <h3 className="text-xl font-bold text-orange-100 mb-3">"Bugün ne giysem?"</h3>
                <p className="text-orange-200/70 text-sm leading-relaxed">
                  Her sabah aynanın karşısında yaşanan karar yorgunluğu güne kötü başlatır. O zihinsel enerjiyi sakla, algoritma senin için hava durumuna uygun kombinleri dakikalar içinde üretsin.
                </p>
              </div>

              {/* Kart 3: Mavi */}
              <div className="bg-blue-500/10 border border-blue-500/20 p-8 rounded-3xl hover:bg-blue-500/15 transition-colors">
                <h3 className="text-xl font-bold text-blue-100 mb-3">Hep benzer kıyafetler alıyorsun</h3>
                <p className="text-blue-200/70 text-sm leading-relaxed">
                  Yeni alışverişlerinin birçoğu zaten sahip olduğun şeylerin bir kopyası. Dolabının içeriğini cebinde taşıyarak israfı ve aynı tarz siyah tişörtün beşincisini almayı bırak.
                </p>
              </div>

              {/* Kart 4: Yeşil */}
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-3xl hover:bg-emerald-500/15 transition-colors">
                <h3 className="text-xl font-bold text-emerald-100 mb-3">Bavul hazırlamak veya hava durumu</h3>
                <p className="text-emerald-200/70 text-sm leading-relaxed">
                  Seyahate çıkarken ne götüreceğini planlamak ya da dışarı çıkarken havanın nasıl olacağını tahmin etmek stresli. Uygulamamız lokasyonuna göre sıcaklık verisini çekerek sana en uygun giysiyi önerir.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
          .custom-scrollbar::-webkit-scrollbar { width: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.5); border-radius: 10px; border: 2px solid #020617; }
        `}} />
      </div>
    );
  }

  // ================= DASHBOARD (KONTROL PANELİ) =================
  // (Burası kontrol paneli kısmımız, bir öncekiyle birebir aynı)
  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden animate-[fadeIn_0.5s_ease-out]">
      <aside className="w-20 md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between hidden sm:flex">
        <div>
          <div className="p-6 md:p-8 flex items-center justify-center md:justify-start gap-3 border-b border-slate-800/50">
            <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-2 rounded-xl shadow-lg shadow-cyan-500/20"><Sparkles className="w-6 h-6 text-white" /></div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent hidden md:block">Gardırop AI</h1>
          </div>
          <nav className="p-4 space-y-2 mt-4">
            <NavItem icon={LayoutGrid} text="Dolabım" secim="dolap" />
            <NavItem icon={ScanLine} text="Yapay Zeka Tarayıcı" secim="ekle" />
            <NavItem icon={Shirt} text="Kombin Önerisi" secim="kombin" />
          </nav>
        </div>
        <div className="p-4 mb-4 relative group cursor-pointer">
          <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 group-hover:border-cyan-500/30 transition-colors">
            <div className="bg-slate-700 p-2 rounded-lg relative overflow-hidden"><User className="w-5 h-5 text-cyan-400" /></div>
            <div className="hidden md:block"><p className="text-sm font-semibold text-white">Erkan Özbey</p><p className="text-xs text-slate-400">Pro Plan</p></div>
            <button onClick={() => setOturumAcik(false)} className="absolute right-4 hidden group-hover:flex items-center justify-center bg-red-500/10 text-red-400 p-2 rounded-lg border border-red-500/20 transition-all hover:bg-red-500/20" title="Çıkış Yap"><LogIn className="w-4 h-4 rotate-180" /></button>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 overflow-y-auto relative custom-scrollbar">
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 px-8 py-5 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white tracking-wide">{aktifSekme === 'dolap' && "Tüm Kıyafetlerim"}{aktifSekme === 'ekle' && "Kıyafet Tarayıcı"}{aktifSekme === 'kombin' && "Sihirli Kombin Önerisi"}</h2>
          {aktifSekme === 'dolap' && (
            <div className="hidden md:flex items-center bg-slate-900 border border-slate-800 rounded-full px-4 py-2 w-64 focus-within:border-cyan-500/50 transition-colors"><Search className="w-4 h-4 text-slate-500 mr-2" /><input type="text" placeholder="Kıyafet ara..." className="bg-transparent border-none outline-none text-sm w-full text-slate-300 placeholder-slate-500" /></div>
          )}
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {aktifSekme === 'dolap' && (
            <div className="animate-[fadeIn_0.4s_ease-out]">
              {dolapYukleniyor ? (
                <div className="flex flex-col items-center justify-center h-64"><Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" /><p className="text-slate-400">Dolap verileri getiriliyor...</p></div>
              ) : dolapEsyalari.length === 0 ? (
                <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 border-dashed"><LayoutGrid className="w-16 h-16 text-slate-600 mx-auto mb-4" /><h3 className="text-xl font-bold text-slate-300 mb-2">Dolabın Bomboş</h3><p className="text-slate-500 mb-6">Yapay zeka ile analiz ederek hemen yeni kıyafetler eklemeye başla.</p><button onClick={() => setAktifSekme('ekle')} className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold transition-colors">Tarayıcıyı Aç</button></div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {dolapEsyalari.map((esya) => (
                    <div key={esya.id} className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 group hover:border-cyan-500/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,211,238,0.1)]">
                      <div className="h-48 md:h-56 bg-black overflow-hidden relative"><img src={`http://127.0.0.1:8000${esya.resim_url}`} alt={esya.ad} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" /><div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold text-cyan-400 border border-slate-700/50">{esya.kategori.replace('_', ' ').toUpperCase()}</div></div>
                      <div className="p-4"><h4 className="font-bold text-slate-100 truncate text-lg" title={esya.ad}>{esya.ad}</h4><div className="flex flex-wrap gap-2 mt-3"><span className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded text-xs text-slate-300 capitalize border border-slate-700"><Tag className="w-3 h-3 text-cyan-500"/>{esya.renk}</span><span className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded text-xs text-slate-300 capitalize border border-slate-700">{esya.mevsim_uyumu.replace('_', ' ')}</span></div></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {aktifSekme === 'ekle' && (
            <div className="animate-[fadeIn_0.4s_ease-out] grid lg:grid-cols-2 gap-8">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 flex flex-col justify-center min-h-[500px]">
                {!onIzleme ? (
                  <div onDragOver={(e) => { e.preventDefault(); setDragAktif(true); }} onDragLeave={() => setDragAktif(false)} onDrop={handleDrop} className={`h-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${dragAktif ? 'border-cyan-400 bg-cyan-900/10 scale-[1.02]' : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/50'}`}><UploadCloud className={`w-20 h-20 mb-6 transition-colors ${dragAktif ? 'text-cyan-400' : 'text-slate-600'}`} /><h3 className="text-xl font-bold mb-2 text-slate-200">Fotoğrafı Sürükle ve Bırak</h3><p className="text-slate-500 mb-8">veya yüklemek için aşağıdaki butonları kullan</p><div className="flex gap-4 w-64"><label className="flex-1 bg-slate-800 hover:bg-slate-700 flex flex-col items-center py-4 rounded-xl cursor-pointer transition-colors border border-slate-700"><input type="file" className="hidden" onChange={(e) => dosyaIsle(e.target.files[0])} accept="image/*" /><UploadCloud className="w-6 h-6 mb-2 text-cyan-400" /><span className="text-sm font-semibold">Galeri</span></label><label className="flex-1 bg-slate-800 hover:bg-slate-700 flex flex-col items-center py-4 rounded-xl cursor-pointer transition-colors border border-slate-700"><input type="file" className="hidden" onChange={(e) => dosyaIsle(e.target.files[0])} accept="image/*" capture="environment" /><Camera className="w-6 h-6 mb-2 text-cyan-400" /><span className="text-sm font-semibold">Kamera</span></label></div></div>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden h-full border border-slate-700 bg-black shadow-2xl"><img src={onIzleme} alt="Taranan Kıyafet" className={`w-full h-full object-cover transition-opacity duration-500 ${analizEdiliyor ? 'opacity-40' : 'opacity-100'}`} />{analizEdiliyor && (<><div className="absolute inset-0 bg-cyan-500/10 z-10"></div><div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_20px_#22d3ee] z-20 animate-[scan_2s_ease-in-out_infinite]"></div><div className="absolute inset-0 flex flex-col items-center justify-center z-30"><ScanLine className="w-16 h-16 text-cyan-400 animate-pulse mb-4" /><span className="bg-slate-950/90 px-6 py-2 rounded-full text-cyan-400 font-bold tracking-widest text-sm border border-cyan-900/50 animate-pulse">YAPAY ZEKA ANALİZ EDİYOR...</span></div></>)}</div>
                )}
              </div>
              <div className="flex flex-col justify-center">
                {sonuc && !analizEdiliyor ? (
                  <div className="bg-gradient-to-b from-slate-900 to-slate-900/50 rounded-3xl p-8 border border-slate-800 shadow-2xl animate-[fadeIn_0.5s_ease-out]"><div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-800"><div className="bg-green-500/20 p-2 rounded-full"><CheckCircle2 className="text-green-400 w-8 h-8" /></div><div><h3 className="text-2xl font-bold text-white">Analiz Başarılı</h3><p className="text-slate-400 text-sm">Kıyafet dolabına eklendi.</p></div></div><div className="grid grid-cols-2 gap-6 mb-8"><div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50"><span className="text-slate-500 block mb-1 text-sm font-medium">Tespit Edilen Ad</span><span className="text-lg font-bold text-white">{sonuc.ad}</span></div><div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50"><span className="text-slate-500 block mb-1 text-sm font-medium">Ana Kategori</span><span className="text-lg font-bold text-cyan-400 capitalize">{sonuc.kategori.replace('_', ' ')}</span></div><div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50"><span className="text-slate-500 block mb-1 text-sm font-medium">Baskın Renk</span><span className="text-lg font-bold text-white capitalize">{sonuc.renk}</span></div><div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50"><span className="text-slate-500 block mb-1 text-sm font-medium">Mevsim Profili</span><span className="text-lg font-bold text-white capitalize">{sonuc.mevsim_uyumu.replace('_', ' ')}</span></div></div><button onClick={() => {setOnIzleme(null); setSonuc(null);}} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all border border-slate-700 flex items-center justify-center gap-2"><UploadCloud className="w-5 h-5" /> Yeni Parça Tara</button></div>
                ) : (
                  <div className="hidden lg:flex flex-col items-center justify-center h-full text-slate-600 opacity-50"><Sparkles className="w-24 h-24 mb-4" /><p className="text-xl font-bold">Yapay Zeka Hazır</p><p className="text-sm">Analiz sonuçları burada görünecek.</p></div>
                )}
              </div>
            </div>
          )}

          {aktifSekme === 'kombin' && (
            <div className="animate-[fadeIn_0.4s_ease-out] max-w-2xl mx-auto mt-8">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 mb-8 text-center">
                <Shirt className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Bugün Ne Giyeceksin?</h3>
                <p className="text-slate-400 mb-6">Dolabındaki eşyalara ve hava durumuna göre sana en uygun renkleri eşleştirelim.</p>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <select value={etkinlikTuru} onChange={(e) => setEtkinlikTuru(e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 text-white rounded-xl p-4 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"><option value="gunluk">👗 Günlük (Okul/Sokak)</option><option value="spor">🏃‍♂️ Spor & Antrenman</option><option value="ozel">👔 Özel Etkinlik</option></select>
                  <button onClick={kombinGetir} disabled={kombinYukleniyor} className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-50">{kombinYukleniyor ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />} {kombinYukleniyor ? 'Hesaplanıyor...' : 'Kombin Üret'}</button>
                </div>
              </div>
              {kombinSonuc && !kombinYukleniyor && (
                <div className="bg-gradient-to-b from-slate-900 to-slate-900/50 rounded-3xl p-8 border border-slate-800 shadow-2xl animate-[fadeIn_0.5s_ease-out]">
                  <div className="flex items-center justify-center gap-2 text-sm text-cyan-400 bg-cyan-900/20 w-fit mx-auto px-4 py-2 rounded-full mb-8 border border-cyan-800/30"><MapPin className="w-4 h-4" /> Bölgesel Hava Durumu: <span className="font-bold text-white">{kombinSonuc.sicaklik}</span></div>
                  {kombinSonuc.kombin ? (
                    <div className="space-y-4">
                      {kombinSonuc.kombin.dis && (<div className="flex items-center gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800"><div className="bg-slate-800 p-4 rounded-xl"><Shirt className="w-8 h-8 text-cyan-400" /></div><div><p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Dış Giyim</p><p className="text-xl font-bold text-white">{kombinSonuc.kombin.dis}</p></div></div>)}
                      <div className="flex items-center gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800"><div className="bg-slate-800 p-4 rounded-xl"><Shirt className="w-8 h-8 text-cyan-400" /></div><div><p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Üst Giyim</p><p className="text-xl font-bold text-white">{kombinSonuc.kombin.ust}</p></div></div>
                      <div className="flex items-center gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800"><div className="bg-slate-800 p-4 rounded-xl"><Shirt className="w-8 h-8 text-cyan-400" /></div><div><p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Alt Giyim</p><p className="text-xl font-bold text-white">{kombinSonuc.kombin.alt}</p></div></div>
                    </div>
                  ) : (
                    <div className="text-center p-6 bg-red-500/10 text-red-400 rounded-2xl border border-red-500/20 text-lg">{kombinSonuc.mesaj}</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan { 0%, 100% { top: 0; } 50% { top: 100%; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.5); border-radius: 10px; border: 2px solid #020617; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34, 211, 238, 0.5); }
      `}} />
    </div>
  );
};

export default AiKabin;