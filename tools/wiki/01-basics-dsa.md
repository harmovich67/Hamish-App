# موسوعة هامش — أساسيات + Data Structures & Algorithms
# الصيغة: "## id | Term | cat" وبعدها ar/aka/short/rel/tip وبعدين body لحد المصطلح اللي بعده.

## variable | Variable | basics
ar: متغيّر
aka: variables, متغير, متغيرات
short: اسم بنحطه على مكان في الذاكرة عشان نخزّن فيه قيمة ونرجعلها.
rel: scope, data-type, constant
tip: اسم المتغير الكويس بيوفّر عليك تعليق. `userAge` أحسن من `x`.
body:
تخيّله **علبة عليها ورقة باسمها**: تحط فيها قيمة، وتغيّرها بعدين.
في JS عندك `let` (تتغير) و `const` (متتغيرش إعادة الإسناد بتاعها). ابعد عن `var`.
```javascript
let count = 0;
count = count + 1;
const name = 'Saeed';
```

## constant | Constant | basics
ar: ثابت
aka: const, constants, ثوابت
short: قيمة بتتحدد مرة واحدة ومش بتتغير طول البرنامج.
rel: variable, immutability
tip: `const` في JS بيمنع إعادة الإسناد بس — الـ object نفسه لسه ممكن يتعدّل جواه.
body:
استخدم الثوابت للأرقام السحرية: بدل `if (age > 18)` اكتب `if (age > MIN_AGE)`.
```javascript
const MIN_AGE = 18;
const user = { name: 'a' };
user.name = 'b'; // مسموح!
```

## data-type | Data Type | basics
ar: نوع البيانات
aka: data types, types, type, أنواع البيانات
short: نوع القيمة (رقم، نص، boolean…) واللي بيحدد إنت تقدر تعمل بيها إيه.
rel: variable, type-coercion, typescript
tip: في JS الأنواع الأساسية (primitives): string, number, bigint, boolean, undefined, null, symbol.
body:
النوع بيقول للغة تتعامل مع القيمة إزاي: `5 + 5 = 10` بس `'5' + '5' = '55'`.
اللغات **static** (Java, TS) بتعرف النوع وقت الكتابة، و **dynamic** (JS, Python) وقت التشغيل.

## function | Function | basics
ar: دالة
aka: functions, method, دالة, دوال, فانكشن
short: حتة كود ليها اسم، بتاخد مدخلات وترجّع نتيجة، وتقدر تستخدمها كذا مرة.
rel: pure-function, closure, recursion, callback
tip: الدالة الكويسة بتعمل حاجة واحدة بس (Single Responsibility).
body:
بدل ما تكرر نفس الكود ٥ مرات، حطه في دالة وناديها.
```javascript
function area(w, h) {
  return w * h;
}
area(3, 4); // 12
```

## pure-function | Pure Function | basics
ar: دالة نقية
aka: pure functions, side effect, side effects, دالة نقية
short: دالة نفس المدخلات بتدي نفس النتيجة دايماً، ومن غير ما تغيّر أي حاجة بره منها.
rel: function, immutability, functional-programming
tip: الـ pure functions أسهل حاجة في الدنيا تتعمللها unit test.
body:
أي حاجة بتغيّر الدنيا بره الدالة (تكتب في DB، تعدّل متغير global، تطبع) اسمها **side effect**.
```javascript
// pure
const add = (a, b) => a + b;
// مش pure — بتغيّر حاجة بره
let total = 0;
const addToTotal = (x) => { total += x; };
```

## recursion | Recursion | dsa
ar: الاستدعاء الذاتي
aka: recursive, ريكيرجن, ريكرشن, العودية
short: دالة بتنادي نفسها على مشكلة أصغر لحد ما توصل لحالة بسيطة توقف عندها.
rel: stack-overflow, call-stack, dynamic-programming, tree
tip: أول سؤال تسأله: إيه الـ base case؟ من غيرها الدالة مش هتقف → Stack Overflow.
body:
زي المرايتين قدام بعض: كل مرة الصورة أصغر لحد ما تختفي.
لازم يبقى في **base case** (الحالة اللي بتوقف) و **recursive case** (الخطوة الأصغر).
```javascript
function factorial(n) {
  if (n <= 1) return 1;       // base case
  return n * factorial(n - 1); // recursive case
}
```

## big-o | Big-O Notation | dsa
ar: تعقيد الخوارزمية
aka: big o, big-o, time complexity, complexity, بيج او, التعقيد الزمني
short: طريقة نوصف بيها الكود بيبطّأ قد إيه لما حجم البيانات (n) يكبر.
rel: array, hash-table, binary-search, sorting
tip: الترتيب من الأسرع: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).
body:
مش بنقيس بالثواني، بنقيس **النمو**: لو البيانات اتضاعفت، الوقت هيعمل إيه؟
- `O(1)`: تفتح درج معروف مكانه.
- `O(n)`: تدوّر على اسم في كشف واحد واحد.
- `O(log n)`: تدوّر في القاموس بتفتح من النص.
- `O(n²)`: كل واحد في الفصل يسلّم على كل واحد.

## space-complexity | Space Complexity | dsa
ar: تعقيد الذاكرة
aka: memory complexity, التعقيد المكاني
short: الكود محتاج ذاكرة زيادة قد إيه لما البيانات تكبر.
rel: big-o, recursion
tip: الـ recursion بياخد O(n) ذاكرة على الـ call stack حتى لو مش عامل arrays.
body:
أحياناً بتبدّل وقت بذاكرة: تعمل **cache** فتسرّع الكود بس تاكل RAM أكتر.

## array | Array | dsa
ar: مصفوفة
aka: arrays, list, مصفوفة, مصفوفات, ليست
short: لستة عناصر ورا بعض في الذاكرة، توصل لأي عنصر برقمه (index) في O(1).
rel: linked-list, big-o, hash-table
tip: الإضافة في الآخر سريعة، بس الإضافة في الأول O(n) لأن كل العناصر بتتزق.
body:
زي صف كراسي مترقّمة: تعرف الكرسي رقم ٥ على طول.
```javascript
const nums = [10, 20, 30];
nums[1];        // 20 — O(1)
nums.push(40);  // O(1)
nums.unshift(5) // O(n)
```

## linked-list | Linked List | dsa
ar: قائمة مترابطة
aka: linked lists, لينكد ليست
short: عناصر كل واحد فيها بيشاور على اللي بعده، مش جنب بعض في الذاكرة.
rel: array, stack, queue
tip: الإضافة والحذف في الأول O(1)، بس الوصول لعنصر في النص O(n).
body:
زي قطر: كل عربية ماسكة في اللي بعدها. عشان توصل للعربية العاشرة لازم تعدّي على التسعة.

## stack | Stack | dsa
ar: مكدّس
aka: stacks, LIFO, ستاك, المكدس
short: هيكل بيانات آخر حاجة تدخل هي أول حاجة تطلع (LIFO).
rel: queue, call-stack, recursion
tip: أمثلة: Undo في المحرر، زرار Back في المتصفح، فحص الأقواس المتوازنة.
body:
زي رصّة الأطباق: بتحط فوق وبتشيل من فوق.
```javascript
const s = [];
s.push(1); s.push(2);
s.pop(); // 2
```

## queue | Queue | dsa
ar: طابور
aka: queues, FIFO, كيو, طابور
short: هيكل بيانات أول حاجة تدخل هي أول حاجة تطلع (FIFO).
rel: stack, message-queue, bfs
tip: الـ BFS في الـ graphs بيستخدم queue، والـ DFS بيستخدم stack.
body:
زي طابور العيش: اللي جه الأول ياخد الأول.
في الباك إند الـ queues بتستخدم عشان تأجّل شغل تقيل (إيميلات، معالجة صور).

## hash-table | Hash Table | dsa
ar: جدول التجزئة
aka: hash map, hashmap, map, dictionary, object, هاش ماب, قاموس
short: بتخزّن key → value وتوصل لأي قيمة بالـ key في O(1) في المتوسط.
rel: hashing, big-o, array
tip: أكتر حيلة بتحوّل حل O(n²) لـ O(n) في الإنترفيو: خزّن اللي شفته في hash map.
body:
الـ key بيعدّي على **hash function** بتحوّله لرقم خانة، فتروح للخانة على طول.
لما مفتاحين ييجوا في نفس الخانة اسمها **collision**.
```javascript
const seen = new Map();
seen.set('saeed', 1);
seen.get('saeed'); // 1
```

## set | Set | dsa
ar: مجموعة
aka: sets, ست
short: مجموعة قيم مفيهاش تكرار، والسؤال «موجود ولا لأ؟» فيها O(1).
rel: hash-table, array
tip: أسرع طريقة تشيل التكرار من array: `[...new Set(arr)]`.
body:
```javascript
const s = new Set([1, 2, 2, 3]);
s.has(2); // true
s.size;   // 3
```

## tree | Tree | dsa
ar: شجرة
aka: trees, binary tree, bst, binary search tree, شجرة, تري
short: عناصر متوصلة زي شجرة العيلة: جذر وتحته أولاد، وكل ابن ممكن يبقى ليه أولاد.
rel: recursion, graph, dom, b-tree
tip: في الـ BST: الشمال أصغر واليمين أكبر، فالبحث O(log n) لو الشجرة متوازنة.
body:
أمثلة من حواليك: الـ **DOM**، فولدرات الكمبيوتر، تعليقات الردود على بعض.
أشهر طرق اللف: **in-order / pre-order / post-order** (DFS) و **level-order** (BFS).

## graph | Graph | dsa
ar: مخطط / شبكة
aka: graphs, جراف, bfs, dfs, nodes, edges
short: نقط (nodes) متوصلة بخطوط (edges) — زي خريطة طرق أو أصحاب فيسبوك.
rel: tree, queue, stack
tip: BFS بيلاقي أقصر طريق في graph من غير أوزان. DFS كويس للـ cycles والـ paths.
body:
ممكن يبقى **directed** (متابعة على تويتر) أو **undirected** (صداقة فيسبوك)، وممكن يبقى للخطوط أوزان (مسافة).

## binary-search | Binary Search | dsa
ar: البحث الثنائي
aka: بحث ثنائي, باينري سيرش
short: بتدوّر في لستة **مترتبة** بإنك تقسمها نصين كل مرة، فبتاخد O(log n).
rel: big-o, sorting, array
tip: شرطها الأساسي إن الداتا تبقى مترتبة. مليون عنصر = حوالي ٢٠ خطوة بس.
body:
زي لعبة «خمّن الرقم من ١ لـ ١٠٠»: تقول ٥٠، يقولك أكبر، تقول ٧٥…
```javascript
function search(arr, x) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === x) return mid;
    arr[mid] < x ? (lo = mid + 1) : (hi = mid - 1);
  }
  return -1;
}
```

## sorting | Sorting | dsa
ar: الترتيب
aka: sort, sorting algorithms, merge sort, quick sort, bubble sort, خوارزميات الترتيب
short: ترتيب عناصر بنظام معيّن؛ أحسن الخوارزميات العامة بتاخد O(n log n).
rel: big-o, binary-search, divide-and-conquer
tip: `arr.sort()` في JS بيرتّب كنصوص! للأرقام لازم `arr.sort((a, b) => a - b)`.
body:
- **Bubble sort**: O(n²) — للشرح بس.
- **Merge sort**: O(n log n) دايماً، ومستقر (stable).
- **Quick sort**: O(n log n) في المتوسط وسريع جداً عملياً.

## two-pointers | Two Pointers | dsa
ar: المؤشرين
aka: two pointer, مؤشرين
short: تكنيك بتمشي فيه بمؤشرين على نفس الـ array (من الطرفين أو بسرعتين) عشان توفّر لفّة.
rel: sliding-window, array, big-o
tip: مشهور في: palindrome، اتنين مجموعهم X في array مترتب، شيل التكرار in-place.
body:
```javascript
const isPal = (s) => {
  let i = 0, j = s.length - 1;
  while (i < j) if (s[i++] !== s[j--]) return false;
  return true;
};
```

## sliding-window | Sliding Window | dsa
ar: النافذة المتحركة
aka: نافذة منزلقة, سلايدنج ويندو
short: بتحرّك «شبّاك» على الداتا وتحدّث النتيجة بدل ما تحسب كل جزء من الأول.
rel: two-pointers, big-o
tip: لو السؤال فيه «أطول/أقصر subarray أو substring بشرط كذا» → فكّر sliding window.
body:
بدل ما تجمع كل ٣ عناصر من الأول (O(n·k))، تطرح اللي خرج من الشباك وتزوّد اللي دخل (O(n)).

## dynamic-programming | Dynamic Programming | dsa
ar: البرمجة الديناميكية
aka: dp, memoization, tabulation, داينامك بروجرامنج, ميموايزيشن
short: بتحل المشكلة بإنك تحل مشاكل أصغر متكررة مرة واحدة وتخزّن نتيجتها.
rel: recursion, memoization, big-o
tip: علامتين للـ DP: مشاكل فرعية متكررة (overlapping) + الحل الأحسن مبني من حلول أصغر.
body:
فيبوناتشي بالـ recursion العادي O(2ⁿ). لو خزّنت كل نتيجة (memoization) تبقى O(n).
```javascript
const memo = {};
function fib(n) {
  if (n < 2) return n;
  return memo[n] ??= fib(n - 1) + fib(n - 2);
}
```

## memoization | Memoization | dsa
ar: حفظ النتائج
aka: memoize, ميموايز, useMemo
short: تخزّن نتيجة دالة لمدخلات معيّنة عشان لو اتنادت تاني بنفس المدخلات ترجّعها على طول.
rel: dynamic-programming, cache, pure-function
tip: تنفع بس مع الـ pure functions — لو الدالة بتعتمد على حاجة بره، النتيجة المخزنة هتبقى غلط.
body:
هي نوع من الـ **cache** بس على مستوى الدالة. في React عندك `useMemo` و `React.memo` بنفس الفكرة.

## divide-and-conquer | Divide and Conquer | dsa
ar: فرّق تسد
aka: فرق تسد
short: تقسّم المشكلة لأجزاء أصغر، تحل كل جزء، وتجمّع الحلول.
rel: recursion, sorting, binary-search
tip: Merge sort و Binary search أشهر مثالين عليها.
body:
زي إنك تنضّف شقة: كل أوضة لوحدها بدل ما تتوه في الشقة كلها.

## greedy | Greedy Algorithm | dsa
ar: الخوارزمية الجشعة
aka: greedy algorithms, جريدي
short: كل خطوة بتاخد أحسن اختيار قدامك دلوقتي، على أمل إن ده يوصّلك للأحسن في الآخر.
rel: dynamic-programming
tip: سريعة وبسيطة، بس مش دايماً صح — لازم تتأكد إن الاختيار المحلي بيوصل للحل الأمثل.
body:
مثال: الفكّة بأقل عدد عملات (مع العملات العادية): تبدأ بأكبر فئة.

## call-stack | Call Stack | basics
ar: مكدس الاستدعاءات
aka: كول ستاك, stack trace
short: المكان اللي اللغة بتسجّل فيه الدوال اللي شغالة دلوقتي، مين نادى مين.
rel: stack, recursion, stack-overflow, event-loop
tip: الـ stack trace في رسالة الخطأ بيتقرا من فوق لتحت: فوق هو المكان اللي الخطأ حصل فيه.
body:
كل ما تنادي دالة بتتحط فوق، ولما تخلص بتتشال. JS عندها call stack واحد (single-threaded).

## stack-overflow | Stack Overflow | basics
ar: فيضان المكدس
aka: stackoverflow, maximum call stack size exceeded
short: خطأ بيحصل لما الدوال تنادي بعض لدرجة إن الـ call stack يتملي — غالباً recursion من غير نهاية.
rel: recursion, call-stack
tip: في JS بيظهر كـ `RangeError: Maximum call stack size exceeded`.
body:
الحل: اتأكد من الـ base case، أو حوّل الـ recursion لـ loop.

## time-complexity-cases | Best, Average, Worst Case | dsa
ar: أحسن ومتوسط وأسوأ حالة
aka: worst case, best case, average case, أسوأ حالة
short: نفس الخوارزمية ممكن تبقى أسرع أو أبطأ حسب الداتا، فبنوصف كل حالة لوحدها.
rel: big-o, sorting
tip: Quick sort متوسطه O(n log n) بس أسوأ حالة O(n²) لو اختيار الـ pivot وحش.
body:
في الإنترفيو لو قالوا Big-O من غير ما يحددوا، يقصدوا غالباً **الأسوأ**.

## heap | Heap | dsa
ar: كومة
aka: priority queue, min heap, max heap, هيب
short: شجرة مرتبة بحيث أصغر (أو أكبر) عنصر دايماً فوق — تجيبه في O(1) وتشيله في O(log n).
rel: tree, queue, sorting
tip: سؤال «هات أكبر K عناصر» حله الكلاسيكي min-heap حجمه K.
body:
بتستخدم في **priority queue**: زي الطوارئ في المستشفى، الحالة الأخطر الأول مش اللي جه الأول.

## string | String | basics
ar: نص
aka: strings, سترينج, نصوص
short: سلسلة حروف — نص.
rel: data-type, immutability, unicode
tip: الـ strings في JS و Python immutable: أي تعديل بيعمل string جديد.
body:
```javascript
const s = 'هامش';
s.length;          // 4
`أهلاً ${s}`;     // template literal
```

## boolean | Boolean | basics
ar: منطقي (صح/غلط)
aka: bool, true, false, truthy, falsy
short: نوع ليه قيمتين بس: true أو false.
rel: data-type, type-coercion
tip: في JS القيم falsy: false, 0, '', null, undefined, NaN — أي حاجة غيرهم truthy (حتى `[]` و `{}`).
body:
```javascript
if ([]) console.log('array فاضي truthy!');
```

## loop | Loop | basics
ar: حلقة تكرار
aka: loops, for, while, for loop, حلقة, لوب
short: كود بيتكرر لحد ما شرط معيّن يتحقق.
rel: recursion, big-o, array
tip: loop جوه loop على نفس الداتا = O(n²) غالباً — أول حاجة تدوّر عليها لما الكود يبطأ.
body:
```javascript
for (const n of [1, 2, 3]) console.log(n);
let i = 0;
while (i < 3) i++;
```

## bit-manipulation | Bit Manipulation | dsa
ar: التعامل مع البتات
aka: bitwise, bits, xor, بتات
short: عمليات على مستوى الـ 0 و 1 (AND, OR, XOR, shift) — سريعة جداً.
rel: big-o
tip: حيلة مشهورة: `a ^ a = 0`، فالـ XOR لكل العناصر بيطلّع العنصر اللي مش متكرر.
body:
`n & 1` بيقولك الرقم فردي ولا زوجي، و `n >> 1` بيقسمه على ٢.
