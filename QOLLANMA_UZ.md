# Jasur Arabic — Bepul sayt va ilova qilish bo‘yicha qadam-baqadam qo‘llanma

---

## 1-USUL (Eng oson — 2 daqiqa, kod bilish shart emas!): Netlify Drop

1. **`jasur-arabic.zip`** arxivini ochib (unzip qilib), ichidagi **`jasur-arabic`** papkasini tayyorlab qo‘ying.
2. Brauzerda **[https://app.netlify.com/drop](https://app.netlify.com/drop)** saytini oching.
3. Bepul akkaunt oching (Google akkaunt bilan 1 bosishda kirish mumkin).
4. **`jasur-arabic`** papkasini sahifadagi katta to‘rtburchak ichiga **sichqoncha bilan sudrab tashlang** (drag & drop).
5. 10–20 soniyada saytingiz internetga chiqadi va sizga bepul **`https://....netlify.app`** havolasi beriladi!
6. Havolani chiroyli nomga o‘zgartirish uchun: **Site configuration → Change site name** → masalan **`jasur-arabic`** deb yozing. Shunda havolangiz **`https://jasur-arabic.netlify.app`** bo‘ladi.

---

## 2-USUL (Doimiy GitHub havola): GitHub Pages

1. **[https://github.com](https://github.com)** da bepul akkaunt oching.
2. **New repository** → nomini **`jasur-arabic`** qo‘ying → **Public** → **Create repository**.
3. **Upload files** tugmasini bosib, `jasur-arabic` papkasining **ichidagi barcha fayl va papkalarni** yuklang → **Commit changes**.
4. **Settings → Pages → Build and deployment → Source** qismida **`GitHub Actions`** ni tanlang.
5. 1–2 daqiqada saytingiz tayyor bo‘ladi:
   **`https://<github-nomingiz>.github.io/jasur-arabic/`**

---

## Android telefoniga ilova qilib o‘rnatish
1. Sayt havolasini **Google Chrome** da oching.
2. Pastda **«Jasur Arabic ilovasi — O‘rnatish»** tugmasi chiqadi → bosing!
3. *(Agar chiqmasa: o‘ng tepada **3 nuqta `⋮`** → **«Bosh ekranga qo‘shish / Ilovani o‘rnatish»** → **«O‘rnatish»**.)*
4. Telefoningiz ekranida chiroyli **ج** ikonkali **Jasur Arabic** ilovasi paydo bo‘ladi!

## Kompyuterga (Windows) dastur qilib o‘rnatish
1. Sayt havolasini **Chrome** yoki **Microsoft Edge** da oching.
2. Manzil satrining o‘ng tomonidagi **«O‘rnatish» (kompyuter/plyus)** belgisini bosing.
3. **Jasur Arabic** kompyuteringizda alohida oyna va ikonka bilan ochiladigan dastur bo‘lib o‘rnatiladi!

## Alohida Android `.apk` fayl kerak bo‘lsa (bepul!)
1. Saytingiz havolasi (Netlify yoki GitHub Pages) tayyor bo‘lgach, **[https://www.pwabuilder.com](https://www.pwabuilder.com)** saytini oching.
2. Havolangizni kiritib **Start** tugmasini bosing.
3. **Package for stores → Android → Generate Package** tugmasini bosing — tayyor `.apk` faylni yuklab olasiz!

## Onlayn natijalar (ixtiyoriy)
Hozir barcha o‘quvchi natijalari o‘z qurilmasida saqlanadi. Agar kelajakda umumiy onlayn baza (Supabase) ulamoqchi bo‘lsangiz, `js/config.js` fayliga `url` va `key` qiymatlarini kiritish kifoya.
