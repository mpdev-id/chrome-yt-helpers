# CARA LOAD EXTENSION YANG BENAR

## ⚠️ EXTENSION HILANG? INI SOLUSINYA!

### LANGKAH MANUAL (PASTI WORK):

1. **Buka Chrome**

2. **Ketik di address bar:**
   ```
   chrome://extensions/
   ```

3. **Enable "Developer mode"** (toggle di kanan atas)

4. **Klik "Load unpacked"**

5. **Pilih folder:**
   ```
   c:\laragon\www\BASE AI\extension-youtube\1.0
   ```

6. **Extension akan muncul!**

7. **TUTUP SEMUA TAB YouTube**

8. **Buka tab baru:**
   ```
   https://studio.youtube.com/channel/
   ```

9. **Tekan F12 → Console**

10. **Harus ada pesan:**
    ```
    🚀 CreatorAI Studio - Loading new features...
    ```

---

## ✅ JIKA SUDAH MUNCUL:

- Dashboard akan di **TOP** halaman
- Scroll ke atas untuk lihat
- Semua fitur akan work!

---

## ❌ JIKA MASIH TIDAK MUNCUL:

**Paste ini di Console (F12):**

```javascript
window.GeminiAPIClient
```

**Jika hasilnya `undefined`:**
- Extension belum load
- Refresh page (Ctrl+R)
- Tunggu 3 detik
- Cek lagi

**Jika hasilnya `ƒ GeminiAPIClient() {...}`:**
- Extension sudah load
- Tapi dashboard tidak inject
- Kirim screenshot console ke saya

---

## 🎯 QUICK TEST:

**Paste seluruh isi file `quick-debug-test.js` ke console**

Atau copy dari:
```
c:\laragon\www\BASE AI\extension-youtube\1.0\quick-debug-test.js
```

---

**JANGAN PAKAI FORCE-RELOAD.bat LAGI!**

**Ikuti langkah manual di atas!**
