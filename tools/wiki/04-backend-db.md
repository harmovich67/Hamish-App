# الباك إند + الداتابيز + PHP/WordPress + Python

## database | Database | db
ar: قاعدة البيانات
aka: db, databases, داتابيز, قاعدة بيانات
short: مكان منظّم بنخزّن فيه البيانات ونرجعلها بسرعة وأمان.
rel: sql, nosql, index, acid
tip: SQL (جداول وعلاقات) ولا NoSQL (مرن)؟ الإجابة دايماً: حسب شكل الداتا وطريقة الاستعلام.
body:
أشهرهم: **MySQL / PostgreSQL** (SQL)، **MongoDB** (Documents)، **Redis** (Key-Value في الذاكرة).

## sql | SQL | db
ar: لغة الاستعلام البنيوية
aka: mysql, postgres, postgresql, select, query, اس كيو ال, استعلام
short: اللغة اللي بنكلّم بيها الداتابيز العلائقية: نجيب، نضيف، نعدّل، نمسح.
rel: database, join, index, sql-injection
tip: ترتيب التنفيذ الفعلي: FROM ← WHERE ← GROUP BY ← HAVING ← SELECT ← ORDER BY ← LIMIT.
body:
```sql
SELECT name, COUNT(*) AS orders
FROM users u JOIN orders o ON o.user_id = u.id
WHERE o.created_at > '2026-01-01'
GROUP BY u.id
HAVING COUNT(*) > 3
ORDER BY orders DESC;
```

## join | SQL JOIN | db
ar: ربط الجداول
aka: joins, inner join, left join, right join, جوين
short: بتجيب بيانات من جدولين مع بعض على أساس عمود مشترك.
rel: sql, foreign-key, n-plus-one
tip: INNER = المتطابق بس. LEFT = كل اللي في الشمال حتى لو مالهوش مقابل (بيجي NULL).
body:
```sql
SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;
```

## primary-key | Primary Key | db
ar: المفتاح الأساسي
aka: pk, primary key, id
short: عمود (أو أكتر) قيمته مميزة لكل صف ومينفعش يبقى فاضي.
rel: foreign-key, index
tip: الـ primary key بيتعمله index تلقائياً.
body:
غالباً `id` رقم بيزيد لوحده (`AUTO_INCREMENT`) أو UUID.

## foreign-key | Foreign Key | db
ar: المفتاح الأجنبي
aka: fk, foreign keys, relation, relationship, علاقة
short: عمود في جدول بيشاور على الـ primary key في جدول تاني — ده اللي بيربط الجداول.
rel: primary-key, join, normalization
tip: `ON DELETE CASCADE` بيمسح الأولاد لما الأب يتمسح — استخدمها بحذر.
body:
`orders.user_id` بيشاور على `users.id`.

## index | Database Index | db
ar: فهرس
aka: indexes, indices, b-tree index, اندكس, فهرسة
short: هيكل بيانات بيخلّي البحث في عمود سريع بدل ما الداتابيز تلف على الجدول كله.
rel: b-tree, sql, query-optimization
tip: الـ index بيسرّع القراءة بس بيبطّأ الكتابة وبياكل مساحة — متعملش index لكل عمود.
body:
زي الفهرس في آخر الكتاب: بدل ما تقرا الكتاب كله تدوّر على كلمة.
```sql
CREATE INDEX idx_orders_user ON orders(user_id);
EXPLAIN SELECT * FROM orders WHERE user_id = 5;
```

## b-tree | B-Tree | db
ar: شجرة B
aka: btree, b+ tree
short: الشجرة المتوازنة اللي أغلب الداتابيز بتبني بيها الـ indexes.
rel: index, tree
tip: بتدعم البحث بالمساواة والمدى (`BETWEEN`, `>`)، عشان كده هي الافتراضي.
body:
كل node فيها مفاتيح كتير، فالشجرة قصيرة جداً حتى مع ملايين الصفوف.

## normalization | Normalization | db
ar: تطبيع قاعدة البيانات
aka: normal form, 1nf, 2nf, 3nf, denormalization, نورمالايزيشن
short: تقسيم الجداول بحيث المعلومة تتخزن في مكان واحد بس، من غير تكرار.
rel: foreign-key, join
tip: Denormalization (تكرار مقصود) بيتعمل أحياناً عشان سرعة القراءة.
body:
بدل ما تكتب اسم العميل في كل order، تحط `user_id` بس.

## acid | ACID | db
ar: خصائص المعاملات
aka: transaction, transactions, atomicity, commit, rollback, ترانزاكشن
short: ضمانات بتخلّي العمليات على الداتابيز يا تحصل كاملة يا متحصلش خالص.
rel: database, isolation-levels
tip: المثال الكلاسيكي: تحويل فلوس — الخصم والإضافة لازم يحصلوا مع بعض أو ميحصلوش.
body:
- **A**tomicity: كله أو ولا حاجة.
- **C**onsistency: الداتا تفضل صحيحة.
- **I**solation: المعاملات متتداخلش.
- **D**urability: اللي اتحفظ ميضيعش.
```sql
START TRANSACTION;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

## nosql | NoSQL | db
ar: قواعد البيانات غير العلائقية
aka: mongodb, document database, key value, نو اس كيو ال, mongo
short: داتابيز مش مبنية على جداول وعلاقات: documents، key-value، graphs…
rel: database, sql, cap-theorem
tip: MongoDB كويس لما شكل الداتا بيتغيّر كتير، بس الـ joins والمعاملات المعقدة أصعب.
body:
```json
{ "_id": 1, "name": "Saeed", "orders": [{ "total": 50 }] }
```

## n-plus-one | N+1 Query Problem | db
ar: مشكلة N+1
aka: n+1, n plus one, eager loading, lazy loading
short: بتعمل استعلام يجيب لستة، وبعدين استعلام لكل عنصر فيها — فبقوا N+1 استعلام.
rel: join, orm, query-optimization
tip: الحل: eager loading (`with()` في Laravel، `include` في Prisma) أو JOIN واحد.
body:
١٠٠ بوست = ١ استعلام للبوستات + ١٠٠ استعلام للكاتب. الصح: استعلامين بس.

## orm | ORM | backend
ar: ربط الكائنات بالجداول
aka: eloquent, prisma, sequelize, doctrine, اورم
short: مكتبة بتخليك تتعامل مع جداول الداتابيز كأنها objects في الكود بدل ما تكتب SQL.
rel: sql, n-plus-one
tip: الـ ORM مريح، بس اعرف الـ SQL اللي بيطلع منه — غالباً هو سبب البطء.
body:
```php
$posts = Post::with('author')->where('published', true)->get();
```

## query-optimization | Query Optimization | db
ar: تحسين الاستعلامات
aka: slow query, explain, optimize query, استعلام بطيء, الداتابيز بطيئة, بطء
short: تخلي الاستعلام يجيب نفس النتيجة بأقل وقت وموارد.
rel: index, n-plus-one, explain
tip: أول خطوة دايماً: `EXPLAIN`. لو شايف «full table scan» على جدول كبير → index.
body:
حيل: index على أعمدة الـ WHERE والـ JOIN، `SELECT` الأعمدة اللي محتاجها بس، و pagination.

## pagination | Pagination | backend
ar: تقسيم النتائج لصفحات
aka: paging, limit offset, cursor pagination, infinite scroll, صفحات
short: بدل ما تجيب ١٠٠ ألف صف مرة واحدة، تجيبهم صفحة صفحة.
rel: query-optimization, rest-api
tip: OFFSET بيبطّأ في الصفحات البعيدة. الـ cursor pagination (`WHERE id > last_id`) أسرع.
body:
```sql
SELECT * FROM posts WHERE id < 5000 ORDER BY id DESC LIMIT 20;
```

## cache | Cache | backend
ar: التخزين المؤقت
aka: caching, redis, memcached, كاش, ttl, cache invalidation
short: تخزّن نتيجة حاجة تقيلة في مكان سريع عشان المرة الجاية تاخدها على طول.
rel: redis, cdn, memoization
tip: «فيه حاجتين صعبين في البرمجة: cache invalidation وتسمية الحاجات.» — اعرف إمتى تمسح الكاش.
body:
مستويات: المتصفح ← CDN ← سيرفرك (Redis) ← الداتابيز.
**TTL** = الكاش يعيش قد إيه.

## redis | Redis | db
ar: ريديس
aka: ريديس, in-memory database
short: داتابيز key-value في الذاكرة، سريعة جداً — للكاش والـ sessions والطوابير.
rel: cache, queue, session
tip: لأنه في الـ RAM، متعتمدش عليه كمخزن وحيد لداتا مهمة من غير persistence.
body:
```text
SET user:5 "Saeed" EX 3600
GET user:5
```

## message-queue | Message Queue | backend
ar: طابور الرسائل
aka: rabbitmq, kafka, job queue, background jobs, queue worker, طابور المهام
short: بتحط الشغل التقيل في طابور، وworker تاني ينفذه بعدين، فالمستخدم ميستناش.
rel: queue, microservices, redis
tip: إرسال إيميل بعد التسجيل؟ حطه في queue — متخليش المستخدم يستنى SMTP.
body:
أمثلة: **RabbitMQ**، **Kafka**، **Laravel Queues**، **BullMQ**.

## middleware | Middleware | backend
ar: الوسيط
aka: middlewares, ميدل وير
short: كود بيقعد في النص بين الطلب والرد: يفحص، يعدّل، أو يوقف الطلب.
rel: authentication, express, http
tip: أمثلة كلاسيكية: التحقق من تسجيل الدخول، logging، CORS، rate limiting.
body:
```javascript
app.use((req, res, next) => {
  if (!req.user) return res.status(401).end();
  next();
});
```

## express | Express.js | backend
ar: إكسبريس
aka: expressjs, اكسبريس
short: أشهر framework بسيط لبناء سيرفرات و APIs بـ Node.js.
rel: node-js, middleware, rest-api
tip: كل حاجة في Express عبارة عن middleware ورا بعض.
body:
```javascript
app.get('/users/:id', async (req, res) => {
  res.json(await db.user(req.params.id));
});
```

## php | PHP | backend
ar: بي إتش بي
aka: بي اتش بي, php8, composer
short: لغة سيرفر مشهورة جداً في الويب — WordPress و Laravel مبنيين بيها.
rel: wordpress, laravel, composer
tip: PHP 8 فيها types، match، named arguments، enums، و JIT — مش PHP بتاعة زمان.
body:
```php
function total(array $items): float {
    return array_sum(array_map(fn($i) => $i['price'] * $i['qty'], $items));
}
```

## composer | Composer | backend
ar: مدير حزم PHP
aka: composer.json, packagist, autoload, psr-4
short: زي npm بس لـ PHP: بينزّل المكتبات ويعمل autoload للكلاسات.
rel: php, npm
tip: `composer.lock` زي `package-lock.json` — ارفعه في مشاريع التطبيقات.
body:
`composer require guzzlehttp/guzzle` وبعدين `require 'vendor/autoload.php';`.

## laravel | Laravel | backend
ar: لارافيل
aka: لارافيل, eloquent, artisan, blade
short: أشهر framework لـ PHP: routing، ORM (Eloquent)، queues، auth، وكله جاهز.
rel: php, orm, mvc, middleware
tip: قبل ما تكتب حاجة من الصفر في Laravel، غالباً فيه artisan command أو package جاهز.
body:
```php
Route::get('/posts/{post}', fn (Post $post) => view('post', compact('post')));
```

## wordpress | WordPress | backend
ar: ووردبريس
aka: wp, ووردبريس, وردبريس
short: أشهر CMS في العالم — أكتر من ٤٠٪ من المواقع، مبني بـ PHP و MySQL.
rel: hooks-wp, php, plugin
tip: متعدلش في ملفات الـ core ولا ثيم جاهز مباشرة — استخدم child theme أو plugin.
body:
بيتكون من: **Core** + **Themes** (الشكل) + **Plugins** (المزايا)، وكله بيتكلم مع بعض بالـ hooks.

## hooks-wp | WordPress Hooks | backend
ar: خطافات ووردبريس
aka: actions, filters, add_action, add_filter, do_action, apply_filters
short: نقط في كود WordPress تقدر تشبك فيها كودك: Actions تعمل حاجة، Filters تعدّل قيمة.
rel: wordpress, plugin
tip: الفرق: الـ filter لازم يرجّع قيمة، الـ action لأ.
body:
```php
add_action('init', function () { register_post_type('book', ['public' => true]); });
add_filter('the_title', fn ($t) => '📌 ' . $t);
```

## plugin | Plugin | backend
ar: إضافة
aka: plugins, extension, بلجن, اضافة
short: حتة كود بتضيف ميزة لبرنامج من غير ما تعدّل في الأصل.
rel: wordpress, hooks-wp
tip: كل plugin زيادة في WordPress = كود زيادة بيتحمّل — اختار بعناية.
body:
في WordPress: فولدر في `wp-content/plugins` فيه ملف PHP عليه header بالاسم.

## woocommerce | WooCommerce | backend
ar: ووكومرس
aka: woo, ووكومرس
short: أشهر plugin متجر إلكتروني لـ WordPress: منتجات، سلة، دفع، شحن.
rel: wordpress, hooks-wp
tip: معظم تخصيصات Woo بتتعمل بالـ hooks والـ template overrides في الثيم.
body:
المنتجات بتتخزن كـ custom post type اسمه `product`.

## python | Python | backend
ar: بايثون
aka: بايثون, py, pip
short: لغة سهلة القراءة جداً — للسكريبتات، الباك إند، الداتا، والـ AI.
rel: django, virtualenv
tip: المسافات في بايثون جزء من الكود (indentation)، مش للشكل بس.
body:
```python
users = [u for u in users if u["active"]]
print(f"عدد النشطين: {len(users)}")
```

## virtualenv | Virtual Environment | backend
ar: البيئة الافتراضية
aka: venv, virtualenv, pip install, requirements.txt
short: فولدر معزول لكل مشروع بايثون بمكتباته ونسخه، عشان المشاريع متخبطش في بعض.
rel: python, npm
tip: `pip freeze > requirements.txt` بيحفظ النسخ، و `pip install -r requirements.txt` بيرجّعها.
body:
```bash
python -m venv .venv
source .venv/bin/activate
```

## django | Django / FastAPI | backend
ar: جانجو وفاست اي بي اي
aka: django, fastapi, flask, جانجو
short: frameworks بايثون للويب: Django متكامل بكل حاجة، FastAPI سريع ومخصوص للـ APIs.
rel: python, rest-api, orm
tip: FastAPI بيطلّع documentation للـ API لوحده (Swagger) من الـ type hints.
body:
```python
@app.get("/users/{id}")
async def user(id: int):
    return {"id": id}
```

## mvc | MVC | arch
ar: النموذج والعرض والمتحكم
aka: model view controller, ام في سي
short: تقسيم الكود ٣ أجزاء: Model (الداتا)، View (الشكل)، Controller (اللي بيربطهم).
rel: laravel, separation-of-concerns
tip: الـ Controller لازم يبقى رفيع — المنطق التقيل مكانه service أو الـ model.
body:
الطلب ← Controller ← يكلم Model ← يرجّع View.

## cron | Cron Job | devops
ar: مهمة مجدولة
aka: cron, crontab, scheduler, wp-cron, مهام مجدولة, كرون
short: مهمة بتشتغل لوحدها في أوقات محددة (كل ساعة، كل يوم ٣ الفجر…).
rel: message-queue
tip: صيغة crontab: دقيقة ساعة يوم شهر يوم-الأسبوع. `0 3 * * *` = كل يوم ٣ الفجر.
body:
wp-cron في WordPress مش cron حقيقي — بيشتغل لما حد يزور الموقع.

## env-vars | Environment Variables | devops
ar: متغيرات البيئة
aka: .env, env, environment variable, secrets, متغيرات البيئة
short: إعدادات وأسرار (مفاتيح API، باسوردات الداتابيز) بره الكود.
rel: twelve-factor, security
tip: ملف `.env` عمره ما يترفع على git — حطه في `.gitignore`.
body:
```javascript
const key = process.env.API_KEY;
```

## logging | Logging | devops
ar: تسجيل الأحداث
aka: logs, log, monitoring, observability, لوج
short: إن تطبيقك يكتب اللي بيحصل (أخطاء، طلبات) عشان تعرف تحقق لما حاجة تبوظ.
rel: monitoring
tip: متكتبش باسوردات ولا توكنز في الـ logs أبداً.
body:
مستويات: `debug` ← `info` ← `warn` ← `error`.
