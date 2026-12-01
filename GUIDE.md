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
| `store.json` | Books / picks (affiliate store) |
| `tools.json` | AI Tools page ke cards (Scholarship Finder, etc.) |
| `scholarships.json` | Scholarship Finder ki scheme list |
| `updates.json` + `updates/` folder | Daily Updates ki posts aur unki images |
| `updates-lib.js`, `updates-post.js`, `updates-post.css`, `scripts/build-updates.mjs` | Daily Updates ka design aur logic (edit nahi karna) |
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

## 4. Store mein naya product (`store.json`)
`store.json` mein pehle jaisi entry copy karke naam, price, `image` aur `url` badal do.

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

## 7. Daily Updates (roz ki Instagram post)
Sabse aasan tarika: mujhe (Claude) images + caption/blog bhej do, main post add kar dunga, languages ke saath. Khud karna ho to:

1. GitHub par `updates/` folder mein apni post ke naam ka folder banao, jaise `updates/ai-tip-1/`, aur usme apni **1:1** images upload karo (`1.jpg`, `2.jpg`, `3.jpg`).
2. `updates.json` kholo aur `"updates": [` ke turant baad (sabse upar, kyunki newest pehle) ye block paste karo:

```json
{
  "slug": "ai-tip-1",
  "date": "2026-12-02",
  "tag": "AI Tips",
  "title": "Post ka title",
  "summary": "Ek-do line ka summary (Google aur share preview mein dikhta hai).",
  "images": ["updates/ai-tip-1/1.jpg", "updates/ai-tip-1/2.jpg"],
  "alt": "Image mein kya hai, ek line",
  "credit": "",
  "instagram": "https://www.instagram.com/p/XXXXXXXX/",
  "body": [
    "Pehla paragraph.",
    "## Ye ek heading hai",
    "- Pehla point",
    "- Doosra point",
    "Aakhri paragraph. **Bold** aur [link](https://example.com) bhi chalte hain."
  ],
  "translations": {
    "hi": { "title": "...", "summary": "...", "body": ["...", "..."] }
  }
}
```
3. Commit karo. 1-2 minute mein GitHub khud har post ka alag SEO page (`updates/ai-tip-1/`), `sitemap.xml` aur feed bana deta hai. Galti hui to Actions tab mein lal error aur uski wajah likhi aati hai.

Dhyan rakho:
- `slug`: sirf chhote english letters, numbers aur `-`. Wahi post ka address banta hai, baad mein mat badlo.
- Sirf wahi images lagao jo tumhari apni hain ya jinki permission hai. Kisi aur ki image/video/gaana mat lagao. Zarurat ho to `credit` mein likho.
- `translations` optional hai. Language codes: `hi` Hindi, `mr` Marathi, `bn` Bengali, `ta` Tamil, `te` Telugu, `gu` Gujarati, `kn` Kannada, `ml` Malayalam, `pa` Punjabi, `or` Odia, `ur` Urdu. Jo language nahi di, uske liye page par "More languages" mein Google Translate ka link khud aa jata hai.
- Sample posts (`welcome-to-daily-updates`, `sample-single-image-post`) delete kar sakte ho: `updates.json` se block hatao, bas.
- Post ka rang image se khud aata hai. Zabardasti rang chahiye to `"accent": "#ff6a00"` add karo.

### Comments chalu karna (ek baar ka setup)
Comments Giscus se chalte hain (free, ads nahi, GitHub login se comment hota hai):
1. GitHub repo > Settings > General > Features > **Discussions** ko tick karo.
2. https://github.com/apps/giscus par jao > Install > sirf is repo ko select karo.
3. https://giscus.app par repo daalo (`iShivRajpoot/techieshiv`), Category me **Announcements** chuno. Neeche jo `data-category-id="..."` dikhe use copy karo.
4. `updates.json` mein `"comments"` ke andar `"categoryId": ""` ki jagah wo id paste karo. Ho gaya.
Jab tak ye nahi karte, post par "Comment on Instagram" ka button dikhta hai.

## Zaroori baatein
- **Affiliate links:** page par disclosure pehle se likha hai, use rakhna.
- **Genuine reviews:** specs aur price official source se check karke likho.
- Site ko apne computer par file kholkar (double-click) test mat karo, JSON load nahi hota. GitHub Pages par hi dekho.
- Jab apni website (domain) launch karoge, ye same files usi tarah chalengi. Sirf domain connect karna hoga.
