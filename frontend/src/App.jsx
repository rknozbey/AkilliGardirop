import { useState } from 'react'

function App() {
  const [kombin, setKombin] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)

  const kombinOner = async () => {
    setYukleniyor(true)
    setHata(null)

    // Tarayıcının konum özelliğini kontrol et
    if (!navigator.geolocation) {
      setHata("Tarayıcınız konum özelliğini desteklemiyor.")
      setYukleniyor(false)
      return
    }

    // Kullanıcıdan konum izni iste ve koordinatları al
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords

        // Backend'e istek atıyoruz (Kendi portuna dikkat et)
        const response = await fetch("http://127.0.0.1:8000/kombin-oner/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            enlem: latitude,
            boylam: longitude,
            etkinlik_turu: "gunluk"
          })
        })

        const data = await response.json()
        setKombin(data)
      } catch (err) {
        setHata("Sunucuya bağlanılamadı. Arka plan API'si (FastAPI) açık mı?")
      } finally {
        setYukleniyor(false)
      }
    }, () => {
      setHata("Konum izni reddedildi. Lütfen tarayıcıdan izin verin.")
      setYukleniyor(false)
    })
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4 text-[20px]">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-indigo-600 mb-2">Akıllı Gardırop</h1>
        <p className="text-center text-gray-500 mb-8">Hava durumuna göre günlük kombinini bul</p>
        
        <button 
          onClick={kombinOner}
          disabled={yukleniyor}
          className="w-full h-[50px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition duration-300 disabled:opacity-50"
        >
          {yukleniyor ? "Kombin Hazırlanıyor..." : "👗 Bugün Ne Giysem? 👕"}
        </button>

        {/* Hata Mesajı Alanı */}
        {hata && (
          <div className="mt-6 p-4 bg-red-100 text-red-700 rounded-xl text-center font-medium">
            {hata}
          </div>
        )}

        {/* Sonuç Gösterme Alanı */}
        {kombin && !hata && (
          <div className="mt-8 border-t border-gray-200 pt-6">
            {kombin.kombin ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-blue-50 p-3 rounded-lg text-blue-800 font-semibold">
                  <span>Hava Durumu:</span>
                  <span>☀️ {kombin.sicaklik}</span>
                </div>
                
                <h2 className="text-xl font-bold text-gray-800 text-center mt-4">Günün Kombini</h2>
                
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
                  
                  {/* Eğer dış giyim (ceket) varsa göster */}
                  {kombin.kombin.dis && (
                    <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                      <span className="text-2xl">🧥</span>
                      <span className="font-semibold text-gray-700 text-lg">{kombin.kombin.dis} (Dış Giyim)</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                    <span className="text-2xl">👕</span>
                    <span className="font-semibold text-gray-700 text-lg">{kombin.kombin.ust} (İç Giyim)</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">👖</span>
                    <span className="font-semibold text-gray-700 text-lg">{kombin.kombin.alt} (Alt Giyim)</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-700 font-medium p-4 bg-orange-50 text-orange-800 rounded-xl">
                {kombin.mesaj}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
