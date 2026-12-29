# Jasur Arabic — Yakuniy yangilash, maxsus domen va ilova qo‘llanmasi

---

## 1. Kelajakda yangilik qo‘shganda ilovani barcha foydalanuvchilarga yangilash (3 qadam)

Endi ilova ichida ishonchli **`Yangilash`** tizimi (yuqori paneldagi `↻` tugmasi + avtomatik `version.json` tekshiruvi) ishlaydi.

Har safar yangi dars, hikmat, test yoki dizayn o‘zgarishi joylaganingizda:
1. **`version.json`** ichidagi `"version"` va `"cache"` qiymatlarini oshiring (masalan: `"4.0.1"`, `"jasur-arabic-v5"`).
2. **`js/config.js`** ichidagi `version` ni ham shu raqamga o‘zgartiring (`'4.0.1'`).
3. **`sw.js`** ichidagi `CACHE_VERSION` ni oshiring (`'jasur-arabic-v5'`).

Shundan so‘ng ilovani telefoniga saqlab olgan **barcha foydalanuvchilar** ilovani ochganida yuqorida **«Yangi versiya tayyor — Yangilash»** tugmasi (va tepa paneldagi oltin nuqta) chiqadi. Tugmani bosganda kesh yangilanadi, **foydalanuvchi natijalari (`localStorage`) esa 100% saqlanib qoladi!**

---

## 2. Maxsus domen ulash (`https://jasurarabic.uz`)

Hozircha ilovaning barcha havolalari **ishlaydigan va doimiy** rasmiy manzilga sozlangan:
`https://jasurbek222002-cmyk.github.io/jasur-arabic`

O‘z brend domeningiz (`jasurarabic.uz`) ni ulash uchun:
1. Domenni `.uz` registratoridan (masalan: `ahost.uz`, `eskiz.uz`, `cctld.uz` hamkorlari) ro‘yxatdan o‘tkazing.
2. Domen DNS boshqaruv panelida quyidagi yozuvlarni qo‘shing (**GitHub Pages** uchun):
   - **A** yozuvlar (`@` uchun):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **CNAME** yozuv (`www` uchun): `jasurbek222002-cmyk.github.io`
3. Repozitoriyadagi **`CNAME.example`** faylini **`CNAME`** deb qayta nomlang (ichida faqat `jasurarabic.uz` yozilgan).
4. GitHub → **Settings → Pages → Custom domain** da `jasurarabic.uz` ni kiriting va **Enforce HTTPS** ni yoqing.
5. HTTPS ishlagach, **`js/config.js`** da:
   ```js
   appUrl: 'https://jasurarabic.uz',
   ```
   deb o‘zgartiring va **`index.html`** dagi `canonical` / `og:url` / `og:image` havolalarini ham `https://jasurarabic.uz/...` ga almashtiring.

> Shundan so‘ng **Hikmatlar** ulashish tugmasi avtomatik ravishda faqat quyidagi ikki qatorni yuboradi:
> ```
> Telegram: https://t.me/jasur_arabic
>
> Ilova: https://jasurarabic.uz
> ```

*(Muhim: domenni DNS ga ulamasdan turib `CNAME` faylini yoqib qo‘ymang — aks holda eski `github.io` havola vaqtincha ochilmay qoladi.)*

---

## 3. Android telefonlarda havola orqali ilovaning o‘zi ochilishi (App Links)

1. **`https://www.pwabuilder.com`** saytida domeningiz (`https://jasurarabic.uz`) orqali Android `.apk` / `.aab` paket yarating.
2. Keystore **SHA-256 fingerprint** qiymatini oling.
3. Repozitoriyadagi **`.well-known/assetlinks.json`** fayliga `package_name` va haqiqiy `sha256_cert_fingerprints` ni kiriting.
4. Shundan keyin Android telefonda ilova o‘rnatilgan bo‘lsa — havola bosilganda to‘g‘ridan-to‘g‘ri **ilova ochiladi**; o‘rnatilmagan bo‘lsa — **rasmiy veb-sahifa ochiladi**.

---

## 4. Tekshirish va foydalanuvchilarga tarqatish

- **Android**: Chrome da ochib → **«O‘rnatish»** (yoki `⋮` → «Ilovani o‘rnatish»).
- **iPhone (iOS)**: Safari da ochib → **Ulashish (↑)** → **«Bosh ekranga qo‘shish»**.
- **Kompyuter**: Chrome / Edge manzil satridagi **«O‘rnatish»** belgisi.
