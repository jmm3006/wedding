# Luxury Wedding Invitation — To'liq loyiha

Cinematic to'y taklifnomasi sayti: **backend, jamoat sayti va admin panel endi bitta serverda, bitta buyruq bilan ishga tushadi.** Hech narsa hardcode qilinmagan — barcha matn, rasm, musiqa va sozlamalar bazadan API orqali keladi.

## Tuzilma

```
wedding-invite/
├── backend/          # FastAPI + SQLite API (frontend va adminni ham shu serveradi)
│   ├── app/
│   │   ├── core/          # config, security, JWT dependency
│   │   ├── models/        # SQLAlchemy modellar
│   │   ├── schemas/       # Pydantic sxemalar
│   │   ├── repositories/  # Repository Pattern (DB access)
│   │   ├── services/      # Biznes-logika (auth, content, upload)
│   │   ├── routers/       # API endpointlar
│   │   └── main.py
│   ├── .env.example   # Qaysi maxfiy sozlamalar kerakligini ko'rsatadi
│   └── requirements.txt
├── frontend/         # Jamoat sayti (statik HTML/CSS/JS)
└── admin/            # Admin panel (statik HTML/CSS/JS)
```

## 1. Bitta buyruq bilan ishga tushirish

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env            # keyin .env faylini oching va login/parol/kalitni o'zgartiring!

python3 seed.py                 # ixtiyoriy: namunaviy ma'lumotlar bilan to'ldirish

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Endi hammasi **shu bitta manzilda**:

- 🌐 Sayt: **http://localhost:8000**
- 🔐 Admin panel: **http://localhost:8000/admin**
- 📄 API hujjatlari: **http://localhost:8000/docs**

3 ta alohida terminal ochish endi shart emas!

> Eslatma: agar `frontend/js/config.js` yoki `admin/js/config.js`da eski portni (masalan 8080) yozib qo'ygan bo'lsangiz, uni ochib `window.API_BASE = "";` qatoriga qaytaring — endi bo'sh qoldirilgani ma'qul, chunki hammasi bir manzilda ishlaydi.

## 2. Xavfsizlik — production'ga chiqarishdan oldin ALBATTA qiling

| Nima | Nega |
|---|---|
| `.env` faylida `WEDDING_ADMIN_PASSWORD`ni kuchli parolga almashtiring | Standart parol (`ChangeMe123!`) hammaga ma'lum, uni qoldirib bo'lmaydi |
| `WEDDING_SECRET_KEY`ni tasodifiy uzun qatorga almashtiring | Bu JWT tokenlarni imzolaydi; zaif bo'lsa, hujumchi o'zini admin qilib ko'rsata oladi. Generatsiya: `openssl rand -hex 32` |
| Saytni faqat **HTTPS** orqali oching (Let's Encrypt bepul) | Aks holda login-parolingiz tarmoqda ochiq ko'rinadi |
| `.env` faylini **hech qachon GitHub'ga yuklamang** | `.gitignore`da allaqachon istisno qilingan — shunga qaramay tekshirib turing |
| `main.py`dagi CORS sozlamasini (`CORS_ORIGINS`) production domeningizga toraytiring | Hozir `"*"` — istalgan sayt API'ingizga so'rov yubora oladi. Production'da faqat o'z domeningizni yozing |
| Serverga muntazam backup oling (`backend/wedding.db` va `backend/uploads/`) | RSVP va rasm-musiqalaringiz shu yerda saqlanadi |
| Fayl yuklash chegarasi (25MB) va turi allaqachon tekshiriladi | Kodda mavjud, o'zgartirmang |

## 3. GitHub'ga joylashtirish

```bash
cd wedding-invite
git init
git add .
git commit -m "Boshlang'ich versiya"
git branch -M main
git remote add origin https://github.com/FOYDALANUVCHI_NOMI/REPO_NOMI.git
git push -u origin main
```

`.gitignore` fayli allaqachon quyidagilarni GitHub'ga yuklanishdan **himoya qiladi**:
- `.env` (parollar, maxfiy kalit)
- `venv/` (kutubxonalar — har kim o'zi o'rnatadi)
- `wedding.db` (sizning shaxsiy ma'lumotlaringiz)
- `uploads/` ichidagi rasm/musiqa/video fayllar (faqat papka tuzilishi saqlanadi)

**Push qilishdan oldin tekshiring:** `git status` buyrug'ini ishga tushirib, ro'yxatda `.env` yoki `wedding.db` ko'rinmayotganiga ishonch hosil qiling.

## 4. Serverga (VPS) joylashtirish — qisqacha yo'l xaritasi

1. VPS sotib oling (Timeweb, Beget, DigitalOcean va h.k.)
2. Serverga GitHub orqali kodni oling: `git clone https://github.com/.../wedding-invite.git`
3. `.env` faylini serverda qo'lda yarating (GitHub'da yo'q, xavfsizlik uchun)
4. `pip install -r requirements.txt`
5. Uzluksiz ishlashi uchun **systemd service** yoki **supervisor** orqali uvicorn'ni background'da ishga tushiring (yoki `gunicorn -k uvicorn.workers.UvicornWorker app.main:app`)
6. **Nginx**ni reverse-proxy sifatida sozlang (80/443 → 127.0.0.1:8000) va **Certbot** orqali bepul HTTPS oling
7. Domeningizni serverga yo'naltiring (A-record)

Agar xohlasangiz, keyingi safar shu qadamlarning har birini (systemd fayli, Nginx konfiguratsiyasi) tayyor holda, to'g'ridan-to'g'ri nusxalab qo'yadigan qilib yozib beraman.

## 5. Bir nechta mijoz uchun

Har bir mijoz — alohida nusxa: alohida `.env` (o'z admin paroli), alohida baza, ideal holda alohida subdomain (`malika-sardor.domeningiz.uz`). Bitta VPS'da bir nechta nusxani turli portlarda ishga tushirib, Nginx orqali subdomainlarga taqsimlashingiz mumkin.

## Admin panelda tahrirlash mumkin bo'lgan narsalar

Hero, hikoya, ota-onalar, to'y sanasi/manzili, xarita (koordinata), marosim dasturi, galereya, musiqa, video, RSVP ro'yxati, mehmonlar daftari, rang/shrift sozlamalari — hammasi kodga tegmasdan, real vaqtda o'zgaradi.
