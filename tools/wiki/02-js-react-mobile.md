# JavaScript + React + React Native

## closure | Closure | js
ar: الدالة اللي بتفتكر محيطها
aka: closures, كلوجر, كلوزر, كلوشر
short: دالة بتفتكر المتغيرات اللي اتعرفت حواليها حتى بعد ما الدالة اللي عملتها تخلص.
rel: scope, function, hoisting, memoization
tip: سؤال إنترفيو كلاسيكي: `for (var i…) setTimeout(() => log(i))` بيطبع آخر قيمة. الحل `let`.
body:
زي شنطة ضهر: الدالة بتطلع شايلة معاها المتغيرات اللي كانت حواليها.
بنستخدمه في الـ counters، الـ private state، والـ factories.
```javascript
function counter() {
  let n = 0;
  return () => ++n;
}
const next = counter();
next(); // 1
next(); // 2
```

## scope | Scope | js
ar: نطاق المتغير
aka: lexical scope, block scope, global scope, سكوب, النطاق
short: المنطقة في الكود اللي المتغير يبقى «شايفها» ومتاح فيها.
rel: closure, hoisting, variable
tip: `let` و `const` نطاقهم الـ block `{}`، أما `var` نطاقه الدالة كلها.
body:
JS بتدوّر على المتغير من جوه لبره (**scope chain**): الـ block ← الدالة ← الـ global.
```javascript
if (true) { let a = 1; var b = 2; }
// a مش موجود هنا، b موجود
```

## hoisting | Hoisting | js
ar: الرفع
aka: هويستنج, temporal dead zone, tdz
short: JS بترفع تعريفات الدوال والمتغيرات لأول الـ scope قبل التنفيذ.
rel: scope, variable
tip: `var` بيترفع بقيمة `undefined`، و `let/const` بيترفعوا بس في «Temporal Dead Zone» — استخدامهم قبل السطر = Error.
body:
```javascript
hello(); // شغالة — function declaration بتترفع كاملة
function hello() {}

console.log(x); // undefined
var x = 5;
```

## this-keyword | this | js
ar: الكلمة this
aka: this keyword, bind, call, apply, ذيس
short: بتشاور على الـ object اللي الدالة اتنادت عليه — وقيمتها بتتحدد وقت النداء مش وقت الكتابة.
rel: arrow-function, prototype, class
tip: الـ arrow function معندهاش `this` خاص بيها — بتاخده من المكان اللي اتكتبت فيه.
body:
```javascript
const user = {
  name: 'Saeed',
  hi() { return this.name; },
};
user.hi();          // 'Saeed'
const f = user.hi;
f();                // undefined — اتفصلت عن الـ object
```

## arrow-function | Arrow Function | js
ar: الدالة السهم
aka: arrow functions, =>, ارو فانكشن
short: طريقة مختصرة تكتب بيها دالة `() => {}`، ومعندهاش `this` ولا `arguments` خاصين بيها.
rel: this-keyword, function, callback
tip: متستخدمهاش كـ method في object لو محتاج `this` يشاور على الـ object.
body:
```javascript
const double = (x) => x * 2;
[1, 2, 3].map((x) => x * 2);
```

## callback | Callback | js
ar: دالة راجعة
aka: callbacks, كول باك, callback hell
short: دالة بتبعتها لدالة تانية عشان تتنادى بعدين (لما حاجة تخلص).
rel: promise, async-await, event-loop
tip: callbacks جوه callbacks جوه callbacks اسمها «callback hell» — والحل Promises و async/await.
body:
```javascript
setTimeout(() => console.log('بعد ثانية'), 1000);
[3, 1, 2].sort((a, b) => a - b);
```

## promise | Promise | js
ar: وعد
aka: promises, بروميس, then, catch, Promise.all
short: Object بيمثّل نتيجة هتيجي بعدين: يا إما تنجح (resolve) يا تفشل (reject).
rel: async-await, callback, event-loop
tip: `Promise.all` بيفشل كله لو واحد فشل، و `Promise.allSettled` بيستنى الكل ويقولك مين نجح ومين لأ.
body:
زي إيصال الدليفري: لسه الأكل موصلش، بس معاك وعد إنه هييجي أو هيتلغي.
```javascript
fetch('/api/user')
  .then((r) => r.json())
  .then((u) => console.log(u))
  .catch((e) => console.error(e));
```

## async-await | async / await | js
ar: الانتظار غير المتزامن
aka: async, await, اسينك, اويت, asynchronous
short: طريقة تكتب بيها كود Promises كأنه كود عادي سطر ورا سطر.
rel: promise, event-loop, callback
tip: `await` جوه loop بيخلّي الطلبات ورا بعض. لو مش معتمدين على بعض استخدم `await Promise.all([...])`.
body:
```javascript
async function load() {
  try {
    const r = await fetch('/api/user');
    return await r.json();
  } catch (e) {
    console.error('فشل', e);
  }
}
```

## event-loop | Event Loop | js
ar: حلقة الأحداث
aka: ايفنت لوب, microtask, macrotask, task queue
short: الآلية اللي بتخلّي JS (اللي شغالة thread واحد) تعمل شغل async من غير ما تقف.
rel: call-stack, promise, async-await, callback
tip: الـ microtasks (Promises) بتخلص كلها قبل أي macrotask (setTimeout). فـ `Promise.then` بيطبع قبل `setTimeout(0)`.
body:
الـ call stack لما يفضى، الـ event loop بياخد أول حاجة مستنية في الطابور ويشغّلها.
```javascript
setTimeout(() => console.log('3'), 0);
Promise.resolve().then(() => console.log('2'));
console.log('1');
// 1 2 3
```

## prototype | Prototype | js
ar: النموذج الأولي
aka: prototypes, prototype chain, بروتوتايب, __proto__
short: كل object في JS ليه «أب» بيورث منه الخصائص والدوال — ده الـ prototype.
rel: class, inheritance, this-keyword
tip: الـ `class` في JS مجرد شكل أحلى للـ prototypes — مش نظام وراثة جديد.
body:
لما تطلب `arr.map` ومش لاقيه في الـ array نفسه، JS بتدوّر في `Array.prototype`.

## type-coercion | Type Coercion | js
ar: التحويل التلقائي للأنواع
aka: coercion, == vs ===, triple equals, double equals
short: JS بتحوّل الأنواع لوحدها في بعض العمليات — وده مصدر bugs كتير.
rel: data-type, boolean
tip: استخدم `===` دايماً. `0 == ''` بترجع true، و `0 === ''` بترجع false.
body:
```javascript
'5' - 2;   // 3
'5' + 2;   // '52'
null == undefined;  // true
null === undefined; // false
```

## destructuring | Destructuring | js
ar: التفكيك
aka: spread, rest, ..., ديستركشرنج, spread operator
short: طريقة تطلّع قيم من array أو object في متغيرات بسطر واحد.
rel: immutability
tip: `...` في التعريف اسمها rest (بتجمّع)، وفي الاستخدام اسمها spread (بتفرد).
body:
```javascript
const { name, age = 20 } = user;
const [first, ...rest] = [1, 2, 3];
const copy = { ...user, age: 30 };
```

## immutability | Immutability | js
ar: عدم القابلية للتغيير
aka: immutable, mutable, mutation, ثبات البيانات
short: بدل ما تعدّل الداتا الأصلية، تعمل نسخة جديدة بالتعديل.
rel: pure-function, react-state, destructuring
tip: React بيعرف إن الـ state اتغيّر بمقارنة المرجع (reference) — لو عدّلت نفس الـ object مش هيعمل re-render.
body:
```javascript
// غلط في React
state.items.push(x);
// صح
setItems([...items, x]);
```

## shallow-deep-copy | Shallow vs Deep Copy | js
ar: النسخ السطحي والعميق
aka: deep copy, shallow copy, structuredClone, نسخة عميقة
short: النسخ السطحي بينسخ أول طبقة بس، والعميق بينسخ كل اللي جوه.
rel: immutability, destructuring
tip: `{...obj}` نسخة سطحية. للنسخة العميقة استخدم `structuredClone(obj)`.
body:
```javascript
const a = { user: { name: 'x' } };
const b = { ...a };
b.user.name = 'y'; // a اتغيّر كمان!
```

## debounce | Debounce | js
ar: التأجيل لحد ما يهدى
aka: debouncing, throttle, throttling, ديباونس
short: تأخّر تنفيذ دالة لحد ما المستخدم يبطّل يكرر الحدث لفترة.
rel: callback, performance
tip: Debounce للبحث وانت بتكتب، Throttle للـ scroll (مرة كل X ms).
body:
لو بتبعت طلب بحث مع كل حرف، هتبعت ١٠ طلبات لكلمة واحدة. الـ debounce يستنى ٣٠٠ms بعد آخر حرف.
```javascript
function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
```

## typescript | TypeScript | js
ar: تايب سكريبت
aka: ts, تايبسكريبت, types
short: JavaScript + أنواع (types) بتتفحص وقت الكتابة، فبتمسك أخطاء كتير قبل التشغيل.
rel: data-type, interface
tip: TS مش بيشتغل في المتصفح — بيتحوّل لـ JS عادي، والأنواع بتختفي.
body:
```ts
function greet(name: string): string {
  return `أهلاً ${name}`;
}
greet(5); // Error وقت الكتابة
```

## dom | DOM | web
ar: شجرة عناصر الصفحة
aka: document object model, دوم
short: تمثيل صفحة الـ HTML كشجرة objects تقدر JS تقراها وتعدّلها.
rel: tree, virtual-dom, react
tip: التعديل المباشر في الـ DOM تقيل — عشان كده React بيجمّع التغييرات.
body:
```javascript
document.querySelector('#title').textContent = 'هامش';
```

## react | React | react
ar: رياكت
aka: react.js, reactjs, رياكت
short: مكتبة JS لبناء واجهات من components، والواجهة بتتحدث لوحدها لما الـ state يتغيّر.
rel: component, react-state, props, hooks, virtual-dom
tip: الفكرة الأساسية: UI = f(state). إنت بتوصف الشكل، و React يتصرف في التحديث.
body:
بتكتب **components** صغيرة وتركّبها في بعض زي الليجو.

## component | Component | react
ar: مكوّن
aka: components, كومبوننت, مكون
short: حتة واجهة مستقلة ليها شكلها ومنطقها، وتقدر تستخدمها كذا مرة.
rel: react, props, react-state
tip: لو الـ component بقى أكتر من ~200 سطر، غالباً لازم يتقسم.
body:
```jsx
function Badge({ label }) {
  return <span className="badge">{label}</span>;
}
```

## props | Props | react
ar: الخصائص
aka: properties, بروبس, prop drilling
short: البيانات اللي الـ component الأب بيبعتها للابن — للقراءة بس.
rel: component, react-state, context
tip: «prop drilling» = إنك تعدّي prop في ٥ طبقات. الحل: Context أو state management.
body:
```jsx
<Badge label="جديد" />
```

## react-state | State | react
ar: الحالة
aka: state, useState, ستيت, setState
short: بيانات جوه الـ component لما تتغيّر الواجهة بتترسم من جديد.
rel: hooks, props, immutability
tip: `setCount(count + 1)` مرتين ورا بعض هتزود ١ بس. استخدم `setCount((c) => c + 1)`.
body:
```jsx
const [count, setCount] = useState(0);
<button onClick={() => setCount((c) => c + 1)}>{count}</button>
```

## hooks | Hooks | react
ar: الخطافات
aka: hook, هوكس, useEffect, useRef, useMemo, useCallback, custom hook
short: دوال بتبدأ بـ use بتدي الـ function component قدرات (state, effects, refs…).
rel: react-state, use-effect, memoization
tip: قاعدتين: ناديها في أول الـ component بس، ومتحطهاش جوه if أو loop.
body:
- `useState`: حالة.
- `useEffect`: side effects بعد الرسم.
- `useRef`: قيمة بتعيش من غير re-render.
- `useMemo/useCallback`: تخزين نتيجة/دالة.

## use-effect | useEffect | react
ar: هوك التأثيرات
aka: useeffect, side effects, dependency array, cleanup
short: بيشغّل كود بعد ما الـ component يترسم — لطلبات الشبكة، الاشتراكات، التايمرز.
rel: hooks, react-state
tip: الـ cleanup اللي بترجعه بيمنع memory leaks. ومصفوفة الـ dependencies الفاضية `[]` = مرة واحدة.
body:
```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, []);
```

## virtual-dom | Virtual DOM | react
ar: الـ DOM الافتراضي
aka: vdom, reconciliation, diffing, فيرشوال دوم
short: نسخة خفيفة من الـ DOM في الذاكرة، React بيقارنها بالقديمة ويحدّث الفرق بس.
rel: dom, react, key-prop
tip: عملية المقارنة اسمها reconciliation، والـ `key` في اللستات بيساعدها تعرف مين اتحرك.
body:
بدل ما يرسم الصفحة كلها، بيعرف إن زرار واحد بس اللي اتغيّر.

## key-prop | key | react
ar: مفتاح العنصر في القائمة
aka: keys, key prop, list key
short: قيمة مميزة لكل عنصر في لستة عشان React يعرف مين اتضاف أو اتشال أو اتحرك.
rel: virtual-dom, react
tip: متستخدمش الـ index كـ key لو اللستة بتترتب أو بيتمسح منها — استخدم id ثابت.
body:
```jsx
{users.map((u) => <Row key={u.id} user={u} />)}
```

## context | Context API | react
ar: السياق المشترك
aka: react context, useContext, كونتكست
short: طريقة تشارك بيانات (theme, user) مع components كتير من غير ما تعدّيها props.
rel: props, react-state, state-management
tip: أي تغيير في قيمة الـ Context بيعمل re-render لكل اللي بيستخدمه — متحطش فيه حاجة بتتغير كل ثانية.
body:
مناسب للحاجات اللي التطبيق كله محتاجها: اللغة، الثيم، المستخدم الحالي.

## state-management | State Management | react
ar: إدارة الحالة
aka: redux, zustand, global state, ريدكس
short: تنظيم البيانات اللي أجزاء كتير في التطبيق محتاجاها ومين يقدر يغيّرها.
rel: context, react-state
tip: مش كل state محتاج يبقى global. ابدأ local وارفعه لما تحتاج.
body:
أدوات مشهورة: **Redux Toolkit**، **Zustand**، **Jotai**، ولبيانات السيرفر **TanStack Query**.

## ssr | SSR | react
ar: الرسم على السيرفر
aka: server side rendering, ssg, csr, isr, next.js, nextjs, نكست
short: السيرفر بيبني الـ HTML ويبعته جاهز بدل ما المتصفح يبنيه بـ JS.
rel: react, seo, hydration
tip: CSR = المتصفح يبني. SSR = السيرفر يبني مع كل طلب. SSG = يتبني مرة وقت الـ build.
body:
فايدته: أول ظهور أسرع، و SEO أحسن. **Next.js** أشهر framework بيعمله مع React.

## hydration | Hydration | react
ar: إحياء الصفحة
aka: hydrate, هيدريشن, hydration mismatch
short: لما React ياخد HTML جاهز من السيرفر ويركّب عليه الـ events والـ state عشان يبقى تفاعلي.
rel: ssr, react
tip: «hydration mismatch» بيحصل لما السيرفر والمتصفح يرسموا حاجة مختلفة (زي `Date.now()`).
body:
الصفحة بتبان بسرعة، وبعدين «تصحى» لما الـ JS يحمّل.

## react-native | React Native | mobile
ar: رياكت نيتف
aka: rn, رياكت نيتف, react-native
short: تكتب تطبيقات موبايل حقيقية (Native) بـ React و JS لأندرويد و iOS من نفس الكود.
rel: expo, react, component
tip: مفيش HTML: بدل `div` عندك `View`، وبدل `p` عندك `Text`، والـ styles بـ JS.
body:
الواجهة بتترسم بعناصر النظام الحقيقية، مش WebView.

## expo | Expo | mobile
ar: إكسبو
aka: eas, expo go, اكسبو, eas build
short: منصة وأدوات فوق React Native بتسهّل التطوير والبناء والنشر.
rel: react-native, ci-cd
tip: EAS Build بيبني الـ APK على سيرفرات Expo — مش محتاج Android Studio على جهازك.
body:
فيها مكتبات جاهزة (كاميرا، إشعارات، ملفات) و **Expo Router** للتنقّل بالملفات.

## flexbox | Flexbox | web
ar: الصناديق المرنة
aka: flex, فليكس, justify-content, align-items
short: نظام CSS لترتيب العناصر في صف أو عمود وتوزيع المسافات بينهم.
rel: css-grid, responsive
tip: `justify-content` على المحور الأساسي، و `align-items` على المحور العمودي عليه.
body:
```css
.row { display: flex; gap: 8px; justify-content: space-between; align-items: center; }
```
في React Native كل `View` هو flex افتراضياً بـ `column`.

## css-grid | CSS Grid | web
ar: الشبكة
aka: grid, جريد
short: نظام CSS لترتيب العناصر في صفوف وأعمدة مع بعض (بعدين).
rel: flexbox, responsive
tip: Flexbox لبُعد واحد (صف أو عمود)، Grid لبُعدين.
body:
```css
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
```

## responsive | Responsive Design | web
ar: التصميم المتجاوب
aka: media query, media queries, mobile first, ريسبونسف
short: الصفحة تتظبط لوحدها على أي حجم شاشة.
rel: flexbox, css-grid
tip: ابدأ بالموبايل (mobile-first) وزوّد للشاشات الكبيرة بـ `min-width`.
body:
```css
@media (min-width: 768px) { .side { display: block; } }
```

## npm | npm | js
ar: مدير الحزم
aka: package manager, package.json, yarn, pnpm, node_modules, dependencies
short: أداة تنزّل بيها مكتبات JS وتدير نسخها في المشروع.
rel: node-js, semver
tip: `package-lock.json` بيضمن إن كل الناس تنزّل نفس النسخ بالظبط — ارفعه على git.
body:
`dependencies` للي التطبيق محتاجه يشتغل، و `devDependencies` لأدوات التطوير بس.

## semver | Semantic Versioning | js
ar: ترقيم الإصدارات
aka: semver, versioning, ^, ~, major minor patch
short: رقم الإصدار MAJOR.MINOR.PATCH — كل جزء معناه نوع تغيير.
rel: npm
tip: `^1.2.3` يقبل أي 1.x.x، و `~1.2.3` يقبل 1.2.x بس.
body:
- **MAJOR**: تغيير بيكسر القديم.
- **MINOR**: ميزة جديدة من غير كسر.
- **PATCH**: إصلاح bug.

## node-js | Node.js | backend
ar: نود
aka: node, nodejs, نود جي اس
short: بيئة بتشغّل JavaScript بره المتصفح — على السيرفر.
rel: event-loop, npm, express
tip: Node ممتاز في الـ I/O الكتير (APIs, chat)، وضعيف في الحسابات التقيلة اللي بتوقف الـ thread.
body:
مبني على محرك V8 بتاع Chrome، وبيستخدم الـ event loop عشان يخدم آلاف الطلبات بـ thread واحد.

## javascript | JavaScript | js
ar: جافاسكريبت
aka: js, جافاسكريبت, جافا سكريبت, ecmascript, es6
short: لغة الويب: بتشتغل في كل متصفح، وعلى السيرفر بـ Node.js، وفي الموبايل بـ React Native.
rel: typescript, node-js, event-loop, closure, promise
tip: JavaScript مالهاش علاقة بـ Java غير الاسم — حاجة تسويقية من التسعينات.
body:
لغة **dynamic** و **single-threaded** وبتعتمد على الـ event loop في الشغل الـ async.
أهم حاجات تذاكرها للإنترفيو: scope و closures و this و promises و event loop.

## html | HTML | web
ar: لغة ترميز الصفحات
aka: html5, اتش تي ام ال, semantic html, tags
short: الهيكل بتاع صفحة الويب: عناوين، فقرات، صور، روابط، وفورمز.
rel: css, dom, accessibility, seo
tip: استخدم الـ tags بمعناها (semantic): `header`, `nav`, `main`, `button` — بتفرق في الـ SEO وقارئ الشاشة.
body:
HTML = الهيكل، CSS = الشكل، JS = الحركة والتفاعل.
```html
<main>
  <h1>هامش</h1>
  <button type="button">ابدأ</button>
</main>
```

## css | CSS | web
ar: لغة تنسيق الصفحات
aka: css3, سي اس اس, stylesheet, styles, specificity, tailwind
short: اللغة اللي بتحدد شكل الصفحة: ألوان، خطوط، مسافات، وترتيب العناصر.
rel: html, flexbox, css-grid, responsive
tip: الـ specificity: inline > #id > .class > tag. ولو اتساووا، اللي اتكتب آخر هو اللي بيكسب.
body:
```css
.card { padding: 16px; border-radius: 12px; }
.card:hover { box-shadow: 0 4px 12px rgba(0,0,0,.1); }
```
أدوات زي **Tailwind** بتخليك تكتب الـ CSS كـ classes جاهزة.
