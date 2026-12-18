# OOP + Design + Architecture + DevOps + Git + AI + الكارير

## oop | OOP | oop
ar: البرمجة كائنية التوجه
aka: object oriented programming, object oriented, objects, او او بي
short: طريقة تنظّم بيها الكود في objects، كل واحد فيه بيانات (properties) وسلوك (methods).
rel: class, encapsulation, inheritance, polymorphism, abstraction
tip: الأعمدة الأربعة: Encapsulation, Abstraction, Inheritance, Polymorphism.
body:
بدل متغيرات ودوال متبعترة، `Car` فيها `speed` و `drive()`.

## class | Class | oop
ar: صنف / قالب
aka: classes, object, instance, constructor, كلاس
short: قالب بنعمل منه objects — زي الفورمة اللي بتطلع منها كيكات.
rel: oop, prototype, interface
tip: الـ class هو الوصفة، والـ object (instance) هو الكيكة نفسها.
body:
```javascript
class User {
  constructor(name) { this.name = name; }
  hi() { return `أهلاً ${this.name}`; }
}
const u = new User('Saeed');
```

## encapsulation | Encapsulation | oop
ar: التغليف
aka: private, public, protected, access modifiers, اخفاء البيانات
short: تخبّي التفاصيل الداخلية للـ object وتسمح بالتعامل معاه من باب محدد بس.
rel: oop, abstraction
tip: مثال: الرصيد في حساب بنكي private، ومينفعش يتغيّر غير من `deposit()` و `withdraw()`.
body:
```javascript
class Account {
  #balance = 0;
  deposit(x) { if (x > 0) this.#balance += x; }
  get balance() { return this.#balance; }
}
```

## inheritance | Inheritance | oop
ar: الوراثة
aka: extends, subclass, parent class, وراثة
short: class بياخد خصائص ودوال class تاني ويزود عليها.
rel: oop, composition, polymorphism
tip: «Composition over inheritance»: الوراثة العميقة بتعمل كود هش — فضّل التركيب.
body:
```javascript
class Admin extends User {
  ban(u) { /* ... */ }
}
```

## polymorphism | Polymorphism | oop
ar: تعدد الأشكال
aka: overriding, overloading, بوليمورفيزم
short: نفس الدالة بتتصرف بشكل مختلف حسب نوع الـ object.
rel: inheritance, interface, oop
tip: `shape.area()` — الدايرة والمربع كل واحد يحسبها بطريقته، والكود اللي بيناديها مش فارق معاه.
body:
Overriding: الابن يكتب نسخته من دالة الأب. Overloading: نفس الاسم بمدخلات مختلفة (مش موجود في JS).

## abstraction | Abstraction | oop
ar: التجريد
aka: abstract class, abstract, تجريد
short: تظهر «إيه» اللي الحاجة بتعمله وتخبّي «إزاي».
rel: encapsulation, interface
tip: الفرق عن Encapsulation: Abstraction عن التصميم (إيه اللي يبان)، Encapsulation عن الحماية (مين يلمس).
body:
إنت بتسوق العربية بالدركسيون والفرامل، من غير ما تعرف الموتور شغال إزاي.

## interface | Interface | oop
ar: الواجهة / العقد
aka: interfaces, contract, implements, انترفيس
short: عقد بيقول الـ class لازم يكون فيه دوال إيه، من غير ما يقول هتتنفذ إزاي.
rel: abstraction, polymorphism, dependency-injection
tip: «برمج على الـ interface مش على التنفيذ» — عشان تقدر تبدّل التنفيذ بسهولة (وتعمل mock في التست).
body:
```php
interface PaymentGateway { public function charge(int $amount): bool; }
class Paymob implements PaymentGateway { /* ... */ }
```

## composition | Composition | oop
ar: التركيب
aka: composition over inheritance, has-a
short: تبني object من objects أصغر (has-a) بدل ما يورث منهم (is-a).
rel: inheritance, dependency-injection
tip: العربية «عندها» موتور (composition)، مش «هي» موتور (inheritance).
body:
أمرن: تقدر تبدّل الموتور من غير ما تكسر العربية.

## solid | SOLID | oop
ar: مبادئ SOLID
aka: solid principles, سوليد, single responsibility, open closed, liskov, interface segregation, dependency inversion
short: ٥ مبادئ بتخلي كود الـ OOP سهل التعديل والاختبار.
rel: oop, dependency-injection, clean-code
tip: لو هتحفظ واحد بس: Single Responsibility — كل class ليه سبب واحد يتغيّر عشانه.
body:
- **S** Single Responsibility: مسؤولية واحدة.
- **O** Open/Closed: مفتوح للإضافة، مقفول للتعديل.
- **L** Liskov: الابن يقدر يحل محل الأب من غير ما حاجة تبوظ.
- **I** Interface Segregation: interfaces صغيرة أحسن من واحدة ضخمة.
- **D** Dependency Inversion: اعتمد على abstractions مش تفاصيل.

## dependency-injection | Dependency Injection | oop
ar: حقن الاعتماديات
aka: di, ioc, inversion of control, service container, دي اي
short: بدل ما الـ class يعمل الحاجات اللي محتاجها بنفسه، بتديهاله من بره.
rel: solid, interface, unit-test
tip: فايدتها الأكبر: التست — تقدر تدي mock بدل الداتابيز الحقيقية.
body:
```php
class OrderService {
    public function __construct(private PaymentGateway $pay) {}
}
```

## design-patterns | Design Patterns | patterns
ar: أنماط التصميم
aka: patterns, gof, ديزاين باترنز
short: حلول مجرّبة ومتسمّية لمشاكل تصميم بتتكرر.
rel: singleton, factory, observer, strategy, adapter
tip: متحطش pattern عشان «شكله حلو» — لو المشكلة مش موجودة، الـ pattern تعقيد زيادة.
body:
٣ عائلات: **Creational** (إزاي تعمل objects)، **Structural** (إزاي تركّبهم)، **Behavioral** (إزاي يتكلموا).

## singleton | Singleton | patterns
ar: النسخة الوحيدة
aka: سينجلتون
short: class ليه نسخة واحدة بس في البرنامج كله.
rel: design-patterns, dependency-injection
tip: مشهور في الإنترفيو بس بيتقال عليه anti-pattern أحياناً لأنه global state وصعب في التست.
body:
مثال: اتصال الداتابيز أو الـ logger.

## factory | Factory | patterns
ar: المصنع
aka: factory method, factory pattern, فاكتوري
short: دالة أو class مسؤول يعمل objects، فالكود اللي بيستخدمها مش محتاج يعرف أنهي class بالظبط.
rel: design-patterns, polymorphism
tip: لو عندك `if (type === 'x') new X() else if…` متكرر في كذا مكان → حطه في factory.
body:
```javascript
const makeNotifier = (kind) => ({ sms: SmsNotifier, mail: MailNotifier })[kind];
```

## observer | Observer | patterns
ar: المراقب
aka: pub sub, pubsub, event emitter, events, listener, subscribe, اوبزرفر
short: object بيبلّغ كل المشتركين فيه أول ما حاجة تتغيّر.
rel: design-patterns, event-loop
tip: الـ `addEventListener` في المتصفح والـ hooks في WordPress تطبيقات للفكرة دي.
body:
زي قناة يوتيوب: تعمل subscribe، وأي فيديو جديد يوصلك.

## strategy | Strategy | patterns
ar: الاستراتيجية
aka: strategy pattern, ستراتيجي
short: تحط كل طريقة لعمل حاجة في class لوحدها، وتختار أنهي واحدة وقت التشغيل.
rel: design-patterns, polymorphism, interface
tip: البديل النضيف لـ switch كبير على طرق الدفع أو الشحن.
body:
`ShippingCost` ليها `Aramex`, `Bosta`, `Pickup` — كلهم بنفس الـ interface.

## adapter | Adapter | patterns
ar: المحوّل
aka: adapter pattern, wrapper, ادابتر
short: class بيلف حاجة ليها interface مختلف عشان تشتغل مع كودك.
rel: design-patterns, interface
tip: لما تغيّر مزود SMS، بتكتب adapter جديد بس وباقي الكود زي ما هو.
body:
زي مشترك الكهربا اللي بيحوّل الفيشة.

## repository | Repository Pattern | patterns
ar: نمط المستودع
aka: repository, data access layer, ريبوزيتوري
short: طبقة بتخبّي إزاي الداتا بتتجاب (SQL, API) ورا دوال بسيطة زي `findById`.
rel: orm, dependency-injection, separation-of-concerns
tip: بيسهّل التست وتغيير الداتابيز، بس متعملوش فوق ORM ممتاز من غير سبب.
body:
```php
interface UserRepository { public function find(int $id): ?User; }
```

## clean-code | Clean Code | arch
ar: الكود النضيف
aka: clean code, readable code, كود نظيف, naming
short: كود سهل يتقري ويتفهم ويتعدّل — لغيرك وليك بعد ٦ شهور.
rel: solid, refactoring, dry
tip: الكود بيتقري ١٠ مرات أكتر ما بيتكتب. الأسماء الواضحة أهم من التعليقات.
body:
دوال قصيرة، أسماء بتقول القصد، early return، ومن غير «أرقام سحرية».

## dry | DRY / KISS / YAGNI | arch
ar: مبادئ البساطة
aka: dry, kiss, yagni, don't repeat yourself
short: DRY: متكررش نفسك. KISS: خليها بسيطة. YAGNI: متعملش حاجة مش محتاجها دلوقتي.
rel: clean-code, refactoring
tip: التكرار مرتين مقبول — في المرة التالتة اعمل abstraction (Rule of Three).
body:
الـ abstraction الغلط أسوأ من التكرار.

## refactoring | Refactoring | arch
ar: إعادة الهيكلة
aka: refactor, ريفاكتور, ريفاكتورنج
short: تحسين شكل الكود من جوه من غير ما تغيّر هو بيعمل إيه.
rel: clean-code, unit-test, technical-debt
tip: ريفاكتور من غير tests = مقامرة. اكتب test الأول، وبعدين حسّن.
body:
خطوات صغيرة: غيّر اسم ← طلّع دالة ← شيل تكرار ← شغّل التست.

## technical-debt | Technical Debt | arch
ar: الدين التقني
aka: tech debt, دين تقني
short: الحلول السريعة اللي بتوفّر وقت النهارده وتكلّفك وقت أكتر بعدين.
rel: refactoring, clean-code
tip: مش كل دين وحش — المهم تكون عارفه ومخطط تسدّه.
body:
زي القرض: بيمشّيك دلوقتي، بس الفوايد بتزيد لو مسدّدتش.

## separation-of-concerns | Separation of Concerns | arch
ar: فصل المسؤوليات
aka: soc, layers, layered architecture
short: كل جزء في الكود مسؤول عن حاجة واحدة: العرض لوحده، المنطق لوحده، الداتا لوحدها.
rel: mvc, solid, clean-architecture
tip: لو الـ SQL مكتوب جوه ملف HTML، دي علامة إن المسؤوليات متلخبطة.
body:
طبقات مشهورة: UI ← Service/Business ← Data.

## clean-architecture | Clean Architecture | arch
ar: المعمارية النظيفة
aka: hexagonal, onion architecture, ports and adapters
short: تصميم بيخلّي منطق البيزنس في النص ومش معتمد على أي framework أو داتابيز.
rel: separation-of-concerns, dependency-injection, solid
tip: القاعدة: الـ dependencies بتشاور لجوه بس — المنطق ميعرفش حاجة عن Laravel ولا MySQL.
body:
تقدر تغيّر الداتابيز أو الـ framework من غير ما تلمس قواعد البيزنس.

## monolith | Monolith vs Microservices | arch
ar: التطبيق الواحد والخدمات المصغّرة
aka: microservices, microservice, monolith, مونوليث, مايكروسيرفس
short: Monolith = تطبيق واحد فيه كل حاجة. Microservices = خدمات صغيرة مستقلة بتكلم بعض.
rel: message-queue, api-gateway, scalability
tip: ابدأ بـ monolith منظّم. الـ microservices بتحل مشاكل فرق كبيرة، وبتجيب مشاكل شبكة وتعقيد.
body:
الـ microservices كل واحدة ليها داتابيز ونشر مستقل، بس الـ debugging والمعاملات بقت أصعب.

## api-gateway | API Gateway | arch
ar: بوابة الـ API
aka: gateway, reverse proxy, nginx, load balancer
short: باب واحد قدام كل الخدمات: بيوجّه الطلبات ويعمل auth و rate limiting.
rel: monolith, rate-limiting, load-balancer
tip: الـ load balancer بيوزّع الطلبات على نسخ كتير من نفس الخدمة.
body:
العميل يكلم `api.site.com` بس، والـ gateway يعرف يوديه فين.

## load-balancer | Load Balancer | arch
ar: موزّع الأحمال
aka: load balancing, round robin, لود بالانسر
short: بيوزّع الطلبات على كذا سيرفر عشان محدش فيهم يتخنق.
rel: scalability, api-gateway
tip: عشان يشتغل صح، السيرفرات لازم تبقى stateless (الـ session في Redis مثلاً مش في السيرفر نفسه).
body:
خوارزميات: Round Robin، Least Connections، IP Hash.

## scalability | Scalability | arch
ar: قابلية التوسّع
aka: scaling, horizontal scaling, vertical scaling, scale up, scale out, توسع
short: قدرة النظام إنه يستحمل ضغط أكتر لما المستخدمين يزيدوا.
rel: load-balancer, cache, database
tip: Vertical = سيرفر أقوى (ليها سقف). Horizontal = سيرفرات أكتر (محتاجة stateless).
body:
أول حاجة بتقع غالباً: الداتابيز. الحلول: cache، indexes، read replicas.

## cap-theorem | CAP Theorem | arch
ar: نظرية CAP
aka: cap, consistency availability partition, eventual consistency
short: في نظام موزّع لما الشبكة تقطع، لازم تختار: الداتا تفضل متطابقة (C) ولا النظام يفضل شغال (A).
rel: nosql, scalability
tip: «Eventual consistency» = الداتا هتتطابق في الآخر، بس مش فوراً — زي عدد اللايكات.
body:
البنوك بتختار Consistency، والسوشيال ميديا غالباً Availability.

## system-design | System Design | arch
ar: تصميم الأنظمة
aka: system design interview, تصميم نظام
short: تصميم نظام كامل (زي تويتر أو URL shortener): الخدمات، الداتابيز، الكاش، والتوسع.
rel: scalability, cache, load-balancer, database
tip: في الإنترفيو: اسأل عن الأرقام الأول (كام مستخدم؟ قراءة أكتر ولا كتابة؟) قبل ما ترسم.
body:
الخطوات: المتطلبات ← تقدير الحجم ← الـ API ← الداتا ← التصميم العالي ← الاختناقات.

## git | Git | git
ar: جيت
aka: جيت, version control, commit, repository, repo, كوميت
short: نظام بيحفظ تاريخ كل تغيير في الكود، وتقدر ترجع لأي نقطة وتشتغل مع ناس تانية.
rel: branch, merge-rebase, pull-request
tip: commit صغير برسالة واضحة أحسن من commit ضخم اسمه «fix».
body:
```bash
git add .
git commit -m "feat: add login page"
git push origin main
```

## branch | Branch | git
ar: فرع
aka: branches, git branch, checkout, switch, برانش
short: خط تطوير منفصل تجرّب فيه من غير ما تبوظ الكود الأساسي.
rel: git, merge-rebase, pull-request
tip: اعمل branch لكل ميزة (feature branch) ومتشتغلش على main مباشرة.
body:
```bash
git switch -c feature/dark-mode
```

## merge-rebase | Merge vs Rebase | git
ar: الدمج وإعادة التأسيس
aka: merge, rebase, conflict, merge conflict, ميرج, ريبيز
short: الاتنين بيجمعوا تغييرات branch في التاني: merge بيعمل commit دمج، rebase بيعيد كتابة التاريخ في خط واحد.
rel: branch, git
tip: متعملش rebase على branch اتعمله push وحد تاني بيشتغل عليه.
body:
الـ **conflict** بيحصل لما اتنين يعدّلوا نفس السطر — git بيوقف ويستناك تختار.

## pull-request | Pull Request | git
ar: طلب الدمج
aka: pr, merge request, code review, mr, بول ريكويست
short: طلب إن تغييراتك تتدمج، والفريق يراجعها الأول.
rel: git, branch, ci-cd
tip: PR صغير (أقل من ٤٠٠ سطر) بيتراجع أسرع وأحسن.
body:
اكتب في الوصف: عملت إيه، ليه، وإزاي يتجرّب.

## ci-cd | CI/CD | devops
ar: التكامل والنشر المستمر
aka: ci, cd, continuous integration, continuous deployment, github actions, pipeline
short: كل push بيشغّل tests وبناء تلقائي (CI)، ولو كله تمام بيتنشر لوحده (CD).
rel: git, unit-test, docker
tip: الفايدة الأكبر: تكتشف الكود البايظ في دقايق بدل ما العميل يكتشفه.
body:
أدوات: **GitHub Actions**، GitLab CI، و Vercel بيعمل CD لوحده مع كل push.

## docker | Docker | devops
ar: دوكر
aka: container, containers, dockerfile, image, دوكر, كونتينر
short: بيقفل تطبيقك مع كل اللي محتاجه في container يشتغل بنفس الشكل على أي جهاز.
rel: kubernetes, ci-cd
tip: نهاية جملة «على جهازي شغال!» — الـ container هو نفس البيئة في كل حتة.
body:
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "server.js"]
```
الـ **image** هي الوصفة، والـ **container** هو النسخة الشغالة.

## kubernetes | Kubernetes | devops
ar: كوبرنيتس
aka: k8s, كوبرنيتس, pods, orchestration
short: بيدير containers كتير: يشغّلهم، يكبّرهم، ويرجّعهم لو وقعوا.
rel: docker, scalability
tip: لمشروع صغير K8s تعقيد زيادة — Docker Compose أو PaaS كفاية.
body:
بتقوله «عايز ٣ نسخ شغالة»، وهو يتصرف.

## cloud | Cloud Computing | devops
ar: الحوسبة السحابية
aka: aws, gcp, azure, iaas, paas, saas, serverless, كلاود
short: تأجير سيرفرات وخدمات على النت بدل ما تشتري أجهزة.
rel: docker, serverless, scalability
tip: IaaS = سيرفر خام. PaaS = ارفع كودك وبس (Vercel). SaaS = برنامج جاهز (Gmail).
body:
ادفع على قد استخدامك، وكبّر أو صغّر في دقايق.

## serverless | Serverless | devops
ar: بدون سيرفر
aka: lambda, functions, edge functions, سيرفرلس
short: بتكتب دوال، والمنصة تشغّلها لما تتطلب — من غير ما تدير سيرفر.
rel: cloud, cold-start
tip: «cold start» = أول طلب بعد فترة سكون بيتأخر شوية لأن الدالة بتصحى.
body:
Vercel Functions و AWS Lambda أمثلة.

## unit-test | Unit Test | testing
ar: اختبار الوحدة
aka: unit tests, testing, jest, phpunit, vitest, tests, اختبارات
short: اختبار صغير بيتأكد إن دالة أو جزء واحد شغال صح لوحده.
rel: tdd, integration-test, dependency-injection
tip: هرم الاختبارات: unit كتير تحت، integration أقل، و e2e قليل فوق.
body:
```javascript
test('adds', () => { expect(add(2, 3)).toBe(5); });
```

## integration-test | Integration & E2E Tests | testing
ar: اختبارات التكامل والنهاية للنهاية
aka: e2e, end to end, integration tests, playwright, cypress
short: Integration يختبر أجزاء مع بعض (API + DB). E2E يختبر التطبيق كله زي المستخدم.
rel: unit-test, ci-cd
tip: E2E بطيئة وهشة — خليها للمسارات المهمة بس (تسجيل، دفع).
body:
أدوات E2E: Playwright، Cypress.

## tdd | TDD | testing
ar: التطوير المدفوع بالاختبار
aka: test driven development, red green refactor
short: تكتب الـ test الأول (يفشل)، وبعدين الكود اللي يخليه ينجح، وبعدين تحسّن.
rel: unit-test, refactoring
tip: الدورة: Red ← Green ← Refactor.
body:
بيجبرك تفكر في «المفروض يعمل إيه» قبل «هعمله إزاي».

## mock | Mock | testing
ar: البديل الوهمي
aka: mocks, stub, fake, mocking, ماك
short: نسخة مزيفة من حاجة خارجية (API، داتابيز) بتستخدمها في التست.
rel: unit-test, dependency-injection
tip: متعملش mock لكل حاجة — كتير قوي معناه إنك بتختبر الـ mocks مش الكود.
body:
بدل ما التست يكلم بوابة الدفع الحقيقية، بتديله واحدة بترجّع «نجح» على طول.

## llm | LLM | ai
ar: نموذج اللغة الكبير
aka: large language model, chatgpt, gemini, claude, ال ال ام, نموذج لغوي
short: نموذج AI اتدرّب على كمية نصوص ضخمة، وبيتوقع الكلمة الجاية عشان يكتب ردود.
rel: token, prompt-engineering, rag
tip: الـ LLM ممكن «يهلوس» — يقول حاجة غلط بثقة. راجع أي معلومة مهمة.
body:
Gemini (اللي هامش بيستخدمه) واحد منهم.

## token | Token | ai
ar: الوحدة النصية
aka: tokens, context window, توكن
short: حتة من النص (كلمة أو جزء منها) — الـ LLM بيقرا ويكتب بالتوكنز وبتتحسب الفلوس بيها.
rel: llm, prompt-engineering
tip: العربي بياخد توكنز أكتر من الإنجليزي لنفس المعنى.
body:
الـ **context window** = أقصى عدد توكنز النموذج يقدر يشوفه مرة واحدة.

## prompt-engineering | Prompt Engineering | ai
ar: هندسة الأوامر
aka: prompt, prompts, system prompt, برومبت
short: إزاي تكتب طلبك للـ AI بحيث يطلّع أحسن نتيجة.
rel: llm, token, rag
tip: اديله دور، سياق، مثال، وشكل الإجابة اللي عايزه — كأنك بتكلم زميل جديد.
body:
الـ **system prompt** = تعليمات ثابتة للشخصية والقواعد (زي شخصية هامش).

## rag | RAG | ai
ar: التوليد المعزز بالاسترجاع
aka: retrieval augmented generation, embeddings, vector database, راج
short: قبل ما الـ AI يرد، بتدوّر في مستنداتك وتديله الأجزاء المناسبة عشان يجاوب منها.
rel: llm, embedding, prompt-engineering
tip: بيقلل الهلوسة جداً لأن الإجابة مبنية على مصادر حقيقية.
body:
النص بيتحوّل لـ **embeddings** (أرقام بتمثّل المعنى) وبيتخزن في vector database.

## embedding | Embedding | ai
ar: التضمين الرقمي
aka: embeddings, vectors, vector, امبيدنج
short: تحويل نص (أو صورة) لمصفوفة أرقام بحيث المعاني القريبة أرقامها قريبة.
rel: rag, llm
tip: البحث بالـ embeddings بيلاقي «سيارة» لما تدوّر على «عربية» — بحث بالمعنى مش بالحروف.
body:
بنقيس القرب بـ cosine similarity.

## agile | Agile / Scrum | career
ar: المنهجية المرنة
aka: scrum, sprint, standup, kanban, اجايل, سكرم
short: طريقة شغل بتقسّم المشروع لدورات قصيرة (sprints) وتسلّم حاجة شغالة كل دورة.
rel: technical-debt
tip: اجتماعات Scrum: Planning، Daily Standup، Review، Retrospective.
body:
بدل ما تخطط سنة وتسلّم مرة، بتسلّم كل أسبوعين وتتعلم من الفيدباك.

## code-review | Code Review | career
ar: مراجعة الكود
aka: review, كود ريفيو, peer review
short: زميل يقرا كودك قبل ما يتدمج: يلاقي bugs، يقترح أحسن، وينقل معرفة.
rel: pull-request, clean-code
tip: علّق على الكود مش على الشخص، واقترح بدل ما تأمر.
body:
اسأل: الكود صح؟ مقروء؟ متغطّي بتستات؟ في ثغرة أمان؟

## star-method | STAR Method | career
ar: طريقة STAR
aka: star, behavioral interview, سؤال سلوكي
short: طريقة تجاوب بيها أسئلة الإنترفيو السلوكية: الموقف، المهمة، اللي عملته، النتيجة.
rel: system-design
tip: النتيجة بأرقام أقوى بكتير: «قللت وقت التحميل ٤٠٪» أحسن من «حسّنت الأداء».
body:
- **S**ituation: كان فيه إيه.
- **T**ask: كان مطلوب منك إيه.
- **A**ction: إنت عملت إيه بالظبط.
- **R**esult: النتيجة.

## debugging | Debugging | basics
ar: تصحيح الأخطاء
aka: debug, bug, bugs, breakpoint, ديباج, باج
short: إنك تلاقي سبب المشكلة في الكود وتصلحها.
rel: logging, unit-test, stack-overflow
tip: اقرا رسالة الخطأ للآخر الأول — نص المشاكل الحل مكتوب فيها.
body:
الخطوات: كرّر المشكلة ← ضيّق المكان (breakpoints / logs) ← افهم السبب ← صلّح ← اكتب test يمنع رجوعها.

## regex | Regular Expression | basics
ar: التعبير النمطي
aka: regex, regexp, regular expressions, ريجيكس
short: نمط بتدوّر بيه على نصوص أو تتأكد من شكلها (إيميل، رقم تليفون).
rel: string, sanitization
tip: regex معقد = صعب يتقري. حط تعليق جنبه أو قسّمه.
body:
```javascript
/^01[0125]\d{8}$/.test('01022596130'); // رقم موبايل مصري
```

## concurrency | Concurrency vs Parallelism | basics
ar: التزامن والتوازي
aka: parallelism, threads, thread, process, multithreading, race condition, deadlock
short: Concurrency = تتعامل مع كذا حاجة بالتبادل. Parallelism = تنفّذ كذا حاجة في نفس اللحظة.
rel: event-loop, async-await
tip: الـ Process ليه ذاكرة لوحده، والـ Threads بيتشاركوا ذاكرة نفس الـ process — وده سبب الـ race conditions.
body:
**Race condition**: اتنين بيعدّلوا نفس الداتا في نفس الوقت والنتيجة حسب مين سبق.
**Deadlock**: كل واحد ماسك حاجة ومستني التاني يسيب.

## idempotency | Idempotency | backend
ar: ثبات النتيجة عند التكرار
aka: idempotent, idempotency key
short: العملية لو اتنفذت مرة أو عشرة، النتيجة واحدة.
rel: http-methods, rest-api
tip: مهمة جداً في الدفع والـ webhooks — الشبكة ممكن تبعت نفس الطلب مرتين.
body:
الحل المشهور: `Idempotency-Key` في الطلب، وتخزّن النتيجة بيه.

## webhook | Webhook | backend
ar: الويب هوك
aka: webhooks, callback url, ويب هوك
short: سيرفر تاني بيبعتلك طلب HTTP أول ما حاجة تحصل عنده (زي دفع نجح).
rel: api, idempotency, rest-api
tip: اتحقق من التوقيع (signature) في كل webhook — أي حد ممكن يبعت طلب على الـ URL بتاعك.
body:
بدل ما تسأل بوابة الدفع كل دقيقة «الدفع تم؟»، هي تقولك.

## senior-developer | Junior → Mid → Senior | career
ar: مستويات المبرمج
aka: senior, junior, mid level, سينيور, جونيور, ابقى سينيور, الترقية, career growth
short: الفرق مش في عدد السنين — الـ Senior بيحل مشاكل غامضة لوحده، وبيرفع مستوى اللي حواليه.
rel: system-design, code-review, clean-code, technical-debt
tip: سؤال «إنت Senior ليه؟» جاوبه بقصة: مشكلة غامضة، قرار تقني بالـ trade-offs، والأثر على الفريق.
body:
- **Junior**: بينفّذ مهام واضحة ومحتاج توجيه.
- **Mid**: بيسلّم features كاملة لوحده.
- **Senior**: بيقسّم المشاكل الكبيرة، بيختار بين حلول بالـ trade-offs، بيراجع ويعلّم، وبيفكر في الصيانة والأمان والأداء.
خطوات عملية: ادخل في الـ system design، اقرا كود ناس أشطر منك، اكتب docs، وخد ownership لحاجة كاملة.

## learning-path | How to Learn Programming | career
ar: ازاي تتعلم صح
aka: roadmap, رودماب, اتعلم برمجة, ابدأ منين, learning, التعلم
short: اتعلم بالبناء: مشروع صغير حقيقي بيعلّمك أكتر من ١٠ كورسات.
rel: senior-developer, debugging, git
tip: قاعدة ٢٠/٨٠: ٢٠٪ تتفرج/تقرا، ٨٠٪ تكتب كود بإيدك.
body:
- اختار مسار واحد (فرونت، باك، موبايل) وخلّص أساسياته.
- كل مفهوم جديد ← جرّبه في مشروع صغير ← اشرحه لحد (أو اكتبه كارت في هامش).
- راجع بالـ spaced repetition عشان متنساش.
