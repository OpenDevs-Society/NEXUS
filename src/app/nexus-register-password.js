// Basit dürüst güç göstergesi (uzunluk + çeşitlilik; zxcvbn gibi ağır bağımlılık yok)
  function pwStrength(v) {
    var el = document.getElementById('pw-strength');
    if (!el) return;
    var score = 0;
    if (v.length >= 8) score++;
    if (/[a-zçğıöşü]/.test(v) && /[A-ZÇĞİÖŞÜ]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(v)) score++;
    var map = [
      ['Çok zayıf — en az 8 karakter kullan.', 'text-slate-500'],
      ['Zayıf — harf + rakam ekle.', 'text-red-600'],
      ['Orta — büyük harf veya simge ekle.', 'text-amber-600'],
      ['İyi.', 'text-emerald-600'],
      ['Güçlü şifre.', 'text-emerald-600']
    ];
    el.textContent = map[score][0];
    // Kural sağlandığında (İyi / Güçlü) metnin önünde yeşil tik görünür; 12 px ve okunur tonlar.
    el.className = 'mt-1.5 ml-1 text-[12px] font-semibold ' + map[score][1] + (score >= 3 ? ' nx-pw-ok' : '');
  }

document.getElementById('register-password').addEventListener('input', function (event) { pwStrength(event.target.value); });
