# GitHub'ga va Serverga xavfsiz joylashtirish — to'liq qo'llanma

## QISM 1: GitHub'ga xavfsiz push qilish

### 1-qadam: Push qilishdan oldin tekshiring

```bash
cd wedding-invite
git status
```

Ro'yxatda quyidagilar **HECH QACHON** ko'rinmasligi kerak:
- `.env`
- `wedding.db`
- `venv/` yoki `.venv/`
- `uploads/gallery/*.jpg` kabi haqiqiy fayllar (faqat `.gitkeep` bo'lishi kerak)

Agar ular ko'rinsa — `.gitignore` fayli ishlamayapti, to'xtang va menga ayting.

### 2-qadam: GitHub'da bo'sh repository yarating

github.com → **New repository** → nom bering (masalan `wedding-invite`) → **Private** ni tanlang (tavsiya etiladi, chunki kod ichida mijozlar uchun biznes-logika bor) → **Create repository** (README/gitignore qo'shmang, sizda allaqachon bor).

### 3-qadam: Push qiling

```bash
git init
git add .
git commit -m "Boshlang'ich versiya"
git branch -M main
git remote add origin https://github.com/FOYDALANUVCHI_NOMI/wedding-invite.git
git push -u origin main
```

### 4-qadam: GitHub'da yana bir bor tekshiring

Repositoryingizni ochib, `.env` fayli **yo'qligiga** ishonch hosil qiling. Agar bexosdan yuklab yuborgan bo'lsangiz:

```bash
git rm --cached backend/.env
git commit -m "env faylini olib tashlash"
git push
```

...va **darhol** `WEDDING_SECRET_KEY` va admin parolini almashtiring (chunki u tarixda saqlanib qolgan bo'lishi mumkin).

---

## QISM 2: VPS serverga joylashtirish

### 1-qadam: VPS sotib oling

Tavsiya: Timeweb, Beget (O'zbekiston/Rossiya uchun qulay) yoki DigitalOcean/Hetzner. Eng arzon tarif (1-2 GB RAM) yetarli. **Ubuntu 22.04** yoki **24.04**ni tanlang.

### 2-qadam: Serverga ulaning

```bash
ssh root@SIZNING_SERVER_IP
```

### 3-qadam: Kerakli dasturlarni o'rnating

```bash
apt update && apt upgrade -y
apt install -y python3-venv python3-pip nginx git ufw
```

### 4-qadam: Firewall sozlang (xavfsizlik uchun MUHIM)

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

Bu faqat SSH (22-port) va veb-trafik (80/443-port) ochiq qoladi, boshqa hamma narsa yopiladi — port 8000 tashqi dunyoga umuman ochilmaydi (faqat Nginx orqali ichkarida ulanadi).

### 5-qadam: Kodni serverga oling

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/FOYDALANUVCHI_NOMI/wedding-invite.git
cd wedding-invite/backend
```

### 6-qadam: `.env` faylini serverda QO'LDA yarating

(GitHub'da yo'q — xavfsizlik uchun ataylab shunday)

```bash
cp .env.example .env
nano .env
```

Quyidagilarni albatta o'zgartiring:
```
WEDDING_SECRET_KEY=<openssl rand -hex 32 buyrug'i natijasi>
WEDDING_ADMIN_USER=<o'zingiz tanlagan login>
WEDDING_ADMIN_PASSWORD=<kuchli, uzun parol>
```

Tasodifiy kalit generatsiya qilish uchun:
```bash
openssl rand -hex 32
```

`Ctrl+O`, `Enter`, `Ctrl+X` — saqlab chiqish (nano muharririda).

### 7-qadam: Python muhitini sozlang

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 seed.py
deactivate
```

### 8-qadam: Fayl egaligini to'g'irlang

```bash
chown -R www-data:www-data /var/www/wedding-invite
```

### 9-qadam: systemd orqali doimiy ishga tushiring

`deploy/wedding-invite.service` faylini serverga nusxalang:

```bash
cp /var/www/wedding-invite/deploy/wedding-invite.service /etc/systemd/system/
nano /etc/systemd/system/wedding-invite.service
```

Fayldagi yo'llarni (`/var/www/wedding-invite/...`) haqiqiy joylashuvingizga moslang (agar boshqacha bo'lsa), so'ng:

```bash
systemctl daemon-reload
systemctl enable wedding-invite
systemctl start wedding-invite
systemctl status wedding-invite
```

`active (running)` yashil yozuv chiqsa — ishlayapti. Loglarni ko'rish uchun:
```bash
journalctl -u wedding-invite -f
```

### 10-qadam: Nginx sozlang

```bash
cp /var/www/wedding-invite/deploy/nginx-wedding-invite.conf /etc/nginx/sites-available/wedding-invite
nano /etc/nginx/sites-available/wedding-invite
```

`SIZNINGDOMENINGIZ.uz` yozilgan 2 joyni haqiqiy domeningizga almashtiring, so'ng:

```bash
ln -s /etc/nginx/sites-available/wedding-invite /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 11-qadam: Domenni serverga ulang

Domen boshqaruv panelingizda (masalan Cloudflare, Regtime, Zoyd):
- **A-record**: `@` → SERVER_IP
- **A-record**: `www` → SERVER_IP

DNS tarqalishi 5 daqiqadan bir necha soatgacha vaqt olishi mumkin.

### 12-qadam: Bepul HTTPS oling (Certbot)

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d SIZNINGDOMENINGIZ.uz -d www.SIZNINGDOMENINGIZ.uz
```

Savol berilganda email kiriting, shartlarga rozilik bildiring. Certbot Nginx konfiguratsiyasini avtomatik HTTPS'ga moslaydi va sertifikatni 90 kunda bir avtomatik yangilaydi.

### 13-qadam: Tekshiring

Brauzerda `https://sizningdomeningiz.uz` va `https://sizningdomeningiz.uz/admin` ni oching — qulflangan (🔒) HTTPS bilan ochilishi kerak.

---

## Yangilash (keyingi safar kod o'zgartirganda)

```bash
cd /var/www/wedding-invite
git pull
cd backend
source venv/bin/activate
pip install -r requirements.txt   # agar yangi kutubxona qo'shilgan bo'lsa
deactivate
systemctl restart wedding-invite
```

## Xavfsizlik yakuniy tekshiruv ro'yxati

- [ ] `.env`dagi parol va maxfiy kalit standart qiymatlardan farq qiladi
- [ ] `.env` GitHub'da YO'Q
- [ ] HTTPS ishlayapti (qulf belgisi bor)
- [ ] `ufw status` — faqat SSH va Nginx ochiq
- [ ] Port 8000 tashqi internetdan **to'g'ridan-to'g'ri** ochilmaydi (faqat 127.0.0.1 orqali, Nginx ichida)
- [ ] Muntazam backup: `backend/wedding.db` va `backend/uploads/` papkasini vaqti-vaqti bilan ko'chirib qo'ying
