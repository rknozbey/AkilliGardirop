import React from 'react';
import AiKabin from './components/AiKabin'; 

// Not: Eğer AiKabin.jsx doğrudan src klasöründeyse import yolunu './AiKabin' olarak değiştirmelisin.

function App() {
  return (
    <div className="font-sans bg-slate-900 min-h-screen">
      {/* İleride buraya Navbar (Menü) vb. ekleyebiliriz */}
      
      {/* Sihirli Tarayıcı Kabinimizi Ekrana Basıyoruz */}
      <AiKabin />
      
    </div>
  );
}

export default App;