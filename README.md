# 📚🎧 PadhoSuno — पुस्तकसुनो

**Books + Podcast + Audiobooks + PDF Reader — सब एक free app में, बिना subscription, बिना login।**
हिंदी + English • Mobile + Desktop browser • Libby / Apple Books / Kindle जैसा अनुभव।

## कैसे खोलें (3 तरीके)
1. **सबसे आसान:** इस folder की `index.html` file पर double-click करें — browser में app खुल जाएगा।
2. **Phone पर:** folder को किसी भी free host पर डालें (Netlify Drop, GitHub Pages, Vercel) और link खोलें → browser menu → **Add to Home Screen** (app जैसा icon बन जाएगा)।
3. **Desktop app की तरह:** Chrome/Edge में खोलकर menu → **Install PadhoSuno**।

कोई server, कोई build step, कोई database नहीं — files: `index.html`, `style.css`, `data.js`, `data2.js`, `app.js`, `manifest.json`।

## क्या-क्या है अंदर
- **📚 Catalogue (170 curated किताबें):** Cover, rating, category & series-wise shelves (प्रेमचंद समग्र, रामायण सीरीज़, संत वाणी, World Classics, Self-Help हिंदी, Exam…)। हर किताब पर **⬇ Free** button — Project Gutenberg / Internet Archive / Wikisource के public-domain free downloads।
- **🌐 Live Library 1000+:** Open Library से सीधे pull — Business & Money category में अकेले 9 लाख+ results, Hindi में 24,000+; pages बदलकर हज़ारों books browse करें, cover/author/year के साथ **📖 Summary / 🎧 सुनें / ❤️ Wishlist / 📖 To-Read** — summary आपकी library में save हो जाती है।
- **💰 Paisa Best (43 business/money/finance किताबें):** Think and Grow Rich, Intelligent Investor, Psychology of Money, Zero to One, Lean Startup, Shoe Dog… — **Best Books Suggestions** shelf + "Top 10 Wishlist" एक-click button। 20 किताबों के पूरे **summary chapters** (पढ़ें या सुनें)।
- **📚🎧 Audiobook Summaries section:** हर summary ~10–15 min listening, हिंदी आवाज़ में।
- **📖 Reader:** Flip-pages & scroll modes, 5 themes (paper/sepia/dark/night/green), font size/line-height/width/brightness, 4 fonts, chapter TOC, bookmarks, progress auto-save, highlight (4 colors), dictionary popup, notes, rating।
- **⬆️ Upload:** PDF (flip + zoom/rotate/fit/spread + text book), EPUB, TXT, Markdown, HTML — drag & drop भी चलता है। Uploaded किताबें library में save रहती हैं (text के रूप में)।
- **🎧 Real Podcasts (BBC Hindi विवेचना, BBC Global News, 6 Minute English, NPR News Now, TED Talks Daily, Lex Fridman, Huberman Lab):** Official RSS feeds से **असली episodes** (app khulte hi fresh pull, 6 घंटे cache) — कोई sample tune नहीं। Full music player — queue, shuffle/repeat, speed 0.75–2×, sleep timer, volume, download MP3, Apple-Music style expanded player। अपना MP3 link भी जोड़ सकते हैं। **🔄 Real Episodes Pull करो** से ताज़ा episodes आएँगे; episode ख़त्म होने पर अपने-आप ✅ Completed, वरना **⏳ Pending Episodes** list से कभी भी सुनें।
- **✅⏳ Status बदलें:** हर किताब-card और library row पर ◉ Status dropdown — **Pending → Reading → Completed** एक click में बदलें; My Library के ऊपर Completed/Pending/Reading/Episodes काउंटर।
- **🎬 Watch (YouTube + Instagram):** YouTube channel/playlist/video link save करें → यहीं embedded player में देखें (channel की सारी uploads playlist + latest videos list जब RSS मिले)। Instagram reel/post links save करके reel-wise यहीं देखें (public reels के लिए); profile links ↗ Instagram में खुलते हैं (Instagram profile embed allow नहीं करता)।
- **🔊 Audiobooks:** किसी भी किताब/PDF/article/note को हिंदी/English आवाज़ में सुनें (device text-to-speech)।
- **⭐ Highlights & Quote Studio:** Selected lines save, 10 quote templates, PNG download, WhatsApp/Instagram share।
- **🗂️ My Library:** Uploaded, Articles, Notes, ❤️ Wishlist, 📖 To-Read, 🎧 To-Listen, ✅ Finished — सब checklist + rating के साथ।
- **🔗 Link → Article:** कोई भी webpage link डालें, साफ़ article किताब बन जाएगी। (Site block करे तो text paste करके Note→Book बनाएं।)
- **✍️ अपने Notes/लिखी हुई बातें** भी किताब की तरह पढ़ें।
- **🔥 Habit:** 105-day streak heatmap, daily goal, 7-day chart, Pomodoro timer, speed-reading trainer, badges, आज की checklist, दोहा व शब्द प्रतिदिन।
- **☁️ Free Sync:** Data auto-save (browser localStorage)। दूसरे device पर ले जाने के लिए **Sync Code** copy-paste करें या Backup file export/import करें — कोई account/server नहीं।
- **🎨 Customize:** Dark/light, accent colors, हिंदी/English UI।

## Free & legal कैसे?
सभी download links **public-domain / open-access** sources से हैं (Project Gutenberg, Wikisource, Internet Archive)। Modern किताबों की in-app झलक "सारांश/preview" है — पूरी किताब वहीं से मिलती है जहाँ free उपलब्ध है। आपकी upload की हुई files सिर्फ़ आपके browser में रहती हैं। कोई subscription, कोई ads, कोई login wall नहीं।

## Files
| File | काम |
|---|---|
| `index.html` | ढाँचा (views, reader, player, modals) |
| `style.css` | Theme, cards, reader, player |
| `data.js` | मूल catalogue, 18 podcasts, असली पढ़ने योग्य text, dictionary |
| `data2.js` | 113 और famous किताबें (43 Paisa Best समेत 20 summary chapters के साथ) |
| `app.js` | Reader, PDF/EPUB engine, player, habit, sync, quote studio |
| `manifest.json` + `icon.svg` | Phone/desktop पर install करने के लिए |
