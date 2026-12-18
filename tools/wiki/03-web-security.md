# الويب + HTTP + الأمان

## http | HTTP | web
ar: بروتوكول نقل النص التشعبي
aka: http protocol, request, response, اتش تي تي بي
short: اللغة اللي المتصفح والسيرفر بيتكلموا بيها: طلب (request) ورد (response).
rel: https, http-methods, status-codes, rest-api
tip: HTTP نفسه stateless — كل طلب مستقل، وعشان كده محتاجين cookies و tokens.
body:
كل طلب فيه: **method** + **URL** + **headers** + **body** (اختياري).
والرد فيه: **status code** + headers + body.

## https | HTTPS | security
ar: HTTP المشفّر
aka: tls, ssl, certificate, شهادة ssl
short: HTTP بس الكلام بين المتصفح والسيرفر متشفّر بـ TLS، فمحدش في النص يقدر يقراه أو يعدّله.
rel: http, encryption
tip: الشهادة (certificate) بتثبت إن السيرفر هو فعلاً اللي بيقول عليه، مش حد منتحل.
body:
القفل اللي جنب الـ URL معناه إن الاتصال متشفّر — مش معناه إن الموقع أمين.

## http-methods | HTTP Methods | web
ar: أفعال HTTP
aka: get, post, put, patch, delete, methods, verbs
short: نوع العملية اللي الطلب عايز يعملها: GET يجيب، POST يضيف، PUT/PATCH يعدّل، DELETE يمسح.
rel: http, rest-api, idempotency
tip: GET و PUT و DELETE لازم يبقوا idempotent، أما POST لأ.
body:
- `PUT`: استبدل الـ resource كله.
- `PATCH`: عدّل جزء منه بس.

## status-codes | HTTP Status Codes | web
ar: أكواد حالة HTTP
aka: status code, 404, 500, 200, 401, 403, 429, اكواد الحالة
short: رقم في الرد بيقول الطلب حصله إيه.
rel: http, rest-api
tip: 401 = مش عارف إنت مين (سجّل دخول). 403 = عارفك بس ممنوع.
body:
- `2xx` تمام: 200 OK، 201 Created، 204 No Content.
- `3xx` روح مكان تاني: 301، 304 Not Modified.
- `4xx` غلطتك: 400، 401، 403، 404، 422، 429 Too Many Requests.
- `5xx` غلطة السيرفر: 500، 502، 503.

## rest-api | REST API | backend
ar: واجهة REST
aka: rest, restful, api, rest api, ريست
short: أسلوب تصميم APIs بيتعامل مع كل حاجة كـ resource ليها URL، وبتستخدم HTTP methods عليها.
rel: http-methods, status-codes, graphql, api
tip: الـ URL اسم (noun) مش فعل: `/users/5` مش `/getUser?id=5`.
body:
```text
GET    /posts        كل البوستات
GET    /posts/7      بوست واحد
POST   /posts        بوست جديد
PATCH  /posts/7      تعديل
DELETE /posts/7      مسح
```

## api | API | backend
ar: واجهة برمجة التطبيقات
aka: apis, اي بي اي, interface
short: «منيو» بيقولك تقدر تطلب إيه من برنامج تاني وإزاي، من غير ما تعرف هو شغال إزاي جوه.
rel: rest-api, graphql, sdk
tip: API مش لازم يبقى على النت — أي مكتبة ليها دوال public هي API.
body:
زي الجرسون: إنت مش بتدخل المطبخ، بتطلب من المنيو والجرسون يجيبلك.

## graphql | GraphQL | backend
ar: جراف كيو إل
aka: جراف كيو ال, gql
short: لغة استعلام للـ APIs: العميل بيطلب الحقول اللي عايزها بالظبط من endpoint واحد.
rel: rest-api, api, over-fetching
tip: بيحل مشكلة over-fetching (بيانات زيادة) و under-fetching (طلبات كتير).
body:
```graphql
query { user(id: 5) { name posts { title } } }
```

## json | JSON | web
ar: صيغة جيسون
aka: جيسون, json format
short: صيغة نصية بسيطة لتبادل البيانات: objects و arrays وقيم.
rel: api, rest-api
tip: JSON مفيهوش comments، والـ keys لازم تبقى بين `"` مزدوجة.
body:
```json
{ "name": "Saeed", "skills": ["php", "react"], "active": true }
```

## cors | CORS | security
ar: مشاركة الموارد بين النطاقات
aka: cross origin, cross-origin, same origin policy, كورس
short: قاعدة في المتصفح بتمنع صفحة من دومين تقرا رد API من دومين تاني إلا لو السيرفر سمح.
rel: http, security, preflight
tip: CORS حماية في المتصفح بس — Postman و curl مش بيتأثروا بيه. والحل بيبقى في السيرفر مش الفرونت.
body:
السيرفر بيسمح بـ header زي `Access-Control-Allow-Origin: https://my-site.com`.
الطلبات «المعقدة» بيسبقها طلب **preflight** بـ `OPTIONS`.

## cookie | Cookie | web
ar: ملف تعريف الارتباط
aka: cookies, كوكيز, session cookie, httponly
short: حتة بيانات صغيرة السيرفر بيحطها في المتصفح، والمتصفح بيبعتها مع كل طلب لنفس الموقع.
rel: session, jwt, csrf, xss
tip: `HttpOnly` بيمنع JS يقرا الكوكي (ضد XSS)، و `SameSite` بيقلل CSRF، و `Secure` يبعتها على HTTPS بس.
body:
أشهر استخدام: تفضل مسجّل دخول بعد ما تقفل الصفحة.

## session | Session | backend
ar: الجلسة
aka: sessions, سيشن, session id
short: السيرفر بيفتكر بيانات المستخدم (مين هو) ويديله رقم (session id) في كوكي.
rel: cookie, jwt, authentication
tip: الـ session بتتخزن على السيرفر (stateful)، والـ JWT بيتخزن عند العميل (stateless).
body:
في PHP: `session_start()` و `$_SESSION['user_id']`.

## jwt | JWT | security
ar: توكن JSON
aka: json web token, token, bearer token, توكن, جي دبليو تي
short: توكن موقّع فيه بيانات المستخدم، السيرفر يتأكد من التوقيع من غير ما يدوّر في DB.
rel: authentication, session, cookie
tip: الـ JWT مش متشفّر — أي حد يقدر يقراه (base64). متحطش فيه باسورد أو بيانات حساسة.
body:
تلات أجزاء مفصولة بنقط: `header.payload.signature`.
عيبه: صعب تلغيه قبل ما يخلص — عشان كده بنخليه قصير ومعاه **refresh token**.

## authentication | Authentication vs Authorization | security
ar: التحقق من الهوية والصلاحيات
aka: auth, authn, authz, authorization, login, تسجيل الدخول, الصلاحيات
short: Authentication = إنت مين؟ Authorization = مسموحلك تعمل إيه؟
rel: jwt, session, oauth, rbac
tip: الخلط بينهم سؤال إنترفيو مشهور: الأول تثبت هويتك، وبعدين نشوف صلاحياتك.
body:
زي المطار: الباسبور (authentication) وبعدين الـ boarding pass لطيارة معيّنة (authorization).

## oauth | OAuth | security
ar: تفويض الدخول
aka: oauth2, sso, login with google, اوث
short: بروتوكول بيخلّي تطبيق ياخد صلاحية محدودة على حسابك في موقع تاني من غير ما ياخد الباسورد.
rel: authentication, jwt
tip: «سجّل بجوجل» ده OAuth (و OpenID Connect فوقه للهوية).
body:
إنت بتوافق عند جوجل، وجوجل بتدي التطبيق **access token** بصلاحيات محددة (scopes).

## rbac | RBAC | security
ar: الصلاحيات حسب الدور
aka: roles, permissions, role based access control, ادوار
short: بتدي صلاحيات للأدوار (admin, editor) مش للأشخاص واحد واحد.
rel: authentication
tip: افحص الصلاحية على السيرفر دايماً — إخفاء الزرار في الفرونت مش حماية.
body:
زي WordPress: Administrator, Editor, Author, Subscriber.

## xss | XSS | security
ar: حقن السكريبتات
aka: cross site scripting, cross-site scripting, اكس اس اس
short: هجوم بيحط فيه المهاجم كود JS في صفحتك، فيتنفّذ في متصفح الزوار.
rel: csrf, cookie, sanitization, csp
tip: الحل الأساسي: escape لأي داتا جاية من المستخدم قبل ما تعرضها. في PHP: `htmlspecialchars`.
body:
لو تعليق فيه `<script>steal(document.cookie)</script>` واتعرض زي ما هو، أي حد يفتح الصفحة هيتسرق.
React بيعمل escape لوحده — إلا لو استخدمت `dangerouslySetInnerHTML`.

## csrf | CSRF | security
ar: تزوير الطلبات عبر المواقع
aka: cross site request forgery, csrf token, nonce
short: موقع شرير بيخلّي متصفحك يبعت طلب لموقع إنت مسجّل فيه، من غير ما تعرف.
rel: xss, cookie
tip: الحل: CSRF token في كل فورم + كوكيز `SameSite`. في WordPress اسمه **nonce**.
body:
المتصفح بيبعت الكوكيز لوحده، فالموقع فاكر إنك إنت اللي طلبت.

## sql-injection | SQL Injection | security
ar: حقن SQL
aka: sqli, sql injection, اس كيو ال انجكشن, prepared statement
short: المهاجم بيدخل كود SQL في مدخلات الفورم فيتنفّذ على الداتابيز.
rel: sql, prepared-statements, sanitization
tip: الحل الوحيد الصح: Prepared Statements / Parameterized queries. متركّبش SQL بدمج نصوص أبداً.
body:
```php
// خطر
$db->query("SELECT * FROM users WHERE email = '$email'");
// أمان
$st = $pdo->prepare('SELECT * FROM users WHERE email = ?');
$st->execute([$email]);
```

## hashing | Hashing | security
ar: التجزئة
aka: hash, password hashing, bcrypt, argon2, salt, sha256, هاش
short: تحويل بيانات لبصمة ثابتة الطول، ومينفعش ترجعها للأصل.
rel: encryption, hash-table
tip: الباسوردات بتتعمل hash بـ bcrypt أو argon2 (بطيئين عن قصد) + salt — مش MD5 ولا SHA1.
body:
```php
$hash = password_hash($pass, PASSWORD_DEFAULT);
password_verify($input, $hash);
```

## encryption | Encryption | security
ar: التشفير
aka: encrypt, decrypt, aes, rsa, symmetric, asymmetric, تشفير
short: تحويل البيانات لشكل مش مقروء، وترجعها تاني بالمفتاح الصح.
rel: hashing, https
tip: Hashing اتجاه واحد (للتحقق)، Encryption اتجاهين (للإخفاء والاسترجاع).
body:
- **Symmetric** (AES): نفس المفتاح يشفّر ويفك.
- **Asymmetric** (RSA): مفتاح عام يشفّر، ومفتاح خاص يفك.

## sanitization | Validation & Sanitization | security
ar: التحقق والتنظيف
aka: validation, sanitize, escape, input validation, escaping
short: Validation = الداتا صح؟ Sanitization = نضّفها. Escaping = اعرضها بأمان.
rel: xss, sql-injection
tip: متثقش في أي حاجة جاية من المستخدم — حتى لو عامل validation في الفرونت.
body:
في WordPress: `sanitize_text_field()` للحفظ، و `esc_html()` / `esc_attr()` للعرض.

## csp | Content Security Policy | security
ar: سياسة أمان المحتوى
aka: content-security-policy, csp header
short: header بيقول للمتصفح يشغّل سكريبتات وصور من أماكن معيّنة بس.
rel: xss, http
tip: خط دفاع تاني ضد XSS — حتى لو المهاجم حقن script، المتصفح مش هيشغّله.
body:
`Content-Security-Policy: script-src 'self' https://cdn.example.com`

## rate-limiting | Rate Limiting | security
ar: تحديد معدل الطلبات
aka: rate limit, throttling api, 429
short: تحدد كل مستخدم يقدر يبعت كام طلب في فترة معيّنة.
rel: status-codes, ddos, api
tip: لما المستخدم يعدّي الحد بيرجعله 429 Too Many Requests — وده بالظبط اللي بيحصل لما كوتة Gemini تخلص.
body:
بيحمي من الـ brute force (تخمين الباسورد) ومن الضغط على السيرفر.

## ddos | DDoS | security
ar: هجوم حجب الخدمة الموزّع
aka: dos, denial of service
short: آلاف الأجهزة بتبعت طلبات للسيرفر لحد ما يقع ومحدش يقدر يدخل.
rel: rate-limiting, cdn
tip: الحماية غالباً بتبقى قبل السيرفر: CDN زي Cloudflare.
body:
مش اختراق — هو زحمة مقصودة.

## owasp | OWASP Top 10 | security
ar: أخطر ١٠ ثغرات ويب
aka: owasp top 10, اواسب
short: لستة بتطلعها منظمة OWASP لأشهر وأخطر ثغرات تطبيقات الويب.
rel: xss, sql-injection, csrf, authentication
tip: أول اسم في اللستة من سنين: Broken Access Control — حد يوصل لحاجة مش بتاعته.
body:
فيها: Broken Access Control، Cryptographic Failures، Injection، Insecure Design، Security Misconfiguration… اعرفهم كلهم قبل أي إنترفيو باك إند.

## cdn | CDN | web
ar: شبكة توصيل المحتوى
aka: content delivery network, cloudflare, سي دي ان
short: سيرفرات في أماكن كتير حوالين العالم بتحتفظ بنسخ من ملفاتك قريب من المستخدم.
rel: cache, ddos
tip: الصور والـ JS والـ CSS لازم يتخدموا من CDN — بيقلل التحميل ويخفف على سيرفرك.
body:
اللي في القاهرة ياخد الصورة من سيرفر قريب بدل ما تيجي من أمريكا.

## dns | DNS | web
ar: نظام أسماء النطاقات
aka: domain name system, domain, a record, cname, دي ان اس
short: دليل تليفونات الإنترنت: بيحوّل اسم الموقع (example.com) لعنوان IP.
rel: http, cdn
tip: سؤال إنترفيو: «إيه اللي بيحصل لما تكتب URL وتدوس Enter؟» — أول خطوة DNS lookup.
body:
- `A`: اسم ← IP.
- `CNAME`: اسم ← اسم تاني.
- `MX`: سيرفر الإيميل.

## websocket | WebSocket | web
ar: الاتصال المفتوح ثنائي الاتجاه
aka: websockets, ws, socket.io, realtime, ويب سوكت, sse
short: اتصال بيفضل مفتوح بين المتصفح والسيرفر، والاتنين يبعتوا لبعض في أي وقت.
rel: http, polling
tip: للشات واللايف: WebSocket. لو السيرفر بس اللي بيبعت (إشعارات، streaming) → SSE أبسط.
body:
بدل ما المتصفح يسأل كل ثانية «في جديد؟» (polling)، السيرفر يبعت أول ما يحصل.

## seo | SEO | web
ar: تحسين محركات البحث
aka: search engine optimization, meta tags, اس اي او
short: إنك تخلي جوجل يفهم صفحتك ويطلّعها في نتايج البحث.
rel: ssr, performance
tip: أهم حاجات تقنية: SSR أو SSG، سرعة الصفحة، title و meta description، و HTML semantic.
body:
الصفحات اللي بتتبني بالكامل بـ JS ممكن جوجل يتأخر في فهمها.

## web-performance | Web Performance | web
ar: سرعة المواقع
aka: core web vitals, lcp, cls, inp, lazy loading, performance, الأداء, بطيء, بطء, الموقع بطيء, سرعة الموقع
short: قد إيه الصفحة بتحمّل وبتستجيب بسرعة.
rel: cdn, cache, seo
tip: Core Web Vitals: LCP (أكبر عنصر ظهر إمتى)، CLS (الصفحة بتتنطط؟)، INP (بتستجيب للضغطة بسرعة؟).
body:
حيل سريعة: صور WebP/AVIF، lazy loading، تقليل الـ JS، caching، و CDN.

## pwa | PWA | web
ar: تطبيق الويب التقدمي
aka: progressive web app, service worker, manifest
short: موقع يتصرف زي تطبيق: يتثبت على الشاشة الرئيسية ويشتغل أوفلاين.
rel: service-worker, cache
tip: محتاج 3 حاجات: HTTPS، ملف manifest، و Service Worker.
body:
الـ Service Worker سكريبت بيقعد في النص بين الصفحة والنت ويخزّن الملفات.

## accessibility | Accessibility | web
ar: سهولة الوصول
aka: a11y, aria, screen reader, اكسسبيلتي
short: إن أي حد يقدر يستخدم تطبيقك — حتى لو بيستخدم قارئ شاشة أو كيبورد بس.
rel: seo, responsive
tip: أبسط حاجات: alt للصور، labels للحقول، تباين ألوان كفاية، وزراير حجمها ٤٤px على الأقل.
body:
HTML صح (`button` مش `div` قابل للضغط) بيحل نص المشاكل.
