# CARA Yönetim Paneli Canlıya Alma Kılavuzu

Bora Auto Detailing için hazırlanan **CARA Yönetim Paneli**'ni internette yayınlamak ve tüm cihazlardan anlık randevu takibi yapabilmek için aşağıdaki adımları sırasıyla uygulayabilirsiniz.

---

## ADIM 1: GitHub Deposu Oluşturma
1.  **[GitHub.com](https://github.com)** adresine gidin.
2.  Sağ üst köşedeki **"+"** simgesine tıklayıp **New repository** seçeneğini seçin.
3.  **Repository name** kısmına `CARA` yazın ve en alttaki **Create repository** butonuna tıklayın.
4.  Oluşan boş deponun adresini kopyalayın (Örn: `https://github.com/aviationbeko/CARA.git`).

---

## ADIM 2: Kodları GitHub'a Yükleme
Projenin ana dizininde (`C:\Users\user\Desktop\CARA`) terminali açın ve sırasıyla şu komutları yazın:
```bash
git init
git add .
git commit -m "Bora Auto Yonetim Paneli Ilk Surum"
git branch -M main
git remote add origin https://github.com/aviationbeko/CARA.git
git push -u origin main
```

---

## ADIM 3: Render veya Vercel ile Yayına Alma
1.  **[Render.com](https://render.com)** adresine gidin ve GitHub hesabınızla giriş yapın.
2.  **New + > Static Site** seçeneğini seçip GitHub'daki **CARA** deponuzu bağlayın.
3.  Ayarları yapılandırın:
    *   **Build Command:** `npm run build`
    *   **Publish Directory:** `dist`
4.  **Advanced** butonuna tıklayın ve Supabase anahtarlarınızı buraya da ekleyin:
    *   `VITE_SUPABASE_URL` = `https://iitaqjoneqnzsgkyyrwi.supabase.co`
    *   `VITE_SUPABASE_ANON_KEY` = `sb_publishable_c7dGAhuLChmtYwRluZRn-w_BDZ_7_eW`
5.  **Create Static Site** butonuna basın. 1-2 dakika içinde siteniz canlıya alınacak ve size özel bir URL verilecektir (Örn: `https://cara.onrender.com`).

Artık bu URL üzerinden sisteme şifresiz olarak doğrudan randevu numarası sorgulayarak veya "Tüm İşlemler & Geçmiş Randevular" butonuna tıklayarak erişebilir, tüm cihazlardan randevuları canlı olarak takip edebilirsiniz!
