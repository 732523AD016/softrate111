# Interview Preparation – Softrate Technology Blog (MERN)

Ovvoru file-um "enna pannudhu, eppadi pannudhu, en appadi pannanum" nu un own words-la sollu practice pannu.
Code-a open vechu, line by line padichittu, close panni solla try pannu.

---

## 1. server.js – backend startup  (`backend/server.js`)

**Enna pannudhu:** Backend start aagum bodhu order-ah ella setup-um panradhu.

**Flow:**
1. `dotenv` `.env` file-a load pannum.
2. `checkEnvironment()` – `MONGO_URI` irukka, `JWT_SECRET` 32+ characters irukka nu check pannum. Illana start aagaadhu.
3. `connectDB()` – MongoDB connect.
4. `seedCategories()` – 7 default categories illana create pannum.
5. `startScheduledPosts()` – cron job start.
6. Appuram dhaan `app.js` load panni `app.listen(PORT)`.

**Interview question:** "Ethuku app.js-a last-la require panreenga?"
→ `app.js` `.env` values (allowed origins) read pannum. So dotenv munnaadi load aaganum.

---

## 2. Auth middleware  (`backend/middleware/authMiddleware.js`)

**Enna pannudhu:** Protected route-ku varavanga login pannirukkangala nu verify pannum.

**Steps:**
1. Token-a cookie-la irundhu edukkum (illana `Authorization: Bearer` header).
2. Token illana → **401 "Please login first"**.
3. Cookie use pannum bodhu, POST/PUT/DELETE-ku `X-Requested-With` header irukkanum → CSRF protection.
4. `jwt.verify` (HS256, issuer check). Fail → **401**.
5. Token-la irukkura `id` vechu DB-la user-a edukkum. User delete aagirundha → 401.
6. `req.user = { id, role, name }` set panni `next()`.

**Key words:** Authentication = "nee yaar?". JWT = signed token. httpOnly cookie = JavaScript-la read panna mudiyaadhu (XSS safe).

**Interview question:** "Ethuku DB-la user-a thirumba edukkureenga? Token-la role irukku la?"
→ Admin role maathina / user delete panna udane effect aaganum. Token-la irukkura role old-ah irukkalaam.

Related: `utils/token.js` – token create, cookie options (`httpOnly`, `secure`, `sameSite`).

---

## 3. Role checks  (`backend/middleware/roleMiddleware.js`)

**Enna pannudhu:** Login pannavanga-ku permission irukka nu check pannum (**Authorization**).

- `allowRoles("admin","editor")` – `req.user.role` list-la illana **403**.
- `adminOnly` = admin mattum. `staffOnly` = admin + editor.

| Role | Permission |
|------|-----------|
| user | Read mattum |
| editor | Own posts create/edit/delete, categories, tags |
| admin | Ellam: all posts, featured, users, authors, messages, settings |

**Important:** Route-la order → `authMiddleware` first, `staffOnly` second. Frontend `ProtectedRoute` UI-ku mattum; **real security backend-la**.

**Interview question:** "401 vs 403?" → 401 = login pannala. 403 = login pannirukkaan aana permission illa.

---

## 4. User model  (`backend/models/User.js`)

Fields: `name`, `email` (unique, lowercase), `password` (bcrypt hash), `role` (`user|editor|admin`, default `user`), `bio`, `photo`, `timestamps`.

- Password plain-ah save aagaadhu → `bcrypt.hash(password, 10)` (authController).
- Register panravanga ellarum `user`. Admin dhaan role maathanum (Admin → Manage Users).
- API response-la password anuppa maattom (`publicUser()`).

---

## 5. Post model  (`backend/models/Post.js`)

Fields: `title`, `slug` (unique URL), `content` (HTML), `excerpt`, `category`, `tags[]`, `image`, `author` (ref User), `seoTitle`, `metaDescription`, `status` (`draft|published|scheduled`), `publishAt`, `isFeatured`, `views`, `readingTime`.

- `pre("validate")` hook: reading time auto-calculate, excerpt illana content-la irundhu create.
- Indexes: `status+publishAt`, `views`, `category`, `tags` → listing/trending fast.
- `author` → `populate("author")` use panni name/photo edukkum (join maari).

**Interview question:** "Draft post public-la theriyaama eppadi?"
→ Public queries ellam `liveFilter()` use pannum: `status: "published"` AND `publishAt <= now`.

---

## 6. Scheduler  (`backend/config/scheduledPosts.js`)

**Enna pannudhu:** Future date-ku schedule panna post-a time vandha publish pannum.

- Admin "Schedule" select panni future date kudukkum bodhu `status = "scheduled"`, `publishAt = andha date`.
- `node-cron` **every minute** (`* * * * *`) `publishDuePosts()` run pannum.
- `Post.updateMany({ status:"scheduled", publishAt:{ $lte: now } }, { status:"published" })`.
- Validation: past date kudutha **400 "Scheduled time must be in the future"** (PostController `getPublishing`).

**Limitation (honest-ah sollu):** Server off-la irundha cron run aagaadhu. Server on aanadhum next minute-la publish aagidum.

---

## 7. Sitemap  (`backend/controllers/seoController.js`)

- `GET /sitemap.xml` → published posts + categories + tags + static pages (`/`, `/blogs`, `/about`, `/contact`) ellathukkum `<url><loc>…</loc></url>` XML generate pannum.
- `escapeXml()` → `&`, `<` maari characters safe-ah.
- `GET /robots.txt` → `/admin`, `/login`, etc. disallow; sitemap URL kudukkum.
- `/share/blog/:slug` → Facebook/WhatsApp JavaScript run pannaadhu, so Open Graph tags irukkura simple HTML page kudukkum, apparam real article-ku redirect.

**Frontend SEO:** `Seo.jsx` (title, description, canonical, Open Graph, Twitter), `BlogDetails.jsx` (`BlogPosting` JSON-LD), `Analytics.jsx` (Google Analytics + Search Console).

---

## 8. Routes  (`backend/routes/*`)

| Method & URL | Who | Purpose |
|---|---|---|
| `POST /api/auth/register`, `/login`, `/logout` | public | Auth |
| `GET /api/blogs` | public | List (search, category, tag, page) |
| `GET /api/blogs/featured`, `/trending` | public | Home sections |
| `GET /api/blogs/slug/:slug` | public | Blog detail |
| `GET /api/blogs/related/:id`, `/adjacent/:id` | public | Related, Previous/Next |
| `POST /api/blogs/:id/view` | public | View count |
| `POST/PUT/DELETE /api/blogs` | admin, editor | Blog CRUD |
| `POST /api/blogs/upload-image` | admin, editor | Content image |
| `GET /api/categories`, `/tags` | public | Lists |
| `GET /api/admin/dashboard` | admin, editor | Stats |
| `/api/admin/users`, `authors`, `messages`, `PATCH posts/:id/featured` | admin | Management |
| `GET /sitemap.xml`, `/robots.txt` | public | SEO |

Route chain example: `router.post("/", authMiddleware, staffOnly, ...uploadImage("image"), controller.createPost)` → login check → role check → image upload/WebP convert → controller.

---

## 9. Other likely questions

- **Pagination eppadi?** `skip = (page-1)*limit`, `limit`, `countDocuments` → `totalPages`.
- **Search eppadi?** Regex (case-insensitive) on title, excerpt, content. `escapeRegex` user input-a safe pannum.
- **Image optimization?** `sharp` → resize 1600px, WebP, quality 80; real file type check (magic bytes).
- **XSS protection?** `DOMPurify.sanitize` blog content-ku, `helmet` headers.
- **Rate limiting?** `express-rate-limit`: login 20 / 15 min, contact 5 / hour, API 300 / 15 min.
- **Table of Contents?** Content-la h2/h3 headings-ku id add panni list create pannum, `#id` link.
- **Reading time?** Word count / ~200 words per minute.

---

## 10. Final practice checklist

- [ ] `.env` zip-la illa (`.env.example` mattum)
- [ ] `npm run seed` run panni admin login test panniten
- [ ] `npm test` (backend + frontend) pass aagudhu
- [ ] 8 sections-um 2 minutes-la explain panna mudiyudhu
- [ ] Project-la ovvoru feature-um demo panna theriyum
