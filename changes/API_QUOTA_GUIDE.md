# 🔧 API Quota Management Guide

## ⚠️ Understanding the Error

Error `429 RESOURCE_EXHAUSTED` artinya kamu sudah mencapai **limit harian** Gemini API.

### Gemini API Free Tier Limits:
- **RPM (Requests Per Minute):** 15 requests
- **RPD (Requests Per Day):** 1,500 requests
- **TPM (Tokens Per Minute):** 1 million tokens

---

## ✅ Yang Sudah Diperbaiki (v3.0.1)

### 1. Model Diubah
- ❌ **Sebelum:** `gemini-2.0-flash-exp` (experimental, quota lebih ketat)
- ✅ **Sekarang:** `gemini-1.5-flash` (stable, quota lebih baik)

### 2. Retry Logic
- Auto retry 2x jika error (kecuali quota error)
- Exponential backoff (tunggu 1s, 2s, dst)

### 3. Better Error Messages
- Error message sekarang lebih jelas
- Kasih tau berapa lama harus tunggu
- Saran solusi langsung

---

## 💡 Tips Menghemat Quota

### 1. **Gunakan Fitur Secara Bijak**
```
High Quota Usage:
- ❌ Content Repurposing (6 platforms = 6 requests)
- ❌ Shorts Ideas Generator (1 request besar)
- ❌ Thumbnail Analyzer (vision API)

Low Quota Usage:
- ✅ SEO Analyzer (no API, pure logic)
- ✅ Script Generator (1 request)
```

### 2. **Batch Your Work**
Jangan generate content untuk setiap video langsung. Plan dulu:
- Generate script untuk 3-5 video sekaligus
- Repurpose content di akhir hari
- Analyze thumbnails sebelum upload batch

### 3. **Cache Results**
Extension ini belum ada caching, tapi kamu bisa:
- Copy hasil ke notepad
- Save di Google Docs
- Screenshot results

### 4. **Prioritize Features**
Ranking by importance:
1. **SEO Analyzer** - No quota, always use!
2. **Script Generator** - 1 request, high value
3. **Shorts Optimizer** - Extract tab (1 request)
4. **Performance Dashboard** - 1 request for insights
5. **Thumbnail Analyzer** - Vision API, use sparingly
6. **Content Repurposing** - 6 requests, use strategically

---

## 🔑 Solusi Jangka Panjang

### Opsi 1: Multiple API Keys (FREE)
Buat beberapa Google account, dapat API key masing-masing:
- Account 1: Morning work (0-1500 requests)
- Account 2: Afternoon work (0-1500 requests)
- Account 3: Emergency backup

**Cara ganti API key:**
1. Klik extension icon
2. Paste API key baru
3. Save

### Opsi 2: Upgrade to Paid Tier
**Gemini API Pay-as-you-go:**
- $0.075 per 1M input tokens
- $0.30 per 1M output tokens
- No daily limit
- Much higher RPM (1000+)

**Estimasi cost:**
- Script Generator: ~$0.01 per script
- Content Repurposing: ~$0.05 per video
- Thumbnail Analysis: ~$0.02 per thumbnail

**Total:** ~$2-5 per month untuk heavy usage

**Upgrade:** https://ai.google.dev/pricing

### Opsi 3: Request Quota Increase (FREE)
Google kadang kasih quota increase untuk:
- Educational purposes
- Non-profit projects
- Developer testing

**Request:** https://support.google.com/

---

## 📊 Monitor Your Usage

### Check Current Usage:
1. Go to: https://aistudio.google.com/app/apikey
2. Click your API key
3. View "Usage" tab
4. See requests per day/minute

### Set Alerts:
- Monitor di pagi hari (reset jam 00:00 UTC)
- Track berapa request per fitur
- Plan usage accordingly

---

## 🚀 Best Practices

### Daily Workflow:
```
Morning (Fresh Quota):
1. Generate scripts (5-10 videos)
2. Analyze thumbnails (3-5 thumbnails)
3. Get performance insights

Afternoon:
1. SEO optimization (no quota!)
2. Shorts extraction
3. Light content repurposing

Evening:
1. Save remaining quota
2. Or batch repurpose content
```

### Emergency Mode (Low Quota):
```
Priority Only:
1. SEO Analyzer (free!)
2. Manual script writing
3. Skip content repurposing
4. Use tomorrow's quota
```

---

## 🔧 Technical Details

### Current Implementation:
```javascript
// api-client.js
this.model = 'gemini-1.5-flash'; // Optimized model
this.maxRetries = 2; // Auto retry

// Quota error handling
if (error.code === 429) {
  // Show user-friendly message
  // Suggest wait time
  // Offer solutions
}
```

### Future Improvements:
- [ ] Local caching system
- [ ] Quota usage tracker
- [ ] Smart request batching
- [ ] Fallback to lighter models
- [ ] Offline mode for some features

---

## ❓ FAQ

**Q: Kenapa quota habis cepat?**
A: Content Repurposing (6 platforms) = 6 requests sekaligus. Gunakan selective.

**Q: Kapan quota reset?**
A: Setiap hari jam 00:00 UTC (07:00 WIB)

**Q: Bisa pakai API key berbayar?**
A: Ya! Tinggal ganti API key di popup. No code changes needed.

**Q: Fitur mana yang paling hemat?**
A: SEO Analyzer - pure JavaScript, no API calls!

**Q: Bisa request quota lebih?**
A: Bisa, tapi biasanya untuk project besar. Lebih baik upgrade ke paid.

---

## 📞 Need Help?

**Error masih muncul?**
1. Check API key valid
2. Wait 1 minute, try again
3. Check usage: https://aistudio.google.com/
4. Consider multiple keys or paid tier

**Want to optimize usage?**
- Use SEO Analyzer (free) as much as possible
- Batch your AI requests
- Plan your daily quota allocation

---

**Updated:** v3.0.1
**Model:** gemini-1.5-flash
**Quota:** Free tier (15 RPM, 1500 RPD)
