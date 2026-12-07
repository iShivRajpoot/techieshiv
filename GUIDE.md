# Site guide: naya content kaise add karein

Sab kuch GitHub par hi edit ho jata hai. Koi coding ki zaroorat nahi, bas file kholo, entry add karo, aur **Commit changes** dabao. 1-2 minute mein site update ho jati hai.

## Files kya karti hain

| File | Kaam |
|------|------|
| `index.html` | Home page (portfolio) |
| `article.html` | Article padhne ka page (isko edit karne ki zaroorat nahi) |
| `style.css`, `site.js`, `home.js` | Design aur logic |
| `reviews.json` | Gadget reviews ki list |
| `articles.json` + `articles/` folder | Articles ki list + unka text |
| `videos.json` | Reels / YouTube videos ki list |
| `products.json` | Picks: sponsored, affiliate aur review wale products |
| `tools.json` | AI Tools page ke cards (Scholarship Finder, etc.) |
| `scholarships.json` | Scholarship Finder ki scheme list |
| `stats.json` | Live stats. **Ise haath mat lagana**, GitHub job khud update karti hai |

## JSON edit karte waqt dhyan rakho
- Har entry `{ ... }` ke andar hoti hai, aur entries ke beech mein **comma `,`** lagta hai (aakhri entry ke baad nahi).
- Text hamesha `"double quotes"` mein likho.
- Koi cheez khali chhodni ho to `""` likho (price ke liye `null`).
- Galti ho jaye to GitHub commit se pehle hi lal error dikha deta hai, ya site par section khali dikhega. Pichla version wapas laa sakte ho.

## 1. Naya review add karna (`reviews.json`)
Last entry ke baad comma lagao aur ye paste karo:

```json
{
  "name": "Phone ka naam",
  "category": "Phones",
  "rating": 8.5,
  "price": 19999,
  "image": "reviews/phone-name.jpg",
  "summary": "Ek-do line mein tumhara verdict.",
  "pros": ["Pehli achhi baat", "Doosri achhi baat"],
  "cons": ["Pehli kami", "Doosri kami"],
  "video": "https://www.instagram.com/reel/XXXXXXXX/",
  "article": "phone-name-review",
  "buy": "https://amzn.to/XXXXXXX"
}
```

- `category` se filter buttons apne aap ban jate hain (Phones, Earbuds, Wearables...).
- `rating`, `price`, `image`, `video`, `article`, `buy` optional hain. Jo nahi hai wo `""` ya `null` chhod do, wo button/hissa dikhega hi nahi.
- `article` mein us review ke article ka slug likho (neeche dekho). Tab "Full review" button aa jata hai.
- Sample card (`"sample": true`) delete kar do jab asli review aa jaye.
- Photos `reviews` naam ka folder bana kar usme upload karo (Add file → Upload files).

## 2. Naya article add karna
1. `articles` folder mein nayi file banao, jaise `phone-name-review.html`. Usme sirf text likho:
   ```html
   <p>Pehla paragraph.</p>
   <h2>Camera</h2>
   <p>Camera ke baare mein...</p>
   <ul><li>Point 1</li><li>Point 2</li></ul>
   ```
2. `articles.json` mein ek entry add karo (slug = file ka naam, `.html` ke bina):
   ```json
   {
     "slug": "phone-name-review",
     "title": "Article ka title",
     "date": "2026-10-25",
     "tag": "Review",
     "readTime": 4,
     "summary": "Card par dikhne wali ek line."
   }
   ```
- Slug mein sirf chhote letters, numbers aur `-` use karo (spaces nahi).
- Photo article mein daalni ho: `<img src="../reviews/photo.jpg" alt="description">`

## 3. Naya video add karna (`videos.json`)
```json
{
  "title": "Video ka title",
  "platform": "youtube",
  "url": "https://www.youtube.com/watch?v=XXXXXXXX",
  "tag": "ai",
  "thumb": ""
}
```
- `platform`: `instagram` ya `youtube`
- `tag`: `tips` (Tips & Tricks), `ai` (AI), `review` (Reviews)

## 4. Techie Store mein product add karna (`products.json`)
Pehle product ki photo upload karo: GitHub par `products/` folder kholo > Add file > Upload files.
- **Photo ka size:** 1000 x 1000 pixel (square, 1:1), JPG ya WebP, 200 KB se kam. Product saaf white ya light background par ho aur charon taraf thodi jagah ho. Naam chhote letters me, bina space ke, jaise `oneplus-nord.jpg`.

Phir `products.json` me `"products": [` ke andar block jodo (do blocks ke beech comma):

```json
{
  "name": "OnePlus Nord CE4 5G",
  "category": "Mobile Phones",
  "type": "affiliate",
  "caption": "Smooth AMOLED screen under Rs 25,000",
  "description": "Fast charging, clean software and a bright display. A solid pick for students.",
  "price": 24999,
  "oldPrice": 26999,
  "cta": "Buy on Amazon",
  "link": "https://amzn.to/xxxx",
  "image": "products/oneplus-nord.jpg",
  "popular": 90
}
```
- **Categories (sections):** Mobile Phones, Mobile Accessories, Gadgets, Mobile Back Covers, Chargers, Laptops. `category` me inme se ek naam bilkul waise hi likho. Nayi category chahiye to `products.json` ke `"categories"` me naam jodo. Khali category par "Coming soon" dikhta hai.
- **Caption:** ek chhoti line (60 characters tak). **Description:** 1-2 line (160 characters tak).
- **`type` zaroor likho:** `affiliate` (commission), `sponsored` (paid) ya `gifted` (free product). Isse badge aur disclosure apne aap lag jaati hai.
- **Link:** Amazon/Flipkart ka affiliate link (amzn.to, fkrt.it, amazon.in...). Phone me ye link usi platform ke app me khulta hai.
- **Upar chalne wala "Trending now":** isme saare products ek ke baad ek aate hain, beech wala bada. Kaun pehle aaye, ye `popular` number se tay hota hai (bada number = pehle). Asli click ginti ke liye baad me free analytics (GoatCounter) jod sakte hain.
- Review hissa optional hai: `rating`, `verdict`, `pros`, `cons`, `reviewUrl`. Rating tabhi do jab product sach me use kiya ho.
- Kisi ko chhupana ho to `"hidden": true`. Bada "Top pick" card chahiye to `"featured": true`.
- Photo sirf wahi lagao jo aapki ho ya jiski permission ho.

## 5. Naya AI tool add karna (`tools.json`)
Last entry ke baad comma lagao aur copy karke badlo:

```json
{
  "name": "Tool ka naam",
  "description": "Ek line mein tool kya karta hai.",
  "status": "live",
  "link": "tool-page.html",
  "icon": "microchip",
  "tag": "New"
}
```
- `status`: `live` (khulta hai) ya `soon` (grey, click nahi hota). `soon` mein `link` nahi chahiye.
- `icon`: graduation-cap, circle-info, eye, microchip, lightbulb, rocket, bullseye, gem, tag, bullhorn, chart-line, video, film.
- `"featured": true` dalne par card poori chaudai mein dikhta hai.
- Tool ka asli page (jaise `tool-page.html`) alag file hoti hai. Wo Claude se banwa sakte ho.
- Card hatana ho to uska `{ ... }` block delete kar do.

## 6. Scholarship add/update karna (`scholarships.json`)
- Naya scheme: ek block copy karo, aur `link` sirf **official** page ka rakho.
- Har baar check karne ke baad `verified` ki date badlo.
- Har Monday GitHub **Check scholarship links** chalata hai. Fail ho to email aata hai, matlab koi link toot gaya.
- Income limit mat likho (sources alag batate hain). Page student ko official notice dekhne ko kehta hai.

## 8. Resume AI report chalu karna (Recruiter AI report)
Resume Match Checker me ab "3. Recruiter AI report" hai. Ye aapke master prompt ke hisab se chalta hai: ATS scores, headline, "sirf add" wale bullets (page, section, client, insertion point ke saath), gaps, screening questions, eligibility, recommendation, candidate message aur vendor email.

**Do tarike hain:**

**A. Sirf apne use ke liye (sabse aasan, kuch deploy nahi karna):** `ai-config.json` me `endpoint` khali rehne do. Page par apni Anthropic API key paste karo (https://console.anthropic.com > API keys). Key sirf aapke browser me rehti hai. Dusron ko ye mat do.

**B. Sabke liye (public) chalane ke liye:** key ko Cloudflare Worker me chhupana padta hai, warna koi bhi key chura sakta hai.
1. https://console.anthropic.com par API key banao, credits daalo, aur **monthly spend limit** zaroor lagao.
2. Cloudflare dashboard > Workers & Pages > Create > Worker. Naam `resume-ai`, Deploy, phir Edit code. Pura code hata kar `worker/resume-ai-worker.js` ki saari file paste karo aur Deploy karo.
3. Worker > Settings > Variables and Secrets: **Secret** `ANTHROPIC_API_KEY` = aapki key. Optional variables: `PER_IP_DAILY` (ek insaan ke din ke reports, default 3), `GLOBAL_DAILY` (poori site ke din ke reports, default 100), `ALLOWED_ORIGIN` (default `https://ishivrajpoot.github.io`).
4. Cloudflare > Storage & Databases > KV > Create namespace `resume-ai-limits`. Worker > Bindings > Add > KV namespace, variable name **`LIMITS`**. (Isse limit lagti hai. Iske bina Worker jaan boojh kar band rehta hai, taaki bill na bane.)
5. Worker ka address (`https://resume-ai.<naam>.workers.dev`) `ai-config.json` ke `endpoint` me daalo aur commit karo.

**Dhyan rakho:**
- Har report Anthropic ka paid API use karti hai, isliye spend limit aur `GLOBAL_DAILY` zaroor rakho. Kharcha Anthropic ke pricing page par dekh lena.
- Resume me personal data hota hai. Page par candidate ke liye consent checkbox hai. Public karne se pehle ek chhoti privacy policy page par daal do.
- Prompt badalna ho to `resume-ai-prompt.js` edit karo, phir `node scripts/build-worker.mjs` chalao (ya mujhse bol do) aur Worker me nayi file paste karo.

## Zaroori baatein
- **Affiliate links:** page par disclosure pehle se likha hai, use rakhna.
- **Genuine reviews:** specs aur price official source se check karke likho.
- Site ko apne computer par file kholkar (double-click) test mat karo, JSON load nahi hota. GitHub Pages par hi dekho.
- Jab apni website (domain) launch karoge, ye same files usi tarah chalengi. Sirf domain connect karna hoga.

## Student Zone mein tool add karna
AI Tools page par "Student Zone" hai. Isme sirf students ke tools aate hain. `student-tools.json` kholo, ek `{...}` block copy karke paste karo (beech me comma), aur name, description, link, status (`live` ya `soon`), icon aur tag badlo. Block hatane se tool hat jata hai.
