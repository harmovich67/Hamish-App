// ملف مولّد من tools/wiki/*.md بـ tools/build-wiki.py — عدّل الـ md وشغّل السكريبت.
export const ENTRIES = [
{
"id": "variable",
"term": "Variable",
"cat": "basics",
"ar": "متغيّر",
"aka": [
"variables",
"متغير",
"متغيرات"
],
"short": "اسم بنحطه على مكان في الذاكرة عشان نخزّن فيه قيمة ونرجعلها.",
"rel": [
"scope",
"data-type",
"constant"
],
"tip": "اسم المتغير الكويس بيوفّر عليك تعليق. `userAge` أحسن من `x`.",
"body": "تخيّله **علبة عليها ورقة باسمها**: تحط فيها قيمة، وتغيّرها بعدين.\nفي JS عندك `let` (تتغير) و `const` (متتغيرش إعادة الإسناد بتاعها). ابعد عن `var`.\n```javascript\nlet count = 0;\ncount = count + 1;\nconst name = 'Saeed';\n```"
},
{
"id": "constant",
"term": "Constant",
"cat": "basics",
"ar": "ثابت",
"aka": [
"const",
"constants",
"ثوابت"
],
"short": "قيمة بتتحدد مرة واحدة ومش بتتغير طول البرنامج.",
"rel": [
"variable",
"immutability"
],
"tip": "`const` في JS بيمنع إعادة الإسناد بس — الـ object نفسه لسه ممكن يتعدّل جواه.",
"body": "استخدم الثوابت للأرقام السحرية: بدل `if (age > 18)` اكتب `if (age > MIN_AGE)`.\n```javascript\nconst MIN_AGE = 18;\nconst user = { name: 'a' };\nuser.name = 'b'; // مسموح!\n```"
},
{
"id": "data-type",
"term": "Data Type",
"cat": "basics",
"ar": "نوع البيانات",
"aka": [
"data types",
"types",
"type",
"أنواع البيانات"
],
"short": "نوع القيمة (رقم، نص، boolean…) واللي بيحدد إنت تقدر تعمل بيها إيه.",
"rel": [
"variable",
"type-coercion",
"typescript"
],
"tip": "في JS الأنواع الأساسية (primitives): string, number, bigint, boolean, undefined, null, symbol.",
"body": "النوع بيقول للغة تتعامل مع القيمة إزاي: `5 + 5 = 10` بس `'5' + '5' = '55'`.\nاللغات **static** (Java, TS) بتعرف النوع وقت الكتابة، و **dynamic** (JS, Python) وقت التشغيل."
},
{
"id": "function",
"term": "Function",
"cat": "basics",
"ar": "دالة",
"aka": [
"functions",
"method",
"دالة",
"دوال",
"فانكشن"
],
"short": "حتة كود ليها اسم، بتاخد مدخلات وترجّع نتيجة، وتقدر تستخدمها كذا مرة.",
"rel": [
"pure-function",
"closure",
"recursion",
"callback"
],
"tip": "الدالة الكويسة بتعمل حاجة واحدة بس (Single Responsibility).",
"body": "بدل ما تكرر نفس الكود ٥ مرات، حطه في دالة وناديها.\n```javascript\nfunction area(w, h) {\n  return w * h;\n}\narea(3, 4); // 12\n```"
},
{
"id": "pure-function",
"term": "Pure Function",
"cat": "basics",
"ar": "دالة نقية",
"aka": [
"pure functions",
"side effect",
"side effects",
"دالة نقية"
],
"short": "دالة نفس المدخلات بتدي نفس النتيجة دايماً، ومن غير ما تغيّر أي حاجة بره منها.",
"rel": [
"function",
"immutability"
],
"tip": "الـ pure functions أسهل حاجة في الدنيا تتعمللها unit test.",
"body": "أي حاجة بتغيّر الدنيا بره الدالة (تكتب في DB، تعدّل متغير global، تطبع) اسمها **side effect**.\n```javascript\n// pure\nconst add = (a, b) => a + b;\n// مش pure — بتغيّر حاجة بره\nlet total = 0;\nconst addToTotal = (x) => { total += x; };\n```"
},
{
"id": "recursion",
"term": "Recursion",
"cat": "dsa",
"ar": "الاستدعاء الذاتي",
"aka": [
"recursive",
"ريكيرجن",
"ريكرشن",
"العودية"
],
"short": "دالة بتنادي نفسها على مشكلة أصغر لحد ما توصل لحالة بسيطة توقف عندها.",
"rel": [
"stack-overflow",
"call-stack",
"dynamic-programming",
"tree"
],
"tip": "أول سؤال تسأله: إيه الـ base case؟ من غيرها الدالة مش هتقف → Stack Overflow.",
"body": "زي المرايتين قدام بعض: كل مرة الصورة أصغر لحد ما تختفي.\nلازم يبقى في **base case** (الحالة اللي بتوقف) و **recursive case** (الخطوة الأصغر).\n```javascript\nfunction factorial(n) {\n  if (n <= 1) return 1;       // base case\n  return n * factorial(n - 1); // recursive case\n}\n```"
},
{
"id": "big-o",
"term": "Big-O Notation",
"cat": "dsa",
"ar": "تعقيد الخوارزمية",
"aka": [
"big o",
"big-o",
"time complexity",
"complexity",
"بيج او",
"التعقيد الزمني"
],
"short": "طريقة نوصف بيها الكود بيبطّأ قد إيه لما حجم البيانات (n) يكبر.",
"rel": [
"array",
"hash-table",
"binary-search",
"sorting"
],
"tip": "الترتيب من الأسرع: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).",
"body": "مش بنقيس بالثواني، بنقيس **النمو**: لو البيانات اتضاعفت، الوقت هيعمل إيه؟\n- `O(1)`: تفتح درج معروف مكانه.\n- `O(n)`: تدوّر على اسم في كشف واحد واحد.\n- `O(log n)`: تدوّر في القاموس بتفتح من النص.\n- `O(n²)`: كل واحد في الفصل يسلّم على كل واحد."
},
{
"id": "space-complexity",
"term": "Space Complexity",
"cat": "dsa",
"ar": "تعقيد الذاكرة",
"aka": [
"memory complexity",
"التعقيد المكاني"
],
"short": "الكود محتاج ذاكرة زيادة قد إيه لما البيانات تكبر.",
"rel": [
"big-o",
"recursion"
],
"tip": "الـ recursion بياخد O(n) ذاكرة على الـ call stack حتى لو مش عامل arrays.",
"body": "أحياناً بتبدّل وقت بذاكرة: تعمل **cache** فتسرّع الكود بس تاكل RAM أكتر."
},
{
"id": "array",
"term": "Array",
"cat": "dsa",
"ar": "مصفوفة",
"aka": [
"arrays",
"list",
"مصفوفة",
"مصفوفات",
"ليست"
],
"short": "لستة عناصر ورا بعض في الذاكرة، توصل لأي عنصر برقمه (index) في O(1).",
"rel": [
"linked-list",
"big-o",
"hash-table"
],
"tip": "الإضافة في الآخر سريعة، بس الإضافة في الأول O(n) لأن كل العناصر بتتزق.",
"body": "زي صف كراسي مترقّمة: تعرف الكرسي رقم ٥ على طول.\n```javascript\nconst nums = [10, 20, 30];\nnums[1];        // 20 — O(1)\nnums.push(40);  // O(1)\nnums.unshift(5) // O(n)\n```"
},
{
"id": "linked-list",
"term": "Linked List",
"cat": "dsa",
"ar": "قائمة مترابطة",
"aka": [
"linked lists",
"لينكد ليست"
],
"short": "عناصر كل واحد فيها بيشاور على اللي بعده، مش جنب بعض في الذاكرة.",
"rel": [
"array",
"stack",
"queue"
],
"tip": "الإضافة والحذف في الأول O(1)، بس الوصول لعنصر في النص O(n).",
"body": "زي قطر: كل عربية ماسكة في اللي بعدها. عشان توصل للعربية العاشرة لازم تعدّي على التسعة."
},
{
"id": "stack",
"term": "Stack",
"cat": "dsa",
"ar": "مكدّس",
"aka": [
"stacks",
"LIFO",
"ستاك",
"المكدس"
],
"short": "هيكل بيانات آخر حاجة تدخل هي أول حاجة تطلع (LIFO).",
"rel": [
"queue",
"call-stack",
"recursion"
],
"tip": "أمثلة: Undo في المحرر، زرار Back في المتصفح، فحص الأقواس المتوازنة.",
"body": "زي رصّة الأطباق: بتحط فوق وبتشيل من فوق.\n```javascript\nconst s = [];\ns.push(1); s.push(2);\ns.pop(); // 2\n```"
},
{
"id": "queue",
"term": "Queue",
"cat": "dsa",
"ar": "طابور",
"aka": [
"queues",
"FIFO",
"كيو",
"طابور"
],
"short": "هيكل بيانات أول حاجة تدخل هي أول حاجة تطلع (FIFO).",
"rel": [
"stack",
"message-queue"
],
"tip": "الـ BFS في الـ graphs بيستخدم queue، والـ DFS بيستخدم stack.",
"body": "زي طابور العيش: اللي جه الأول ياخد الأول.\nفي الباك إند الـ queues بتستخدم عشان تأجّل شغل تقيل (إيميلات، معالجة صور)."
},
{
"id": "hash-table",
"term": "Hash Table",
"cat": "dsa",
"ar": "جدول التجزئة",
"aka": [
"hash map",
"hashmap",
"map",
"dictionary",
"object",
"هاش ماب",
"قاموس"
],
"short": "بتخزّن key → value وتوصل لأي قيمة بالـ key في O(1) في المتوسط.",
"rel": [
"hashing",
"big-o",
"array"
],
"tip": "أكتر حيلة بتحوّل حل O(n²) لـ O(n) في الإنترفيو: خزّن اللي شفته في hash map.",
"body": "الـ key بيعدّي على **hash function** بتحوّله لرقم خانة، فتروح للخانة على طول.\nلما مفتاحين ييجوا في نفس الخانة اسمها **collision**.\n```javascript\nconst seen = new Map();\nseen.set('saeed', 1);\nseen.get('saeed'); // 1\n```"
},
{
"id": "set",
"term": "Set",
"cat": "dsa",
"ar": "مجموعة",
"aka": [
"sets",
"ست"
],
"short": "مجموعة قيم مفيهاش تكرار، والسؤال «موجود ولا لأ؟» فيها O(1).",
"rel": [
"hash-table",
"array"
],
"tip": "أسرع طريقة تشيل التكرار من array: `[...new Set(arr)]`.",
"body": "```javascript\nconst s = new Set([1, 2, 2, 3]);\ns.has(2); // true\ns.size;   // 3\n```"
},
{
"id": "tree",
"term": "Tree",
"cat": "dsa",
"ar": "شجرة",
"aka": [
"trees",
"binary tree",
"bst",
"binary search tree",
"شجرة",
"تري"
],
"short": "عناصر متوصلة زي شجرة العيلة: جذر وتحته أولاد، وكل ابن ممكن يبقى ليه أولاد.",
"rel": [
"recursion",
"graph",
"dom",
"b-tree"
],
"tip": "في الـ BST: الشمال أصغر واليمين أكبر، فالبحث O(log n) لو الشجرة متوازنة.",
"body": "أمثلة من حواليك: الـ **DOM**، فولدرات الكمبيوتر، تعليقات الردود على بعض.\nأشهر طرق اللف: **in-order / pre-order / post-order** (DFS) و **level-order** (BFS)."
},
{
"id": "graph",
"term": "Graph",
"cat": "dsa",
"ar": "مخطط / شبكة",
"aka": [
"graphs",
"جراف",
"bfs",
"dfs",
"nodes",
"edges"
],
"short": "نقط (nodes) متوصلة بخطوط (edges) — زي خريطة طرق أو أصحاب فيسبوك.",
"rel": [
"tree",
"queue",
"stack"
],
"tip": "BFS بيلاقي أقصر طريق في graph من غير أوزان. DFS كويس للـ cycles والـ paths.",
"body": "ممكن يبقى **directed** (متابعة على تويتر) أو **undirected** (صداقة فيسبوك)، وممكن يبقى للخطوط أوزان (مسافة)."
},
{
"id": "binary-search",
"term": "Binary Search",
"cat": "dsa",
"ar": "البحث الثنائي",
"aka": [
"بحث ثنائي",
"باينري سيرش"
],
"short": "بتدوّر في لستة **مترتبة** بإنك تقسمها نصين كل مرة، فبتاخد O(log n).",
"rel": [
"big-o",
"sorting",
"array"
],
"tip": "شرطها الأساسي إن الداتا تبقى مترتبة. مليون عنصر = حوالي ٢٠ خطوة بس.",
"body": "زي لعبة «خمّن الرقم من ١ لـ ١٠٠»: تقول ٥٠، يقولك أكبر، تقول ٧٥…\n```javascript\nfunction search(arr, x) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (arr[mid] === x) return mid;\n    arr[mid] < x ? (lo = mid + 1) : (hi = mid - 1);\n  }\n  return -1;\n}\n```"
},
{
"id": "sorting",
"term": "Sorting",
"cat": "dsa",
"ar": "الترتيب",
"aka": [
"sort",
"sorting algorithms",
"merge sort",
"quick sort",
"bubble sort",
"خوارزميات الترتيب"
],
"short": "ترتيب عناصر بنظام معيّن؛ أحسن الخوارزميات العامة بتاخد O(n log n).",
"rel": [
"big-o",
"binary-search",
"divide-and-conquer"
],
"tip": "`arr.sort()` في JS بيرتّب كنصوص! للأرقام لازم `arr.sort((a, b) => a - b)`.",
"body": "- **Bubble sort**: O(n²) — للشرح بس.\n- **Merge sort**: O(n log n) دايماً، ومستقر (stable).\n- **Quick sort**: O(n log n) في المتوسط وسريع جداً عملياً."
},
{
"id": "two-pointers",
"term": "Two Pointers",
"cat": "dsa",
"ar": "المؤشرين",
"aka": [
"two pointer",
"مؤشرين"
],
"short": "تكنيك بتمشي فيه بمؤشرين على نفس الـ array (من الطرفين أو بسرعتين) عشان توفّر لفّة.",
"rel": [
"sliding-window",
"array",
"big-o"
],
"tip": "مشهور في: palindrome، اتنين مجموعهم X في array مترتب، شيل التكرار in-place.",
"body": "```javascript\nconst isPal = (s) => {\n  let i = 0, j = s.length - 1;\n  while (i < j) if (s[i++] !== s[j--]) return false;\n  return true;\n};\n```"
},
{
"id": "sliding-window",
"term": "Sliding Window",
"cat": "dsa",
"ar": "النافذة المتحركة",
"aka": [
"نافذة منزلقة",
"سلايدنج ويندو"
],
"short": "بتحرّك «شبّاك» على الداتا وتحدّث النتيجة بدل ما تحسب كل جزء من الأول.",
"rel": [
"two-pointers",
"big-o"
],
"tip": "لو السؤال فيه «أطول/أقصر subarray أو substring بشرط كذا» → فكّر sliding window.",
"body": "بدل ما تجمع كل ٣ عناصر من الأول (O(n·k))، تطرح اللي خرج من الشباك وتزوّد اللي دخل (O(n))."
},
{
"id": "dynamic-programming",
"term": "Dynamic Programming",
"cat": "dsa",
"ar": "البرمجة الديناميكية",
"aka": [
"dp",
"memoization",
"tabulation",
"داينامك بروجرامنج",
"ميموايزيشن"
],
"short": "بتحل المشكلة بإنك تحل مشاكل أصغر متكررة مرة واحدة وتخزّن نتيجتها.",
"rel": [
"recursion",
"memoization",
"big-o"
],
"tip": "علامتين للـ DP: مشاكل فرعية متكررة (overlapping) + الحل الأحسن مبني من حلول أصغر.",
"body": "فيبوناتشي بالـ recursion العادي O(2ⁿ). لو خزّنت كل نتيجة (memoization) تبقى O(n).\n```javascript\nconst memo = {};\nfunction fib(n) {\n  if (n < 2) return n;\n  return memo[n] ??= fib(n - 1) + fib(n - 2);\n}\n```"
},
{
"id": "memoization",
"term": "Memoization",
"cat": "dsa",
"ar": "حفظ النتائج",
"aka": [
"memoize",
"ميموايز",
"useMemo"
],
"short": "تخزّن نتيجة دالة لمدخلات معيّنة عشان لو اتنادت تاني بنفس المدخلات ترجّعها على طول.",
"rel": [
"dynamic-programming",
"cache",
"pure-function"
],
"tip": "تنفع بس مع الـ pure functions — لو الدالة بتعتمد على حاجة بره، النتيجة المخزنة هتبقى غلط.",
"body": "هي نوع من الـ **cache** بس على مستوى الدالة. في React عندك `useMemo` و `React.memo` بنفس الفكرة."
},
{
"id": "divide-and-conquer",
"term": "Divide and Conquer",
"cat": "dsa",
"ar": "فرّق تسد",
"aka": [
"فرق تسد"
],
"short": "تقسّم المشكلة لأجزاء أصغر، تحل كل جزء، وتجمّع الحلول.",
"rel": [
"recursion",
"sorting",
"binary-search"
],
"tip": "Merge sort و Binary search أشهر مثالين عليها.",
"body": "زي إنك تنضّف شقة: كل أوضة لوحدها بدل ما تتوه في الشقة كلها."
},
{
"id": "greedy",
"term": "Greedy Algorithm",
"cat": "dsa",
"ar": "الخوارزمية الجشعة",
"aka": [
"greedy algorithms",
"جريدي"
],
"short": "كل خطوة بتاخد أحسن اختيار قدامك دلوقتي، على أمل إن ده يوصّلك للأحسن في الآخر.",
"rel": [
"dynamic-programming"
],
"tip": "سريعة وبسيطة، بس مش دايماً صح — لازم تتأكد إن الاختيار المحلي بيوصل للحل الأمثل.",
"body": "مثال: الفكّة بأقل عدد عملات (مع العملات العادية): تبدأ بأكبر فئة."
},
{
"id": "call-stack",
"term": "Call Stack",
"cat": "basics",
"ar": "مكدس الاستدعاءات",
"aka": [
"كول ستاك",
"stack trace"
],
"short": "المكان اللي اللغة بتسجّل فيه الدوال اللي شغالة دلوقتي، مين نادى مين.",
"rel": [
"stack",
"recursion",
"stack-overflow",
"event-loop"
],
"tip": "الـ stack trace في رسالة الخطأ بيتقرا من فوق لتحت: فوق هو المكان اللي الخطأ حصل فيه.",
"body": "كل ما تنادي دالة بتتحط فوق، ولما تخلص بتتشال. JS عندها call stack واحد (single-threaded)."
},
{
"id": "stack-overflow",
"term": "Stack Overflow",
"cat": "basics",
"ar": "فيضان المكدس",
"aka": [
"stackoverflow",
"maximum call stack size exceeded"
],
"short": "خطأ بيحصل لما الدوال تنادي بعض لدرجة إن الـ call stack يتملي — غالباً recursion من غير نهاية.",
"rel": [
"recursion",
"call-stack"
],
"tip": "في JS بيظهر كـ `RangeError: Maximum call stack size exceeded`.",
"body": "الحل: اتأكد من الـ base case، أو حوّل الـ recursion لـ loop."
},
{
"id": "time-complexity-cases",
"term": "Best, Average, Worst Case",
"cat": "dsa",
"ar": "أحسن ومتوسط وأسوأ حالة",
"aka": [
"worst case",
"best case",
"average case",
"أسوأ حالة"
],
"short": "نفس الخوارزمية ممكن تبقى أسرع أو أبطأ حسب الداتا، فبنوصف كل حالة لوحدها.",
"rel": [
"big-o",
"sorting"
],
"tip": "Quick sort متوسطه O(n log n) بس أسوأ حالة O(n²) لو اختيار الـ pivot وحش.",
"body": "في الإنترفيو لو قالوا Big-O من غير ما يحددوا، يقصدوا غالباً **الأسوأ**."
},
{
"id": "heap",
"term": "Heap",
"cat": "dsa",
"ar": "كومة",
"aka": [
"priority queue",
"min heap",
"max heap",
"هيب"
],
"short": "شجرة مرتبة بحيث أصغر (أو أكبر) عنصر دايماً فوق — تجيبه في O(1) وتشيله في O(log n).",
"rel": [
"tree",
"queue",
"sorting"
],
"tip": "سؤال «هات أكبر K عناصر» حله الكلاسيكي min-heap حجمه K.",
"body": "بتستخدم في **priority queue**: زي الطوارئ في المستشفى، الحالة الأخطر الأول مش اللي جه الأول."
},
{
"id": "string",
"term": "String",
"cat": "basics",
"ar": "نص",
"aka": [
"strings",
"سترينج",
"نصوص"
],
"short": "سلسلة حروف — نص.",
"rel": [
"data-type",
"immutability"
],
"tip": "الـ strings في JS و Python immutable: أي تعديل بيعمل string جديد.",
"body": "```javascript\nconst s = 'هامش';\ns.length;          // 4\n`أهلاً ${s}`;     // template literal\n```"
},
{
"id": "boolean",
"term": "Boolean",
"cat": "basics",
"ar": "منطقي (صح/غلط)",
"aka": [
"bool",
"true",
"false",
"truthy",
"falsy"
],
"short": "نوع ليه قيمتين بس: true أو false.",
"rel": [
"data-type",
"type-coercion"
],
"tip": "في JS القيم falsy: false, 0, '', null, undefined, NaN — أي حاجة غيرهم truthy (حتى `[]` و `{}`).",
"body": "```javascript\nif ([]) console.log('array فاضي truthy!');\n```"
},
{
"id": "loop",
"term": "Loop",
"cat": "basics",
"ar": "حلقة تكرار",
"aka": [
"loops",
"for",
"while",
"for loop",
"حلقة",
"لوب"
],
"short": "كود بيتكرر لحد ما شرط معيّن يتحقق.",
"rel": [
"recursion",
"big-o",
"array"
],
"tip": "loop جوه loop على نفس الداتا = O(n²) غالباً — أول حاجة تدوّر عليها لما الكود يبطأ.",
"body": "```javascript\nfor (const n of [1, 2, 3]) console.log(n);\nlet i = 0;\nwhile (i < 3) i++;\n```"
},
{
"id": "bit-manipulation",
"term": "Bit Manipulation",
"cat": "dsa",
"ar": "التعامل مع البتات",
"aka": [
"bitwise",
"bits",
"xor",
"بتات"
],
"short": "عمليات على مستوى الـ 0 و 1 (AND, OR, XOR, shift) — سريعة جداً.",
"rel": [
"big-o"
],
"tip": "حيلة مشهورة: `a ^ a = 0`، فالـ XOR لكل العناصر بيطلّع العنصر اللي مش متكرر.",
"body": "`n & 1` بيقولك الرقم فردي ولا زوجي، و `n >> 1` بيقسمه على ٢."
},
{
"id": "closure",
"term": "Closure",
"cat": "js",
"ar": "الدالة اللي بتفتكر محيطها",
"aka": [
"closures",
"كلوجر",
"كلوزر",
"كلوشر"
],
"short": "دالة بتفتكر المتغيرات اللي اتعرفت حواليها حتى بعد ما الدالة اللي عملتها تخلص.",
"rel": [
"scope",
"function",
"hoisting",
"memoization"
],
"tip": "سؤال إنترفيو كلاسيكي: `for (var i…) setTimeout(() => log(i))` بيطبع آخر قيمة. الحل `let`.",
"body": "زي شنطة ضهر: الدالة بتطلع شايلة معاها المتغيرات اللي كانت حواليها.\nبنستخدمه في الـ counters، الـ private state، والـ factories.\n```javascript\nfunction counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst next = counter();\nnext(); // 1\nnext(); // 2\n```"
},
{
"id": "scope",
"term": "Scope",
"cat": "js",
"ar": "نطاق المتغير",
"aka": [
"lexical scope",
"block scope",
"global scope",
"سكوب",
"النطاق"
],
"short": "المنطقة في الكود اللي المتغير يبقى «شايفها» ومتاح فيها.",
"rel": [
"closure",
"hoisting",
"variable"
],
"tip": "`let` و `const` نطاقهم الـ block `{}`، أما `var` نطاقه الدالة كلها.",
"body": "JS بتدوّر على المتغير من جوه لبره (**scope chain**): الـ block ← الدالة ← الـ global.\n```javascript\nif (true) { let a = 1; var b = 2; }\n// a مش موجود هنا، b موجود\n```"
},
{
"id": "hoisting",
"term": "Hoisting",
"cat": "js",
"ar": "الرفع",
"aka": [
"هويستنج",
"temporal dead zone",
"tdz"
],
"short": "JS بترفع تعريفات الدوال والمتغيرات لأول الـ scope قبل التنفيذ.",
"rel": [
"scope",
"variable"
],
"tip": "`var` بيترفع بقيمة `undefined`، و `let/const` بيترفعوا بس في «Temporal Dead Zone» — استخدامهم قبل السطر = Error.",
"body": "```javascript\nhello(); // شغالة — function declaration بتترفع كاملة\nfunction hello() {}\n\nconsole.log(x); // undefined\nvar x = 5;\n```"
},
{
"id": "this-keyword",
"term": "this",
"cat": "js",
"ar": "الكلمة this",
"aka": [
"this keyword",
"bind",
"call",
"apply",
"ذيس"
],
"short": "بتشاور على الـ object اللي الدالة اتنادت عليه — وقيمتها بتتحدد وقت النداء مش وقت الكتابة.",
"rel": [
"arrow-function",
"prototype",
"class"
],
"tip": "الـ arrow function معندهاش `this` خاص بيها — بتاخده من المكان اللي اتكتبت فيه.",
"body": "```javascript\nconst user = {\n  name: 'Saeed',\n  hi() { return this.name; },\n};\nuser.hi();          // 'Saeed'\nconst f = user.hi;\nf();                // undefined — اتفصلت عن الـ object\n```"
},
{
"id": "arrow-function",
"term": "Arrow Function",
"cat": "js",
"ar": "الدالة السهم",
"aka": [
"arrow functions",
"=>",
"ارو فانكشن"
],
"short": "طريقة مختصرة تكتب بيها دالة `() => {}`، ومعندهاش `this` ولا `arguments` خاصين بيها.",
"rel": [
"this-keyword",
"function",
"callback"
],
"tip": "متستخدمهاش كـ method في object لو محتاج `this` يشاور على الـ object.",
"body": "```javascript\nconst double = (x) => x * 2;\n[1, 2, 3].map((x) => x * 2);\n```"
},
{
"id": "callback",
"term": "Callback",
"cat": "js",
"ar": "دالة راجعة",
"aka": [
"callbacks",
"كول باك",
"callback hell"
],
"short": "دالة بتبعتها لدالة تانية عشان تتنادى بعدين (لما حاجة تخلص).",
"rel": [
"promise",
"async-await",
"event-loop"
],
"tip": "callbacks جوه callbacks جوه callbacks اسمها «callback hell» — والحل Promises و async/await.",
"body": "```javascript\nsetTimeout(() => console.log('بعد ثانية'), 1000);\n[3, 1, 2].sort((a, b) => a - b);\n```"
},
{
"id": "promise",
"term": "Promise",
"cat": "js",
"ar": "وعد",
"aka": [
"promises",
"بروميس",
"then",
"catch",
"Promise.all"
],
"short": "Object بيمثّل نتيجة هتيجي بعدين: يا إما تنجح (resolve) يا تفشل (reject).",
"rel": [
"async-await",
"callback",
"event-loop"
],
"tip": "`Promise.all` بيفشل كله لو واحد فشل، و `Promise.allSettled` بيستنى الكل ويقولك مين نجح ومين لأ.",
"body": "زي إيصال الدليفري: لسه الأكل موصلش، بس معاك وعد إنه هييجي أو هيتلغي.\n```javascript\nfetch('/api/user')\n  .then((r) => r.json())\n  .then((u) => console.log(u))\n  .catch((e) => console.error(e));\n```"
},
{
"id": "async-await",
"term": "async / await",
"cat": "js",
"ar": "الانتظار غير المتزامن",
"aka": [
"async",
"await",
"اسينك",
"اويت",
"asynchronous"
],
"short": "طريقة تكتب بيها كود Promises كأنه كود عادي سطر ورا سطر.",
"rel": [
"promise",
"event-loop",
"callback"
],
"tip": "`await` جوه loop بيخلّي الطلبات ورا بعض. لو مش معتمدين على بعض استخدم `await Promise.all([...])`.",
"body": "```javascript\nasync function load() {\n  try {\n    const r = await fetch('/api/user');\n    return await r.json();\n  } catch (e) {\n    console.error('فشل', e);\n  }\n}\n```"
},
{
"id": "event-loop",
"term": "Event Loop",
"cat": "js",
"ar": "حلقة الأحداث",
"aka": [
"ايفنت لوب",
"microtask",
"macrotask",
"task queue"
],
"short": "الآلية اللي بتخلّي JS (اللي شغالة thread واحد) تعمل شغل async من غير ما تقف.",
"rel": [
"call-stack",
"promise",
"async-await",
"callback"
],
"tip": "الـ microtasks (Promises) بتخلص كلها قبل أي macrotask (setTimeout). فـ `Promise.then` بيطبع قبل `setTimeout(0)`.",
"body": "الـ call stack لما يفضى، الـ event loop بياخد أول حاجة مستنية في الطابور ويشغّلها.\n```javascript\nsetTimeout(() => console.log('3'), 0);\nPromise.resolve().then(() => console.log('2'));\nconsole.log('1');\n// 1 2 3\n```"
},
{
"id": "prototype",
"term": "Prototype",
"cat": "js",
"ar": "النموذج الأولي",
"aka": [
"prototypes",
"prototype chain",
"بروتوتايب",
"__proto__"
],
"short": "كل object في JS ليه «أب» بيورث منه الخصائص والدوال — ده الـ prototype.",
"rel": [
"class",
"inheritance",
"this-keyword"
],
"tip": "الـ `class` في JS مجرد شكل أحلى للـ prototypes — مش نظام وراثة جديد.",
"body": "لما تطلب `arr.map` ومش لاقيه في الـ array نفسه، JS بتدوّر في `Array.prototype`."
},
{
"id": "type-coercion",
"term": "Type Coercion",
"cat": "js",
"ar": "التحويل التلقائي للأنواع",
"aka": [
"coercion",
"== vs ===",
"triple equals",
"double equals"
],
"short": "JS بتحوّل الأنواع لوحدها في بعض العمليات — وده مصدر bugs كتير.",
"rel": [
"data-type",
"boolean"
],
"tip": "استخدم `===` دايماً. `0 == ''` بترجع true، و `0 === ''` بترجع false.",
"body": "```javascript\n'5' - 2;   // 3\n'5' + 2;   // '52'\nnull == undefined;  // true\nnull === undefined; // false\n```"
},
{
"id": "destructuring",
"term": "Destructuring",
"cat": "js",
"ar": "التفكيك",
"aka": [
"spread",
"rest",
"...",
"ديستركشرنج",
"spread operator"
],
"short": "طريقة تطلّع قيم من array أو object في متغيرات بسطر واحد.",
"rel": [
"immutability"
],
"tip": "`...` في التعريف اسمها rest (بتجمّع)، وفي الاستخدام اسمها spread (بتفرد).",
"body": "```javascript\nconst { name, age = 20 } = user;\nconst [first, ...rest] = [1, 2, 3];\nconst copy = { ...user, age: 30 };\n```"
},
{
"id": "immutability",
"term": "Immutability",
"cat": "js",
"ar": "عدم القابلية للتغيير",
"aka": [
"immutable",
"mutable",
"mutation",
"ثبات البيانات"
],
"short": "بدل ما تعدّل الداتا الأصلية، تعمل نسخة جديدة بالتعديل.",
"rel": [
"pure-function",
"react-state",
"destructuring"
],
"tip": "React بيعرف إن الـ state اتغيّر بمقارنة المرجع (reference) — لو عدّلت نفس الـ object مش هيعمل re-render.",
"body": "```javascript\n// غلط في React\nstate.items.push(x);\n// صح\nsetItems([...items, x]);\n```"
},
{
"id": "shallow-deep-copy",
"term": "Shallow vs Deep Copy",
"cat": "js",
"ar": "النسخ السطحي والعميق",
"aka": [
"deep copy",
"shallow copy",
"structuredClone",
"نسخة عميقة"
],
"short": "النسخ السطحي بينسخ أول طبقة بس، والعميق بينسخ كل اللي جوه.",
"rel": [
"immutability",
"destructuring"
],
"tip": "`{...obj}` نسخة سطحية. للنسخة العميقة استخدم `structuredClone(obj)`.",
"body": "```javascript\nconst a = { user: { name: 'x' } };\nconst b = { ...a };\nb.user.name = 'y'; // a اتغيّر كمان!\n```"
},
{
"id": "debounce",
"term": "Debounce",
"cat": "js",
"ar": "التأجيل لحد ما يهدى",
"aka": [
"debouncing",
"throttle",
"throttling",
"ديباونس"
],
"short": "تأخّر تنفيذ دالة لحد ما المستخدم يبطّل يكرر الحدث لفترة.",
"rel": [
"callback"
],
"tip": "Debounce للبحث وانت بتكتب، Throttle للـ scroll (مرة كل X ms).",
"body": "لو بتبعت طلب بحث مع كل حرف، هتبعت ١٠ طلبات لكلمة واحدة. الـ debounce يستنى ٣٠٠ms بعد آخر حرف.\n```javascript\nfunction debounce(fn, ms) {\n  let t;\n  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };\n}\n```"
},
{
"id": "typescript",
"term": "TypeScript",
"cat": "js",
"ar": "تايب سكريبت",
"aka": [
"ts",
"تايبسكريبت",
"types"
],
"short": "JavaScript + أنواع (types) بتتفحص وقت الكتابة، فبتمسك أخطاء كتير قبل التشغيل.",
"rel": [
"data-type",
"interface"
],
"tip": "TS مش بيشتغل في المتصفح — بيتحوّل لـ JS عادي، والأنواع بتختفي.",
"body": "```ts\nfunction greet(name: string): string {\n  return `أهلاً ${name}`;\n}\ngreet(5); // Error وقت الكتابة\n```"
},
{
"id": "dom",
"term": "DOM",
"cat": "web",
"ar": "شجرة عناصر الصفحة",
"aka": [
"document object model",
"دوم"
],
"short": "تمثيل صفحة الـ HTML كشجرة objects تقدر JS تقراها وتعدّلها.",
"rel": [
"tree",
"virtual-dom",
"react"
],
"tip": "التعديل المباشر في الـ DOM تقيل — عشان كده React بيجمّع التغييرات.",
"body": "```javascript\ndocument.querySelector('#title').textContent = 'هامش';\n```"
},
{
"id": "react",
"term": "React",
"cat": "react",
"ar": "رياكت",
"aka": [
"react.js",
"reactjs",
"رياكت"
],
"short": "مكتبة JS لبناء واجهات من components، والواجهة بتتحدث لوحدها لما الـ state يتغيّر.",
"rel": [
"component",
"react-state",
"props",
"hooks",
"virtual-dom"
],
"tip": "الفكرة الأساسية: UI = f(state). إنت بتوصف الشكل، و React يتصرف في التحديث.",
"body": "بتكتب **components** صغيرة وتركّبها في بعض زي الليجو."
},
{
"id": "component",
"term": "Component",
"cat": "react",
"ar": "مكوّن",
"aka": [
"components",
"كومبوننت",
"مكون"
],
"short": "حتة واجهة مستقلة ليها شكلها ومنطقها، وتقدر تستخدمها كذا مرة.",
"rel": [
"react",
"props",
"react-state"
],
"tip": "لو الـ component بقى أكتر من ~200 سطر، غالباً لازم يتقسم.",
"body": "```jsx\nfunction Badge({ label }) {\n  return <span className=\"badge\">{label}</span>;\n}\n```"
},
{
"id": "props",
"term": "Props",
"cat": "react",
"ar": "الخصائص",
"aka": [
"properties",
"بروبس",
"prop drilling"
],
"short": "البيانات اللي الـ component الأب بيبعتها للابن — للقراءة بس.",
"rel": [
"component",
"react-state",
"context"
],
"tip": "«prop drilling» = إنك تعدّي prop في ٥ طبقات. الحل: Context أو state management.",
"body": "```jsx\n<Badge label=\"جديد\" />\n```"
},
{
"id": "react-state",
"term": "State",
"cat": "react",
"ar": "الحالة",
"aka": [
"state",
"useState",
"ستيت",
"setState"
],
"short": "بيانات جوه الـ component لما تتغيّر الواجهة بتترسم من جديد.",
"rel": [
"hooks",
"props",
"immutability"
],
"tip": "`setCount(count + 1)` مرتين ورا بعض هتزود ١ بس. استخدم `setCount((c) => c + 1)`.",
"body": "```jsx\nconst [count, setCount] = useState(0);\n<button onClick={() => setCount((c) => c + 1)}>{count}</button>\n```"
},
{
"id": "hooks",
"term": "Hooks",
"cat": "react",
"ar": "الخطافات",
"aka": [
"hook",
"هوكس",
"useEffect",
"useRef",
"useMemo",
"useCallback",
"custom hook"
],
"short": "دوال بتبدأ بـ use بتدي الـ function component قدرات (state, effects, refs…).",
"rel": [
"react-state",
"use-effect",
"memoization"
],
"tip": "قاعدتين: ناديها في أول الـ component بس، ومتحطهاش جوه if أو loop.",
"body": "- `useState`: حالة.\n- `useEffect`: side effects بعد الرسم.\n- `useRef`: قيمة بتعيش من غير re-render.\n- `useMemo/useCallback`: تخزين نتيجة/دالة."
},
{
"id": "use-effect",
"term": "useEffect",
"cat": "react",
"ar": "هوك التأثيرات",
"aka": [
"useeffect",
"side effects",
"dependency array",
"cleanup"
],
"short": "بيشغّل كود بعد ما الـ component يترسم — لطلبات الشبكة، الاشتراكات، التايمرز.",
"rel": [
"hooks",
"react-state"
],
"tip": "الـ cleanup اللي بترجعه بيمنع memory leaks. ومصفوفة الـ dependencies الفاضية `[]` = مرة واحدة.",
"body": "```jsx\nuseEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id); // cleanup\n}, []);\n```"
},
{
"id": "virtual-dom",
"term": "Virtual DOM",
"cat": "react",
"ar": "الـ DOM الافتراضي",
"aka": [
"vdom",
"reconciliation",
"diffing",
"فيرشوال دوم"
],
"short": "نسخة خفيفة من الـ DOM في الذاكرة، React بيقارنها بالقديمة ويحدّث الفرق بس.",
"rel": [
"dom",
"react",
"key-prop"
],
"tip": "عملية المقارنة اسمها reconciliation، والـ `key` في اللستات بيساعدها تعرف مين اتحرك.",
"body": "بدل ما يرسم الصفحة كلها، بيعرف إن زرار واحد بس اللي اتغيّر."
},
{
"id": "key-prop",
"term": "key",
"cat": "react",
"ar": "مفتاح العنصر في القائمة",
"aka": [
"keys",
"key prop",
"list key"
],
"short": "قيمة مميزة لكل عنصر في لستة عشان React يعرف مين اتضاف أو اتشال أو اتحرك.",
"rel": [
"virtual-dom",
"react"
],
"tip": "متستخدمش الـ index كـ key لو اللستة بتترتب أو بيتمسح منها — استخدم id ثابت.",
"body": "```jsx\n{users.map((u) => <Row key={u.id} user={u} />)}\n```"
},
{
"id": "context",
"term": "Context API",
"cat": "react",
"ar": "السياق المشترك",
"aka": [
"react context",
"useContext",
"كونتكست"
],
"short": "طريقة تشارك بيانات (theme, user) مع components كتير من غير ما تعدّيها props.",
"rel": [
"props",
"react-state",
"state-management"
],
"tip": "أي تغيير في قيمة الـ Context بيعمل re-render لكل اللي بيستخدمه — متحطش فيه حاجة بتتغير كل ثانية.",
"body": "مناسب للحاجات اللي التطبيق كله محتاجها: اللغة، الثيم، المستخدم الحالي."
},
{
"id": "state-management",
"term": "State Management",
"cat": "react",
"ar": "إدارة الحالة",
"aka": [
"redux",
"zustand",
"global state",
"ريدكس"
],
"short": "تنظيم البيانات اللي أجزاء كتير في التطبيق محتاجاها ومين يقدر يغيّرها.",
"rel": [
"context",
"react-state"
],
"tip": "مش كل state محتاج يبقى global. ابدأ local وارفعه لما تحتاج.",
"body": "أدوات مشهورة: **Redux Toolkit**، **Zustand**، **Jotai**، ولبيانات السيرفر **TanStack Query**."
},
{
"id": "ssr",
"term": "SSR",
"cat": "react",
"ar": "الرسم على السيرفر",
"aka": [
"server side rendering",
"ssg",
"csr",
"isr",
"next.js",
"nextjs",
"نكست"
],
"short": "السيرفر بيبني الـ HTML ويبعته جاهز بدل ما المتصفح يبنيه بـ JS.",
"rel": [
"react",
"seo",
"hydration"
],
"tip": "CSR = المتصفح يبني. SSR = السيرفر يبني مع كل طلب. SSG = يتبني مرة وقت الـ build.",
"body": "فايدته: أول ظهور أسرع، و SEO أحسن. **Next.js** أشهر framework بيعمله مع React."
},
{
"id": "hydration",
"term": "Hydration",
"cat": "react",
"ar": "إحياء الصفحة",
"aka": [
"hydrate",
"هيدريشن",
"hydration mismatch"
],
"short": "لما React ياخد HTML جاهز من السيرفر ويركّب عليه الـ events والـ state عشان يبقى تفاعلي.",
"rel": [
"ssr",
"react"
],
"tip": "«hydration mismatch» بيحصل لما السيرفر والمتصفح يرسموا حاجة مختلفة (زي `Date.now()`).",
"body": "الصفحة بتبان بسرعة، وبعدين «تصحى» لما الـ JS يحمّل."
},
{
"id": "react-native",
"term": "React Native",
"cat": "mobile",
"ar": "رياكت نيتف",
"aka": [
"rn",
"رياكت نيتف",
"react-native"
],
"short": "تكتب تطبيقات موبايل حقيقية (Native) بـ React و JS لأندرويد و iOS من نفس الكود.",
"rel": [
"expo",
"react",
"component"
],
"tip": "مفيش HTML: بدل `div` عندك `View`، وبدل `p` عندك `Text`، والـ styles بـ JS.",
"body": "الواجهة بتترسم بعناصر النظام الحقيقية، مش WebView."
},
{
"id": "expo",
"term": "Expo",
"cat": "mobile",
"ar": "إكسبو",
"aka": [
"eas",
"expo go",
"اكسبو",
"eas build"
],
"short": "منصة وأدوات فوق React Native بتسهّل التطوير والبناء والنشر.",
"rel": [
"react-native",
"ci-cd"
],
"tip": "EAS Build بيبني الـ APK على سيرفرات Expo — مش محتاج Android Studio على جهازك.",
"body": "فيها مكتبات جاهزة (كاميرا، إشعارات، ملفات) و **Expo Router** للتنقّل بالملفات."
},
{
"id": "flexbox",
"term": "Flexbox",
"cat": "web",
"ar": "الصناديق المرنة",
"aka": [
"flex",
"فليكس",
"justify-content",
"align-items"
],
"short": "نظام CSS لترتيب العناصر في صف أو عمود وتوزيع المسافات بينهم.",
"rel": [
"css-grid",
"responsive"
],
"tip": "`justify-content` على المحور الأساسي، و `align-items` على المحور العمودي عليه.",
"body": "```css\n.row { display: flex; gap: 8px; justify-content: space-between; align-items: center; }\n```\nفي React Native كل `View` هو flex افتراضياً بـ `column`."
},
{
"id": "css-grid",
"term": "CSS Grid",
"cat": "web",
"ar": "الشبكة",
"aka": [
"grid",
"جريد"
],
"short": "نظام CSS لترتيب العناصر في صفوف وأعمدة مع بعض (بعدين).",
"rel": [
"flexbox",
"responsive"
],
"tip": "Flexbox لبُعد واحد (صف أو عمود)، Grid لبُعدين.",
"body": "```css\n.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }\n```"
},
{
"id": "responsive",
"term": "Responsive Design",
"cat": "web",
"ar": "التصميم المتجاوب",
"aka": [
"media query",
"media queries",
"mobile first",
"ريسبونسف"
],
"short": "الصفحة تتظبط لوحدها على أي حجم شاشة.",
"rel": [
"flexbox",
"css-grid"
],
"tip": "ابدأ بالموبايل (mobile-first) وزوّد للشاشات الكبيرة بـ `min-width`.",
"body": "```css\n@media (min-width: 768px) { .side { display: block; } }\n```"
},
{
"id": "npm",
"term": "npm",
"cat": "js",
"ar": "مدير الحزم",
"aka": [
"package manager",
"package.json",
"yarn",
"pnpm",
"node_modules",
"dependencies"
],
"short": "أداة تنزّل بيها مكتبات JS وتدير نسخها في المشروع.",
"rel": [
"node-js",
"semver"
],
"tip": "`package-lock.json` بيضمن إن كل الناس تنزّل نفس النسخ بالظبط — ارفعه على git.",
"body": "`dependencies` للي التطبيق محتاجه يشتغل، و `devDependencies` لأدوات التطوير بس."
},
{
"id": "semver",
"term": "Semantic Versioning",
"cat": "js",
"ar": "ترقيم الإصدارات",
"aka": [
"semver",
"versioning",
"^",
"~",
"major minor patch"
],
"short": "رقم الإصدار MAJOR.MINOR.PATCH — كل جزء معناه نوع تغيير.",
"rel": [
"npm"
],
"tip": "`^1.2.3` يقبل أي 1.x.x، و `~1.2.3` يقبل 1.2.x بس.",
"body": "- **MAJOR**: تغيير بيكسر القديم.\n- **MINOR**: ميزة جديدة من غير كسر.\n- **PATCH**: إصلاح bug."
},
{
"id": "node-js",
"term": "Node.js",
"cat": "backend",
"ar": "نود",
"aka": [
"node",
"nodejs",
"نود جي اس"
],
"short": "بيئة بتشغّل JavaScript بره المتصفح — على السيرفر.",
"rel": [
"event-loop",
"npm",
"express"
],
"tip": "Node ممتاز في الـ I/O الكتير (APIs, chat)، وضعيف في الحسابات التقيلة اللي بتوقف الـ thread.",
"body": "مبني على محرك V8 بتاع Chrome، وبيستخدم الـ event loop عشان يخدم آلاف الطلبات بـ thread واحد."
},
{
"id": "javascript",
"term": "JavaScript",
"cat": "js",
"ar": "جافاسكريبت",
"aka": [
"js",
"جافاسكريبت",
"جافا سكريبت",
"ecmascript",
"es6"
],
"short": "لغة الويب: بتشتغل في كل متصفح، وعلى السيرفر بـ Node.js، وفي الموبايل بـ React Native.",
"rel": [
"typescript",
"node-js",
"event-loop",
"closure",
"promise"
],
"tip": "JavaScript مالهاش علاقة بـ Java غير الاسم — حاجة تسويقية من التسعينات.",
"body": "لغة **dynamic** و **single-threaded** وبتعتمد على الـ event loop في الشغل الـ async.\nأهم حاجات تذاكرها للإنترفيو: scope و closures و this و promises و event loop."
},
{
"id": "html",
"term": "HTML",
"cat": "web",
"ar": "لغة ترميز الصفحات",
"aka": [
"html5",
"اتش تي ام ال",
"semantic html",
"tags"
],
"short": "الهيكل بتاع صفحة الويب: عناوين، فقرات، صور، روابط، وفورمز.",
"rel": [
"css",
"dom",
"accessibility",
"seo"
],
"tip": "استخدم الـ tags بمعناها (semantic): `header`, `nav`, `main`, `button` — بتفرق في الـ SEO وقارئ الشاشة.",
"body": "HTML = الهيكل، CSS = الشكل، JS = الحركة والتفاعل.\n```html\n<main>\n  <h1>هامش</h1>\n  <button type=\"button\">ابدأ</button>\n</main>\n```"
},
{
"id": "css",
"term": "CSS",
"cat": "web",
"ar": "لغة تنسيق الصفحات",
"aka": [
"css3",
"سي اس اس",
"stylesheet",
"styles",
"specificity",
"tailwind"
],
"short": "اللغة اللي بتحدد شكل الصفحة: ألوان، خطوط، مسافات، وترتيب العناصر.",
"rel": [
"html",
"flexbox",
"css-grid",
"responsive"
],
"tip": "الـ specificity: inline > #id > .class > tag. ولو اتساووا، اللي اتكتب آخر هو اللي بيكسب.",
"body": "```css\n.card { padding: 16px; border-radius: 12px; }\n.card:hover { box-shadow: 0 4px 12px rgba(0,0,0,.1); }\n```\nأدوات زي **Tailwind** بتخليك تكتب الـ CSS كـ classes جاهزة."
},
{
"id": "http",
"term": "HTTP",
"cat": "web",
"ar": "بروتوكول نقل النص التشعبي",
"aka": [
"http protocol",
"request",
"response",
"اتش تي تي بي"
],
"short": "اللغة اللي المتصفح والسيرفر بيتكلموا بيها: طلب (request) ورد (response).",
"rel": [
"https",
"http-methods",
"status-codes",
"rest-api"
],
"tip": "HTTP نفسه stateless — كل طلب مستقل، وعشان كده محتاجين cookies و tokens.",
"body": "كل طلب فيه: **method** + **URL** + **headers** + **body** (اختياري).\nوالرد فيه: **status code** + headers + body."
},
{
"id": "https",
"term": "HTTPS",
"cat": "security",
"ar": "HTTP المشفّر",
"aka": [
"tls",
"ssl",
"certificate",
"شهادة ssl"
],
"short": "HTTP بس الكلام بين المتصفح والسيرفر متشفّر بـ TLS، فمحدش في النص يقدر يقراه أو يعدّله.",
"rel": [
"http",
"encryption"
],
"tip": "الشهادة (certificate) بتثبت إن السيرفر هو فعلاً اللي بيقول عليه، مش حد منتحل.",
"body": "القفل اللي جنب الـ URL معناه إن الاتصال متشفّر — مش معناه إن الموقع أمين."
},
{
"id": "http-methods",
"term": "HTTP Methods",
"cat": "web",
"ar": "أفعال HTTP",
"aka": [
"get",
"post",
"put",
"patch",
"delete",
"methods",
"verbs"
],
"short": "نوع العملية اللي الطلب عايز يعملها: GET يجيب، POST يضيف، PUT/PATCH يعدّل، DELETE يمسح.",
"rel": [
"http",
"rest-api",
"idempotency"
],
"tip": "GET و PUT و DELETE لازم يبقوا idempotent، أما POST لأ.",
"body": "- `PUT`: استبدل الـ resource كله.\n- `PATCH`: عدّل جزء منه بس."
},
{
"id": "status-codes",
"term": "HTTP Status Codes",
"cat": "web",
"ar": "أكواد حالة HTTP",
"aka": [
"status code",
"404",
"500",
"200",
"401",
"403",
"429",
"اكواد الحالة"
],
"short": "رقم في الرد بيقول الطلب حصله إيه.",
"rel": [
"http",
"rest-api"
],
"tip": "401 = مش عارف إنت مين (سجّل دخول). 403 = عارفك بس ممنوع.",
"body": "- `2xx` تمام: 200 OK، 201 Created، 204 No Content.\n- `3xx` روح مكان تاني: 301، 304 Not Modified.\n- `4xx` غلطتك: 400، 401، 403، 404، 422، 429 Too Many Requests.\n- `5xx` غلطة السيرفر: 500، 502، 503."
},
{
"id": "rest-api",
"term": "REST API",
"cat": "backend",
"ar": "واجهة REST",
"aka": [
"rest",
"restful",
"api",
"rest api",
"ريست"
],
"short": "أسلوب تصميم APIs بيتعامل مع كل حاجة كـ resource ليها URL، وبتستخدم HTTP methods عليها.",
"rel": [
"http-methods",
"status-codes",
"graphql",
"api"
],
"tip": "الـ URL اسم (noun) مش فعل: `/users/5` مش `/getUser?id=5`.",
"body": "```text\nGET    /posts        كل البوستات\nGET    /posts/7      بوست واحد\nPOST   /posts        بوست جديد\nPATCH  /posts/7      تعديل\nDELETE /posts/7      مسح\n```"
},
{
"id": "api",
"term": "API",
"cat": "backend",
"ar": "واجهة برمجة التطبيقات",
"aka": [
"apis",
"اي بي اي",
"interface"
],
"short": "«منيو» بيقولك تقدر تطلب إيه من برنامج تاني وإزاي، من غير ما تعرف هو شغال إزاي جوه.",
"rel": [
"rest-api",
"graphql"
],
"tip": "API مش لازم يبقى على النت — أي مكتبة ليها دوال public هي API.",
"body": "زي الجرسون: إنت مش بتدخل المطبخ، بتطلب من المنيو والجرسون يجيبلك."
},
{
"id": "graphql",
"term": "GraphQL",
"cat": "backend",
"ar": "جراف كيو إل",
"aka": [
"جراف كيو ال",
"gql"
],
"short": "لغة استعلام للـ APIs: العميل بيطلب الحقول اللي عايزها بالظبط من endpoint واحد.",
"rel": [
"rest-api",
"api"
],
"tip": "بيحل مشكلة over-fetching (بيانات زيادة) و under-fetching (طلبات كتير).",
"body": "```graphql\nquery { user(id: 5) { name posts { title } } }\n```"
},
{
"id": "json",
"term": "JSON",
"cat": "web",
"ar": "صيغة جيسون",
"aka": [
"جيسون",
"json format"
],
"short": "صيغة نصية بسيطة لتبادل البيانات: objects و arrays وقيم.",
"rel": [
"api",
"rest-api"
],
"tip": "JSON مفيهوش comments، والـ keys لازم تبقى بين `\"` مزدوجة.",
"body": "```json\n{ \"name\": \"Saeed\", \"skills\": [\"php\", \"react\"], \"active\": true }\n```"
},
{
"id": "cors",
"term": "CORS",
"cat": "security",
"ar": "مشاركة الموارد بين النطاقات",
"aka": [
"cross origin",
"cross-origin",
"same origin policy",
"كورس"
],
"short": "قاعدة في المتصفح بتمنع صفحة من دومين تقرا رد API من دومين تاني إلا لو السيرفر سمح.",
"rel": [
"http"
],
"tip": "CORS حماية في المتصفح بس — Postman و curl مش بيتأثروا بيه. والحل بيبقى في السيرفر مش الفرونت.",
"body": "السيرفر بيسمح بـ header زي `Access-Control-Allow-Origin: https://my-site.com`.\nالطلبات «المعقدة» بيسبقها طلب **preflight** بـ `OPTIONS`."
},
{
"id": "cookie",
"term": "Cookie",
"cat": "web",
"ar": "ملف تعريف الارتباط",
"aka": [
"cookies",
"كوكيز",
"session cookie",
"httponly"
],
"short": "حتة بيانات صغيرة السيرفر بيحطها في المتصفح، والمتصفح بيبعتها مع كل طلب لنفس الموقع.",
"rel": [
"session",
"jwt",
"csrf",
"xss"
],
"tip": "`HttpOnly` بيمنع JS يقرا الكوكي (ضد XSS)، و `SameSite` بيقلل CSRF، و `Secure` يبعتها على HTTPS بس.",
"body": "أشهر استخدام: تفضل مسجّل دخول بعد ما تقفل الصفحة."
},
{
"id": "session",
"term": "Session",
"cat": "backend",
"ar": "الجلسة",
"aka": [
"sessions",
"سيشن",
"session id"
],
"short": "السيرفر بيفتكر بيانات المستخدم (مين هو) ويديله رقم (session id) في كوكي.",
"rel": [
"cookie",
"jwt",
"authentication"
],
"tip": "الـ session بتتخزن على السيرفر (stateful)، والـ JWT بيتخزن عند العميل (stateless).",
"body": "في PHP: `session_start()` و `$_SESSION['user_id']`."
},
{
"id": "jwt",
"term": "JWT",
"cat": "security",
"ar": "توكن JSON",
"aka": [
"json web token",
"token",
"bearer token",
"توكن",
"جي دبليو تي"
],
"short": "توكن موقّع فيه بيانات المستخدم، السيرفر يتأكد من التوقيع من غير ما يدوّر في DB.",
"rel": [
"authentication",
"session",
"cookie"
],
"tip": "الـ JWT مش متشفّر — أي حد يقدر يقراه (base64). متحطش فيه باسورد أو بيانات حساسة.",
"body": "تلات أجزاء مفصولة بنقط: `header.payload.signature`.\nعيبه: صعب تلغيه قبل ما يخلص — عشان كده بنخليه قصير ومعاه **refresh token**."
},
{
"id": "authentication",
"term": "Authentication vs Authorization",
"cat": "security",
"ar": "التحقق من الهوية والصلاحيات",
"aka": [
"auth",
"authn",
"authz",
"authorization",
"login",
"تسجيل الدخول",
"الصلاحيات"
],
"short": "Authentication = إنت مين؟ Authorization = مسموحلك تعمل إيه؟",
"rel": [
"jwt",
"session",
"oauth",
"rbac"
],
"tip": "الخلط بينهم سؤال إنترفيو مشهور: الأول تثبت هويتك، وبعدين نشوف صلاحياتك.",
"body": "زي المطار: الباسبور (authentication) وبعدين الـ boarding pass لطيارة معيّنة (authorization)."
},
{
"id": "oauth",
"term": "OAuth",
"cat": "security",
"ar": "تفويض الدخول",
"aka": [
"oauth2",
"sso",
"login with google",
"اوث"
],
"short": "بروتوكول بيخلّي تطبيق ياخد صلاحية محدودة على حسابك في موقع تاني من غير ما ياخد الباسورد.",
"rel": [
"authentication",
"jwt"
],
"tip": "«سجّل بجوجل» ده OAuth (و OpenID Connect فوقه للهوية).",
"body": "إنت بتوافق عند جوجل، وجوجل بتدي التطبيق **access token** بصلاحيات محددة (scopes)."
},
{
"id": "rbac",
"term": "RBAC",
"cat": "security",
"ar": "الصلاحيات حسب الدور",
"aka": [
"roles",
"permissions",
"role based access control",
"ادوار"
],
"short": "بتدي صلاحيات للأدوار (admin, editor) مش للأشخاص واحد واحد.",
"rel": [
"authentication"
],
"tip": "افحص الصلاحية على السيرفر دايماً — إخفاء الزرار في الفرونت مش حماية.",
"body": "زي WordPress: Administrator, Editor, Author, Subscriber."
},
{
"id": "xss",
"term": "XSS",
"cat": "security",
"ar": "حقن السكريبتات",
"aka": [
"cross site scripting",
"cross-site scripting",
"اكس اس اس"
],
"short": "هجوم بيحط فيه المهاجم كود JS في صفحتك، فيتنفّذ في متصفح الزوار.",
"rel": [
"csrf",
"cookie",
"sanitization",
"csp"
],
"tip": "الحل الأساسي: escape لأي داتا جاية من المستخدم قبل ما تعرضها. في PHP: `htmlspecialchars`.",
"body": "لو تعليق فيه `<script>steal(document.cookie)</script>` واتعرض زي ما هو، أي حد يفتح الصفحة هيتسرق.\nReact بيعمل escape لوحده — إلا لو استخدمت `dangerouslySetInnerHTML`."
},
{
"id": "csrf",
"term": "CSRF",
"cat": "security",
"ar": "تزوير الطلبات عبر المواقع",
"aka": [
"cross site request forgery",
"csrf token",
"nonce"
],
"short": "موقع شرير بيخلّي متصفحك يبعت طلب لموقع إنت مسجّل فيه، من غير ما تعرف.",
"rel": [
"xss",
"cookie"
],
"tip": "الحل: CSRF token في كل فورم + كوكيز `SameSite`. في WordPress اسمه **nonce**.",
"body": "المتصفح بيبعت الكوكيز لوحده، فالموقع فاكر إنك إنت اللي طلبت."
},
{
"id": "sql-injection",
"term": "SQL Injection",
"cat": "security",
"ar": "حقن SQL",
"aka": [
"sqli",
"sql injection",
"اس كيو ال انجكشن",
"prepared statement"
],
"short": "المهاجم بيدخل كود SQL في مدخلات الفورم فيتنفّذ على الداتابيز.",
"rel": [
"sql",
"sanitization"
],
"tip": "الحل الوحيد الصح: Prepared Statements / Parameterized queries. متركّبش SQL بدمج نصوص أبداً.",
"body": "```php\n// خطر\n$db->query(\"SELECT * FROM users WHERE email = '$email'\");\n// أمان\n$st = $pdo->prepare('SELECT * FROM users WHERE email = ?');\n$st->execute([$email]);\n```"
},
{
"id": "hashing",
"term": "Hashing",
"cat": "security",
"ar": "التجزئة",
"aka": [
"hash",
"password hashing",
"bcrypt",
"argon2",
"salt",
"sha256",
"هاش"
],
"short": "تحويل بيانات لبصمة ثابتة الطول، ومينفعش ترجعها للأصل.",
"rel": [
"encryption",
"hash-table"
],
"tip": "الباسوردات بتتعمل hash بـ bcrypt أو argon2 (بطيئين عن قصد) + salt — مش MD5 ولا SHA1.",
"body": "```php\n$hash = password_hash($pass, PASSWORD_DEFAULT);\npassword_verify($input, $hash);\n```"
},
{
"id": "encryption",
"term": "Encryption",
"cat": "security",
"ar": "التشفير",
"aka": [
"encrypt",
"decrypt",
"aes",
"rsa",
"symmetric",
"asymmetric",
"تشفير"
],
"short": "تحويل البيانات لشكل مش مقروء، وترجعها تاني بالمفتاح الصح.",
"rel": [
"hashing",
"https"
],
"tip": "Hashing اتجاه واحد (للتحقق)، Encryption اتجاهين (للإخفاء والاسترجاع).",
"body": "- **Symmetric** (AES): نفس المفتاح يشفّر ويفك.\n- **Asymmetric** (RSA): مفتاح عام يشفّر، ومفتاح خاص يفك."
},
{
"id": "sanitization",
"term": "Validation & Sanitization",
"cat": "security",
"ar": "التحقق والتنظيف",
"aka": [
"validation",
"sanitize",
"escape",
"input validation",
"escaping"
],
"short": "Validation = الداتا صح؟ Sanitization = نضّفها. Escaping = اعرضها بأمان.",
"rel": [
"xss",
"sql-injection"
],
"tip": "متثقش في أي حاجة جاية من المستخدم — حتى لو عامل validation في الفرونت.",
"body": "في WordPress: `sanitize_text_field()` للحفظ، و `esc_html()` / `esc_attr()` للعرض."
},
{
"id": "csp",
"term": "Content Security Policy",
"cat": "security",
"ar": "سياسة أمان المحتوى",
"aka": [
"content-security-policy",
"csp header"
],
"short": "header بيقول للمتصفح يشغّل سكريبتات وصور من أماكن معيّنة بس.",
"rel": [
"xss",
"http"
],
"tip": "خط دفاع تاني ضد XSS — حتى لو المهاجم حقن script، المتصفح مش هيشغّله.",
"body": "`Content-Security-Policy: script-src 'self' https://cdn.example.com`"
},
{
"id": "rate-limiting",
"term": "Rate Limiting",
"cat": "security",
"ar": "تحديد معدل الطلبات",
"aka": [
"rate limit",
"throttling api",
"429"
],
"short": "تحدد كل مستخدم يقدر يبعت كام طلب في فترة معيّنة.",
"rel": [
"status-codes",
"ddos",
"api"
],
"tip": "لما المستخدم يعدّي الحد بيرجعله 429 Too Many Requests — وده بالظبط اللي بيحصل لما كوتة Gemini تخلص.",
"body": "بيحمي من الـ brute force (تخمين الباسورد) ومن الضغط على السيرفر."
},
{
"id": "ddos",
"term": "DDoS",
"cat": "security",
"ar": "هجوم حجب الخدمة الموزّع",
"aka": [
"dos",
"denial of service"
],
"short": "آلاف الأجهزة بتبعت طلبات للسيرفر لحد ما يقع ومحدش يقدر يدخل.",
"rel": [
"rate-limiting",
"cdn"
],
"tip": "الحماية غالباً بتبقى قبل السيرفر: CDN زي Cloudflare.",
"body": "مش اختراق — هو زحمة مقصودة."
},
{
"id": "owasp",
"term": "OWASP Top 10",
"cat": "security",
"ar": "أخطر ١٠ ثغرات ويب",
"aka": [
"owasp top 10",
"اواسب"
],
"short": "لستة بتطلعها منظمة OWASP لأشهر وأخطر ثغرات تطبيقات الويب.",
"rel": [
"xss",
"sql-injection",
"csrf",
"authentication"
],
"tip": "أول اسم في اللستة من سنين: Broken Access Control — حد يوصل لحاجة مش بتاعته.",
"body": "فيها: Broken Access Control، Cryptographic Failures، Injection، Insecure Design، Security Misconfiguration… اعرفهم كلهم قبل أي إنترفيو باك إند."
},
{
"id": "cdn",
"term": "CDN",
"cat": "web",
"ar": "شبكة توصيل المحتوى",
"aka": [
"content delivery network",
"cloudflare",
"سي دي ان"
],
"short": "سيرفرات في أماكن كتير حوالين العالم بتحتفظ بنسخ من ملفاتك قريب من المستخدم.",
"rel": [
"cache",
"ddos"
],
"tip": "الصور والـ JS والـ CSS لازم يتخدموا من CDN — بيقلل التحميل ويخفف على سيرفرك.",
"body": "اللي في القاهرة ياخد الصورة من سيرفر قريب بدل ما تيجي من أمريكا."
},
{
"id": "dns",
"term": "DNS",
"cat": "web",
"ar": "نظام أسماء النطاقات",
"aka": [
"domain name system",
"domain",
"a record",
"cname",
"دي ان اس"
],
"short": "دليل تليفونات الإنترنت: بيحوّل اسم الموقع (example.com) لعنوان IP.",
"rel": [
"http",
"cdn"
],
"tip": "سؤال إنترفيو: «إيه اللي بيحصل لما تكتب URL وتدوس Enter؟» — أول خطوة DNS lookup.",
"body": "- `A`: اسم ← IP.\n- `CNAME`: اسم ← اسم تاني.\n- `MX`: سيرفر الإيميل."
},
{
"id": "websocket",
"term": "WebSocket",
"cat": "web",
"ar": "الاتصال المفتوح ثنائي الاتجاه",
"aka": [
"websockets",
"ws",
"socket.io",
"realtime",
"ويب سوكت",
"sse"
],
"short": "اتصال بيفضل مفتوح بين المتصفح والسيرفر، والاتنين يبعتوا لبعض في أي وقت.",
"rel": [
"http"
],
"tip": "للشات واللايف: WebSocket. لو السيرفر بس اللي بيبعت (إشعارات، streaming) → SSE أبسط.",
"body": "بدل ما المتصفح يسأل كل ثانية «في جديد؟» (polling)، السيرفر يبعت أول ما يحصل."
},
{
"id": "seo",
"term": "SEO",
"cat": "web",
"ar": "تحسين محركات البحث",
"aka": [
"search engine optimization",
"meta tags",
"اس اي او"
],
"short": "إنك تخلي جوجل يفهم صفحتك ويطلّعها في نتايج البحث.",
"rel": [
"ssr"
],
"tip": "أهم حاجات تقنية: SSR أو SSG، سرعة الصفحة، title و meta description، و HTML semantic.",
"body": "الصفحات اللي بتتبني بالكامل بـ JS ممكن جوجل يتأخر في فهمها."
},
{
"id": "web-performance",
"term": "Web Performance",
"cat": "web",
"ar": "سرعة المواقع",
"aka": [
"core web vitals",
"lcp",
"cls",
"inp",
"lazy loading",
"performance",
"الأداء",
"بطيء",
"بطء",
"الموقع بطيء",
"سرعة الموقع"
],
"short": "قد إيه الصفحة بتحمّل وبتستجيب بسرعة.",
"rel": [
"cdn",
"cache",
"seo"
],
"tip": "Core Web Vitals: LCP (أكبر عنصر ظهر إمتى)، CLS (الصفحة بتتنطط؟)، INP (بتستجيب للضغطة بسرعة؟).",
"body": "حيل سريعة: صور WebP/AVIF، lazy loading، تقليل الـ JS، caching، و CDN."
},
{
"id": "pwa",
"term": "PWA",
"cat": "web",
"ar": "تطبيق الويب التقدمي",
"aka": [
"progressive web app",
"service worker",
"manifest"
],
"short": "موقع يتصرف زي تطبيق: يتثبت على الشاشة الرئيسية ويشتغل أوفلاين.",
"rel": [
"cache"
],
"tip": "محتاج 3 حاجات: HTTPS، ملف manifest، و Service Worker.",
"body": "الـ Service Worker سكريبت بيقعد في النص بين الصفحة والنت ويخزّن الملفات."
},
{
"id": "accessibility",
"term": "Accessibility",
"cat": "web",
"ar": "سهولة الوصول",
"aka": [
"a11y",
"aria",
"screen reader",
"اكسسبيلتي"
],
"short": "إن أي حد يقدر يستخدم تطبيقك — حتى لو بيستخدم قارئ شاشة أو كيبورد بس.",
"rel": [
"seo",
"responsive"
],
"tip": "أبسط حاجات: alt للصور، labels للحقول، تباين ألوان كفاية، وزراير حجمها ٤٤px على الأقل.",
"body": "HTML صح (`button` مش `div` قابل للضغط) بيحل نص المشاكل."
},
{
"id": "database",
"term": "Database",
"cat": "db",
"ar": "قاعدة البيانات",
"aka": [
"db",
"databases",
"داتابيز",
"قاعدة بيانات"
],
"short": "مكان منظّم بنخزّن فيه البيانات ونرجعلها بسرعة وأمان.",
"rel": [
"sql",
"nosql",
"index",
"acid"
],
"tip": "SQL (جداول وعلاقات) ولا NoSQL (مرن)؟ الإجابة دايماً: حسب شكل الداتا وطريقة الاستعلام.",
"body": "أشهرهم: **MySQL / PostgreSQL** (SQL)، **MongoDB** (Documents)، **Redis** (Key-Value في الذاكرة)."
},
{
"id": "sql",
"term": "SQL",
"cat": "db",
"ar": "لغة الاستعلام البنيوية",
"aka": [
"mysql",
"postgres",
"postgresql",
"select",
"query",
"اس كيو ال",
"استعلام"
],
"short": "اللغة اللي بنكلّم بيها الداتابيز العلائقية: نجيب، نضيف، نعدّل، نمسح.",
"rel": [
"database",
"join",
"index",
"sql-injection"
],
"tip": "ترتيب التنفيذ الفعلي: FROM ← WHERE ← GROUP BY ← HAVING ← SELECT ← ORDER BY ← LIMIT.",
"body": "```sql\nSELECT name, COUNT(*) AS orders\nFROM users u JOIN orders o ON o.user_id = u.id\nWHERE o.created_at > '2026-01-01'\nGROUP BY u.id\nHAVING COUNT(*) > 3\nORDER BY orders DESC;\n```"
},
{
"id": "join",
"term": "SQL JOIN",
"cat": "db",
"ar": "ربط الجداول",
"aka": [
"joins",
"inner join",
"left join",
"right join",
"جوين"
],
"short": "بتجيب بيانات من جدولين مع بعض على أساس عمود مشترك.",
"rel": [
"sql",
"foreign-key",
"n-plus-one"
],
"tip": "INNER = المتطابق بس. LEFT = كل اللي في الشمال حتى لو مالهوش مقابل (بيجي NULL).",
"body": "```sql\nSELECT u.name, o.total\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id;\n```"
},
{
"id": "primary-key",
"term": "Primary Key",
"cat": "db",
"ar": "المفتاح الأساسي",
"aka": [
"pk",
"primary key",
"id"
],
"short": "عمود (أو أكتر) قيمته مميزة لكل صف ومينفعش يبقى فاضي.",
"rel": [
"foreign-key",
"index"
],
"tip": "الـ primary key بيتعمله index تلقائياً.",
"body": "غالباً `id` رقم بيزيد لوحده (`AUTO_INCREMENT`) أو UUID."
},
{
"id": "foreign-key",
"term": "Foreign Key",
"cat": "db",
"ar": "المفتاح الأجنبي",
"aka": [
"fk",
"foreign keys",
"relation",
"relationship",
"علاقة"
],
"short": "عمود في جدول بيشاور على الـ primary key في جدول تاني — ده اللي بيربط الجداول.",
"rel": [
"primary-key",
"join",
"normalization"
],
"tip": "`ON DELETE CASCADE` بيمسح الأولاد لما الأب يتمسح — استخدمها بحذر.",
"body": "`orders.user_id` بيشاور على `users.id`."
},
{
"id": "index",
"term": "Database Index",
"cat": "db",
"ar": "فهرس",
"aka": [
"indexes",
"indices",
"b-tree index",
"اندكس",
"فهرسة"
],
"short": "هيكل بيانات بيخلّي البحث في عمود سريع بدل ما الداتابيز تلف على الجدول كله.",
"rel": [
"b-tree",
"sql",
"query-optimization"
],
"tip": "الـ index بيسرّع القراءة بس بيبطّأ الكتابة وبياكل مساحة — متعملش index لكل عمود.",
"body": "زي الفهرس في آخر الكتاب: بدل ما تقرا الكتاب كله تدوّر على كلمة.\n```sql\nCREATE INDEX idx_orders_user ON orders(user_id);\nEXPLAIN SELECT * FROM orders WHERE user_id = 5;\n```"
},
{
"id": "b-tree",
"term": "B-Tree",
"cat": "db",
"ar": "شجرة B",
"aka": [
"btree",
"b+ tree"
],
"short": "الشجرة المتوازنة اللي أغلب الداتابيز بتبني بيها الـ indexes.",
"rel": [
"index",
"tree"
],
"tip": "بتدعم البحث بالمساواة والمدى (`BETWEEN`, `>`)، عشان كده هي الافتراضي.",
"body": "كل node فيها مفاتيح كتير، فالشجرة قصيرة جداً حتى مع ملايين الصفوف."
},
{
"id": "normalization",
"term": "Normalization",
"cat": "db",
"ar": "تطبيع قاعدة البيانات",
"aka": [
"normal form",
"1nf",
"2nf",
"3nf",
"denormalization",
"نورمالايزيشن"
],
"short": "تقسيم الجداول بحيث المعلومة تتخزن في مكان واحد بس، من غير تكرار.",
"rel": [
"foreign-key",
"join"
],
"tip": "Denormalization (تكرار مقصود) بيتعمل أحياناً عشان سرعة القراءة.",
"body": "بدل ما تكتب اسم العميل في كل order، تحط `user_id` بس."
},
{
"id": "acid",
"term": "ACID",
"cat": "db",
"ar": "خصائص المعاملات",
"aka": [
"transaction",
"transactions",
"atomicity",
"commit",
"rollback",
"ترانزاكشن"
],
"short": "ضمانات بتخلّي العمليات على الداتابيز يا تحصل كاملة يا متحصلش خالص.",
"rel": [
"database"
],
"tip": "المثال الكلاسيكي: تحويل فلوس — الخصم والإضافة لازم يحصلوا مع بعض أو ميحصلوش.",
"body": "- **A**tomicity: كله أو ولا حاجة.\n- **C**onsistency: الداتا تفضل صحيحة.\n- **I**solation: المعاملات متتداخلش.\n- **D**urability: اللي اتحفظ ميضيعش.\n```sql\nSTART TRANSACTION;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;\n```"
},
{
"id": "nosql",
"term": "NoSQL",
"cat": "db",
"ar": "قواعد البيانات غير العلائقية",
"aka": [
"mongodb",
"document database",
"key value",
"نو اس كيو ال",
"mongo"
],
"short": "داتابيز مش مبنية على جداول وعلاقات: documents، key-value، graphs…",
"rel": [
"database",
"sql",
"cap-theorem"
],
"tip": "MongoDB كويس لما شكل الداتا بيتغيّر كتير، بس الـ joins والمعاملات المعقدة أصعب.",
"body": "```json\n{ \"_id\": 1, \"name\": \"Saeed\", \"orders\": [{ \"total\": 50 }] }\n```"
},
{
"id": "n-plus-one",
"term": "N+1 Query Problem",
"cat": "db",
"ar": "مشكلة N+1",
"aka": [
"n+1",
"n plus one",
"eager loading",
"lazy loading"
],
"short": "بتعمل استعلام يجيب لستة، وبعدين استعلام لكل عنصر فيها — فبقوا N+1 استعلام.",
"rel": [
"join",
"orm",
"query-optimization"
],
"tip": "الحل: eager loading (`with()` في Laravel، `include` في Prisma) أو JOIN واحد.",
"body": "١٠٠ بوست = ١ استعلام للبوستات + ١٠٠ استعلام للكاتب. الصح: استعلامين بس."
},
{
"id": "orm",
"term": "ORM",
"cat": "backend",
"ar": "ربط الكائنات بالجداول",
"aka": [
"eloquent",
"prisma",
"sequelize",
"doctrine",
"اورم"
],
"short": "مكتبة بتخليك تتعامل مع جداول الداتابيز كأنها objects في الكود بدل ما تكتب SQL.",
"rel": [
"sql",
"n-plus-one"
],
"tip": "الـ ORM مريح، بس اعرف الـ SQL اللي بيطلع منه — غالباً هو سبب البطء.",
"body": "```php\n$posts = Post::with('author')->where('published', true)->get();\n```"
},
{
"id": "query-optimization",
"term": "Query Optimization",
"cat": "db",
"ar": "تحسين الاستعلامات",
"aka": [
"slow query",
"explain",
"optimize query",
"استعلام بطيء",
"الداتابيز بطيئة",
"بطء"
],
"short": "تخلي الاستعلام يجيب نفس النتيجة بأقل وقت وموارد.",
"rel": [
"index",
"n-plus-one"
],
"tip": "أول خطوة دايماً: `EXPLAIN`. لو شايف «full table scan» على جدول كبير → index.",
"body": "حيل: index على أعمدة الـ WHERE والـ JOIN، `SELECT` الأعمدة اللي محتاجها بس، و pagination."
},
{
"id": "pagination",
"term": "Pagination",
"cat": "backend",
"ar": "تقسيم النتائج لصفحات",
"aka": [
"paging",
"limit offset",
"cursor pagination",
"infinite scroll",
"صفحات"
],
"short": "بدل ما تجيب ١٠٠ ألف صف مرة واحدة، تجيبهم صفحة صفحة.",
"rel": [
"query-optimization",
"rest-api"
],
"tip": "OFFSET بيبطّأ في الصفحات البعيدة. الـ cursor pagination (`WHERE id > last_id`) أسرع.",
"body": "```sql\nSELECT * FROM posts WHERE id < 5000 ORDER BY id DESC LIMIT 20;\n```"
},
{
"id": "cache",
"term": "Cache",
"cat": "backend",
"ar": "التخزين المؤقت",
"aka": [
"caching",
"redis",
"memcached",
"كاش",
"ttl",
"cache invalidation"
],
"short": "تخزّن نتيجة حاجة تقيلة في مكان سريع عشان المرة الجاية تاخدها على طول.",
"rel": [
"redis",
"cdn",
"memoization"
],
"tip": "«فيه حاجتين صعبين في البرمجة: cache invalidation وتسمية الحاجات.» — اعرف إمتى تمسح الكاش.",
"body": "مستويات: المتصفح ← CDN ← سيرفرك (Redis) ← الداتابيز.\n**TTL** = الكاش يعيش قد إيه."
},
{
"id": "redis",
"term": "Redis",
"cat": "db",
"ar": "ريديس",
"aka": [
"ريديس",
"in-memory database"
],
"short": "داتابيز key-value في الذاكرة، سريعة جداً — للكاش والـ sessions والطوابير.",
"rel": [
"cache",
"queue",
"session"
],
"tip": "لأنه في الـ RAM، متعتمدش عليه كمخزن وحيد لداتا مهمة من غير persistence.",
"body": "```text\nSET user:5 \"Saeed\" EX 3600\nGET user:5\n```"
},
{
"id": "message-queue",
"term": "Message Queue",
"cat": "backend",
"ar": "طابور الرسائل",
"aka": [
"rabbitmq",
"kafka",
"job queue",
"background jobs",
"queue worker",
"طابور المهام"
],
"short": "بتحط الشغل التقيل في طابور، وworker تاني ينفذه بعدين، فالمستخدم ميستناش.",
"rel": [
"queue",
"redis"
],
"tip": "إرسال إيميل بعد التسجيل؟ حطه في queue — متخليش المستخدم يستنى SMTP.",
"body": "أمثلة: **RabbitMQ**، **Kafka**، **Laravel Queues**، **BullMQ**."
},
{
"id": "middleware",
"term": "Middleware",
"cat": "backend",
"ar": "الوسيط",
"aka": [
"middlewares",
"ميدل وير"
],
"short": "كود بيقعد في النص بين الطلب والرد: يفحص، يعدّل، أو يوقف الطلب.",
"rel": [
"authentication",
"express",
"http"
],
"tip": "أمثلة كلاسيكية: التحقق من تسجيل الدخول، logging، CORS، rate limiting.",
"body": "```javascript\napp.use((req, res, next) => {\n  if (!req.user) return res.status(401).end();\n  next();\n});\n```"
},
{
"id": "express",
"term": "Express.js",
"cat": "backend",
"ar": "إكسبريس",
"aka": [
"expressjs",
"اكسبريس"
],
"short": "أشهر framework بسيط لبناء سيرفرات و APIs بـ Node.js.",
"rel": [
"node-js",
"middleware",
"rest-api"
],
"tip": "كل حاجة في Express عبارة عن middleware ورا بعض.",
"body": "```javascript\napp.get('/users/:id', async (req, res) => {\n  res.json(await db.user(req.params.id));\n});\n```"
},
{
"id": "php",
"term": "PHP",
"cat": "backend",
"ar": "بي إتش بي",
"aka": [
"بي اتش بي",
"php8",
"composer"
],
"short": "لغة سيرفر مشهورة جداً في الويب — WordPress و Laravel مبنيين بيها.",
"rel": [
"wordpress",
"laravel",
"composer"
],
"tip": "PHP 8 فيها types، match، named arguments، enums، و JIT — مش PHP بتاعة زمان.",
"body": "```php\nfunction total(array $items): float {\n    return array_sum(array_map(fn($i) => $i['price'] * $i['qty'], $items));\n}\n```"
},
{
"id": "composer",
"term": "Composer",
"cat": "backend",
"ar": "مدير حزم PHP",
"aka": [
"composer.json",
"packagist",
"autoload",
"psr-4"
],
"short": "زي npm بس لـ PHP: بينزّل المكتبات ويعمل autoload للكلاسات.",
"rel": [
"php",
"npm"
],
"tip": "`composer.lock` زي `package-lock.json` — ارفعه في مشاريع التطبيقات.",
"body": "`composer require guzzlehttp/guzzle` وبعدين `require 'vendor/autoload.php';`."
},
{
"id": "laravel",
"term": "Laravel",
"cat": "backend",
"ar": "لارافيل",
"aka": [
"لارافيل",
"eloquent",
"artisan",
"blade"
],
"short": "أشهر framework لـ PHP: routing، ORM (Eloquent)، queues، auth، وكله جاهز.",
"rel": [
"php",
"orm",
"mvc",
"middleware"
],
"tip": "قبل ما تكتب حاجة من الصفر في Laravel، غالباً فيه artisan command أو package جاهز.",
"body": "```php\nRoute::get('/posts/{post}', fn (Post $post) => view('post', compact('post')));\n```"
},
{
"id": "wordpress",
"term": "WordPress",
"cat": "backend",
"ar": "ووردبريس",
"aka": [
"wp",
"ووردبريس",
"وردبريس"
],
"short": "أشهر CMS في العالم — أكتر من ٤٠٪ من المواقع، مبني بـ PHP و MySQL.",
"rel": [
"hooks-wp",
"php",
"plugin"
],
"tip": "متعدلش في ملفات الـ core ولا ثيم جاهز مباشرة — استخدم child theme أو plugin.",
"body": "بيتكون من: **Core** + **Themes** (الشكل) + **Plugins** (المزايا)، وكله بيتكلم مع بعض بالـ hooks."
},
{
"id": "hooks-wp",
"term": "WordPress Hooks",
"cat": "backend",
"ar": "خطافات ووردبريس",
"aka": [
"actions",
"filters",
"add_action",
"add_filter",
"do_action",
"apply_filters"
],
"short": "نقط في كود WordPress تقدر تشبك فيها كودك: Actions تعمل حاجة، Filters تعدّل قيمة.",
"rel": [
"wordpress",
"plugin"
],
"tip": "الفرق: الـ filter لازم يرجّع قيمة، الـ action لأ.",
"body": "```php\nadd_action('init', function () { register_post_type('book', ['public' => true]); });\nadd_filter('the_title', fn ($t) => '📌 ' . $t);\n```"
},
{
"id": "plugin",
"term": "Plugin",
"cat": "backend",
"ar": "إضافة",
"aka": [
"plugins",
"extension",
"بلجن",
"اضافة"
],
"short": "حتة كود بتضيف ميزة لبرنامج من غير ما تعدّل في الأصل.",
"rel": [
"wordpress",
"hooks-wp"
],
"tip": "كل plugin زيادة في WordPress = كود زيادة بيتحمّل — اختار بعناية.",
"body": "في WordPress: فولدر في `wp-content/plugins` فيه ملف PHP عليه header بالاسم."
},
{
"id": "woocommerce",
"term": "WooCommerce",
"cat": "backend",
"ar": "ووكومرس",
"aka": [
"woo",
"ووكومرس"
],
"short": "أشهر plugin متجر إلكتروني لـ WordPress: منتجات، سلة، دفع، شحن.",
"rel": [
"wordpress",
"hooks-wp"
],
"tip": "معظم تخصيصات Woo بتتعمل بالـ hooks والـ template overrides في الثيم.",
"body": "المنتجات بتتخزن كـ custom post type اسمه `product`."
},
{
"id": "python",
"term": "Python",
"cat": "backend",
"ar": "بايثون",
"aka": [
"بايثون",
"py",
"pip"
],
"short": "لغة سهلة القراءة جداً — للسكريبتات، الباك إند، الداتا، والـ AI.",
"rel": [
"django",
"virtualenv"
],
"tip": "المسافات في بايثون جزء من الكود (indentation)، مش للشكل بس.",
"body": "```python\nusers = [u for u in users if u[\"active\"]]\nprint(f\"عدد النشطين: {len(users)}\")\n```"
},
{
"id": "virtualenv",
"term": "Virtual Environment",
"cat": "backend",
"ar": "البيئة الافتراضية",
"aka": [
"venv",
"virtualenv",
"pip install",
"requirements.txt"
],
"short": "فولدر معزول لكل مشروع بايثون بمكتباته ونسخه، عشان المشاريع متخبطش في بعض.",
"rel": [
"python",
"npm"
],
"tip": "`pip freeze > requirements.txt` بيحفظ النسخ، و `pip install -r requirements.txt` بيرجّعها.",
"body": "```bash\npython -m venv .venv\nsource .venv/bin/activate\n```"
},
{
"id": "django",
"term": "Django / FastAPI",
"cat": "backend",
"ar": "جانجو وفاست اي بي اي",
"aka": [
"django",
"fastapi",
"flask",
"جانجو"
],
"short": "frameworks بايثون للويب: Django متكامل بكل حاجة، FastAPI سريع ومخصوص للـ APIs.",
"rel": [
"python",
"rest-api",
"orm"
],
"tip": "FastAPI بيطلّع documentation للـ API لوحده (Swagger) من الـ type hints.",
"body": "```python\n@app.get(\"/users/{id}\")\nasync def user(id: int):\n    return {\"id\": id}\n```"
},
{
"id": "mvc",
"term": "MVC",
"cat": "arch",
"ar": "النموذج والعرض والمتحكم",
"aka": [
"model view controller",
"ام في سي"
],
"short": "تقسيم الكود ٣ أجزاء: Model (الداتا)، View (الشكل)، Controller (اللي بيربطهم).",
"rel": [
"laravel",
"separation-of-concerns"
],
"tip": "الـ Controller لازم يبقى رفيع — المنطق التقيل مكانه service أو الـ model.",
"body": "الطلب ← Controller ← يكلم Model ← يرجّع View."
},
{
"id": "cron",
"term": "Cron Job",
"cat": "devops",
"ar": "مهمة مجدولة",
"aka": [
"cron",
"crontab",
"scheduler",
"wp-cron",
"مهام مجدولة",
"كرون"
],
"short": "مهمة بتشتغل لوحدها في أوقات محددة (كل ساعة، كل يوم ٣ الفجر…).",
"rel": [
"message-queue"
],
"tip": "صيغة crontab: دقيقة ساعة يوم شهر يوم-الأسبوع. `0 3 * * *` = كل يوم ٣ الفجر.",
"body": "wp-cron في WordPress مش cron حقيقي — بيشتغل لما حد يزور الموقع."
},
{
"id": "env-vars",
"term": "Environment Variables",
"cat": "devops",
"ar": "متغيرات البيئة",
"aka": [
".env",
"env",
"environment variable",
"secrets",
"متغيرات البيئة"
],
"short": "إعدادات وأسرار (مفاتيح API، باسوردات الداتابيز) بره الكود.",
"rel": [],
"tip": "ملف `.env` عمره ما يترفع على git — حطه في `.gitignore`.",
"body": "```javascript\nconst key = process.env.API_KEY;\n```"
},
{
"id": "logging",
"term": "Logging",
"cat": "devops",
"ar": "تسجيل الأحداث",
"aka": [
"logs",
"log",
"monitoring",
"observability",
"لوج"
],
"short": "إن تطبيقك يكتب اللي بيحصل (أخطاء، طلبات) عشان تعرف تحقق لما حاجة تبوظ.",
"rel": [],
"tip": "متكتبش باسوردات ولا توكنز في الـ logs أبداً.",
"body": "مستويات: `debug` ← `info` ← `warn` ← `error`."
},
{
"id": "oop",
"term": "OOP",
"cat": "oop",
"ar": "البرمجة كائنية التوجه",
"aka": [
"object oriented programming",
"object oriented",
"objects",
"او او بي"
],
"short": "طريقة تنظّم بيها الكود في objects، كل واحد فيه بيانات (properties) وسلوك (methods).",
"rel": [
"class",
"encapsulation",
"inheritance",
"polymorphism",
"abstraction"
],
"tip": "الأعمدة الأربعة: Encapsulation, Abstraction, Inheritance, Polymorphism.",
"body": "بدل متغيرات ودوال متبعترة، `Car` فيها `speed` و `drive()`."
},
{
"id": "class",
"term": "Class",
"cat": "oop",
"ar": "صنف / قالب",
"aka": [
"classes",
"object",
"instance",
"constructor",
"كلاس"
],
"short": "قالب بنعمل منه objects — زي الفورمة اللي بتطلع منها كيكات.",
"rel": [
"oop",
"prototype",
"interface"
],
"tip": "الـ class هو الوصفة، والـ object (instance) هو الكيكة نفسها.",
"body": "```javascript\nclass User {\n  constructor(name) { this.name = name; }\n  hi() { return `أهلاً ${this.name}`; }\n}\nconst u = new User('Saeed');\n```"
},
{
"id": "encapsulation",
"term": "Encapsulation",
"cat": "oop",
"ar": "التغليف",
"aka": [
"private",
"public",
"protected",
"access modifiers",
"اخفاء البيانات"
],
"short": "تخبّي التفاصيل الداخلية للـ object وتسمح بالتعامل معاه من باب محدد بس.",
"rel": [
"oop",
"abstraction"
],
"tip": "مثال: الرصيد في حساب بنكي private، ومينفعش يتغيّر غير من `deposit()` و `withdraw()`.",
"body": "```javascript\nclass Account {\n  #balance = 0;\n  deposit(x) { if (x > 0) this.#balance += x; }\n  get balance() { return this.#balance; }\n}\n```"
},
{
"id": "inheritance",
"term": "Inheritance",
"cat": "oop",
"ar": "الوراثة",
"aka": [
"extends",
"subclass",
"parent class",
"وراثة"
],
"short": "class بياخد خصائص ودوال class تاني ويزود عليها.",
"rel": [
"oop",
"composition",
"polymorphism"
],
"tip": "«Composition over inheritance»: الوراثة العميقة بتعمل كود هش — فضّل التركيب.",
"body": "```javascript\nclass Admin extends User {\n  ban(u) { /* ... */ }\n}\n```"
},
{
"id": "polymorphism",
"term": "Polymorphism",
"cat": "oop",
"ar": "تعدد الأشكال",
"aka": [
"overriding",
"overloading",
"بوليمورفيزم"
],
"short": "نفس الدالة بتتصرف بشكل مختلف حسب نوع الـ object.",
"rel": [
"inheritance",
"interface",
"oop"
],
"tip": "`shape.area()` — الدايرة والمربع كل واحد يحسبها بطريقته، والكود اللي بيناديها مش فارق معاه.",
"body": "Overriding: الابن يكتب نسخته من دالة الأب. Overloading: نفس الاسم بمدخلات مختلفة (مش موجود في JS)."
},
{
"id": "abstraction",
"term": "Abstraction",
"cat": "oop",
"ar": "التجريد",
"aka": [
"abstract class",
"abstract",
"تجريد"
],
"short": "تظهر «إيه» اللي الحاجة بتعمله وتخبّي «إزاي».",
"rel": [
"encapsulation",
"interface"
],
"tip": "الفرق عن Encapsulation: Abstraction عن التصميم (إيه اللي يبان)، Encapsulation عن الحماية (مين يلمس).",
"body": "إنت بتسوق العربية بالدركسيون والفرامل، من غير ما تعرف الموتور شغال إزاي."
},
{
"id": "interface",
"term": "Interface",
"cat": "oop",
"ar": "الواجهة / العقد",
"aka": [
"interfaces",
"contract",
"implements",
"انترفيس"
],
"short": "عقد بيقول الـ class لازم يكون فيه دوال إيه، من غير ما يقول هتتنفذ إزاي.",
"rel": [
"abstraction",
"polymorphism",
"dependency-injection"
],
"tip": "«برمج على الـ interface مش على التنفيذ» — عشان تقدر تبدّل التنفيذ بسهولة (وتعمل mock في التست).",
"body": "```php\ninterface PaymentGateway { public function charge(int $amount): bool; }\nclass Paymob implements PaymentGateway { /* ... */ }\n```"
},
{
"id": "composition",
"term": "Composition",
"cat": "oop",
"ar": "التركيب",
"aka": [
"composition over inheritance",
"has-a"
],
"short": "تبني object من objects أصغر (has-a) بدل ما يورث منهم (is-a).",
"rel": [
"inheritance",
"dependency-injection"
],
"tip": "العربية «عندها» موتور (composition)، مش «هي» موتور (inheritance).",
"body": "أمرن: تقدر تبدّل الموتور من غير ما تكسر العربية."
},
{
"id": "solid",
"term": "SOLID",
"cat": "oop",
"ar": "مبادئ SOLID",
"aka": [
"solid principles",
"سوليد",
"single responsibility",
"open closed",
"liskov",
"interface segregation",
"dependency inversion"
],
"short": "٥ مبادئ بتخلي كود الـ OOP سهل التعديل والاختبار.",
"rel": [
"oop",
"dependency-injection",
"clean-code"
],
"tip": "لو هتحفظ واحد بس: Single Responsibility — كل class ليه سبب واحد يتغيّر عشانه.",
"body": "- **S** Single Responsibility: مسؤولية واحدة.\n- **O** Open/Closed: مفتوح للإضافة، مقفول للتعديل.\n- **L** Liskov: الابن يقدر يحل محل الأب من غير ما حاجة تبوظ.\n- **I** Interface Segregation: interfaces صغيرة أحسن من واحدة ضخمة.\n- **D** Dependency Inversion: اعتمد على abstractions مش تفاصيل."
},
{
"id": "dependency-injection",
"term": "Dependency Injection",
"cat": "oop",
"ar": "حقن الاعتماديات",
"aka": [
"di",
"ioc",
"inversion of control",
"service container",
"دي اي"
],
"short": "بدل ما الـ class يعمل الحاجات اللي محتاجها بنفسه، بتديهاله من بره.",
"rel": [
"solid",
"interface",
"unit-test"
],
"tip": "فايدتها الأكبر: التست — تقدر تدي mock بدل الداتابيز الحقيقية.",
"body": "```php\nclass OrderService {\n    public function __construct(private PaymentGateway $pay) {}\n}\n```"
},
{
"id": "design-patterns",
"term": "Design Patterns",
"cat": "patterns",
"ar": "أنماط التصميم",
"aka": [
"patterns",
"gof",
"ديزاين باترنز"
],
"short": "حلول مجرّبة ومتسمّية لمشاكل تصميم بتتكرر.",
"rel": [
"singleton",
"factory",
"observer",
"strategy",
"adapter"
],
"tip": "متحطش pattern عشان «شكله حلو» — لو المشكلة مش موجودة، الـ pattern تعقيد زيادة.",
"body": "٣ عائلات: **Creational** (إزاي تعمل objects)، **Structural** (إزاي تركّبهم)، **Behavioral** (إزاي يتكلموا)."
},
{
"id": "singleton",
"term": "Singleton",
"cat": "patterns",
"ar": "النسخة الوحيدة",
"aka": [
"سينجلتون"
],
"short": "class ليه نسخة واحدة بس في البرنامج كله.",
"rel": [
"design-patterns",
"dependency-injection"
],
"tip": "مشهور في الإنترفيو بس بيتقال عليه anti-pattern أحياناً لأنه global state وصعب في التست.",
"body": "مثال: اتصال الداتابيز أو الـ logger."
},
{
"id": "factory",
"term": "Factory",
"cat": "patterns",
"ar": "المصنع",
"aka": [
"factory method",
"factory pattern",
"فاكتوري"
],
"short": "دالة أو class مسؤول يعمل objects، فالكود اللي بيستخدمها مش محتاج يعرف أنهي class بالظبط.",
"rel": [
"design-patterns",
"polymorphism"
],
"tip": "لو عندك `if (type === 'x') new X() else if…` متكرر في كذا مكان → حطه في factory.",
"body": "```javascript\nconst makeNotifier = (kind) => ({ sms: SmsNotifier, mail: MailNotifier })[kind];\n```"
},
{
"id": "observer",
"term": "Observer",
"cat": "patterns",
"ar": "المراقب",
"aka": [
"pub sub",
"pubsub",
"event emitter",
"events",
"listener",
"subscribe",
"اوبزرفر"
],
"short": "object بيبلّغ كل المشتركين فيه أول ما حاجة تتغيّر.",
"rel": [
"design-patterns",
"event-loop"
],
"tip": "الـ `addEventListener` في المتصفح والـ hooks في WordPress تطبيقات للفكرة دي.",
"body": "زي قناة يوتيوب: تعمل subscribe، وأي فيديو جديد يوصلك."
},
{
"id": "strategy",
"term": "Strategy",
"cat": "patterns",
"ar": "الاستراتيجية",
"aka": [
"strategy pattern",
"ستراتيجي"
],
"short": "تحط كل طريقة لعمل حاجة في class لوحدها، وتختار أنهي واحدة وقت التشغيل.",
"rel": [
"design-patterns",
"polymorphism",
"interface"
],
"tip": "البديل النضيف لـ switch كبير على طرق الدفع أو الشحن.",
"body": "`ShippingCost` ليها `Aramex`, `Bosta`, `Pickup` — كلهم بنفس الـ interface."
},
{
"id": "adapter",
"term": "Adapter",
"cat": "patterns",
"ar": "المحوّل",
"aka": [
"adapter pattern",
"wrapper",
"ادابتر"
],
"short": "class بيلف حاجة ليها interface مختلف عشان تشتغل مع كودك.",
"rel": [
"design-patterns",
"interface"
],
"tip": "لما تغيّر مزود SMS، بتكتب adapter جديد بس وباقي الكود زي ما هو.",
"body": "زي مشترك الكهربا اللي بيحوّل الفيشة."
},
{
"id": "repository",
"term": "Repository Pattern",
"cat": "patterns",
"ar": "نمط المستودع",
"aka": [
"repository",
"data access layer",
"ريبوزيتوري"
],
"short": "طبقة بتخبّي إزاي الداتا بتتجاب (SQL, API) ورا دوال بسيطة زي `findById`.",
"rel": [
"orm",
"dependency-injection",
"separation-of-concerns"
],
"tip": "بيسهّل التست وتغيير الداتابيز، بس متعملوش فوق ORM ممتاز من غير سبب.",
"body": "```php\ninterface UserRepository { public function find(int $id): ?User; }\n```"
},
{
"id": "clean-code",
"term": "Clean Code",
"cat": "arch",
"ar": "الكود النضيف",
"aka": [
"clean code",
"readable code",
"كود نظيف",
"naming"
],
"short": "كود سهل يتقري ويتفهم ويتعدّل — لغيرك وليك بعد ٦ شهور.",
"rel": [
"solid",
"refactoring",
"dry"
],
"tip": "الكود بيتقري ١٠ مرات أكتر ما بيتكتب. الأسماء الواضحة أهم من التعليقات.",
"body": "دوال قصيرة، أسماء بتقول القصد، early return، ومن غير «أرقام سحرية»."
},
{
"id": "dry",
"term": "DRY / KISS / YAGNI",
"cat": "arch",
"ar": "مبادئ البساطة",
"aka": [
"dry",
"kiss",
"yagni",
"don't repeat yourself"
],
"short": "DRY: متكررش نفسك. KISS: خليها بسيطة. YAGNI: متعملش حاجة مش محتاجها دلوقتي.",
"rel": [
"clean-code",
"refactoring"
],
"tip": "التكرار مرتين مقبول — في المرة التالتة اعمل abstraction (Rule of Three).",
"body": "الـ abstraction الغلط أسوأ من التكرار."
},
{
"id": "refactoring",
"term": "Refactoring",
"cat": "arch",
"ar": "إعادة الهيكلة",
"aka": [
"refactor",
"ريفاكتور",
"ريفاكتورنج"
],
"short": "تحسين شكل الكود من جوه من غير ما تغيّر هو بيعمل إيه.",
"rel": [
"clean-code",
"unit-test",
"technical-debt"
],
"tip": "ريفاكتور من غير tests = مقامرة. اكتب test الأول، وبعدين حسّن.",
"body": "خطوات صغيرة: غيّر اسم ← طلّع دالة ← شيل تكرار ← شغّل التست."
},
{
"id": "technical-debt",
"term": "Technical Debt",
"cat": "arch",
"ar": "الدين التقني",
"aka": [
"tech debt",
"دين تقني"
],
"short": "الحلول السريعة اللي بتوفّر وقت النهارده وتكلّفك وقت أكتر بعدين.",
"rel": [
"refactoring",
"clean-code"
],
"tip": "مش كل دين وحش — المهم تكون عارفه ومخطط تسدّه.",
"body": "زي القرض: بيمشّيك دلوقتي، بس الفوايد بتزيد لو مسدّدتش."
},
{
"id": "separation-of-concerns",
"term": "Separation of Concerns",
"cat": "arch",
"ar": "فصل المسؤوليات",
"aka": [
"soc",
"layers",
"layered architecture"
],
"short": "كل جزء في الكود مسؤول عن حاجة واحدة: العرض لوحده، المنطق لوحده، الداتا لوحدها.",
"rel": [
"mvc",
"solid",
"clean-architecture"
],
"tip": "لو الـ SQL مكتوب جوه ملف HTML، دي علامة إن المسؤوليات متلخبطة.",
"body": "طبقات مشهورة: UI ← Service/Business ← Data."
},
{
"id": "clean-architecture",
"term": "Clean Architecture",
"cat": "arch",
"ar": "المعمارية النظيفة",
"aka": [
"hexagonal",
"onion architecture",
"ports and adapters"
],
"short": "تصميم بيخلّي منطق البيزنس في النص ومش معتمد على أي framework أو داتابيز.",
"rel": [
"separation-of-concerns",
"dependency-injection",
"solid"
],
"tip": "القاعدة: الـ dependencies بتشاور لجوه بس — المنطق ميعرفش حاجة عن Laravel ولا MySQL.",
"body": "تقدر تغيّر الداتابيز أو الـ framework من غير ما تلمس قواعد البيزنس."
},
{
"id": "monolith",
"term": "Monolith vs Microservices",
"cat": "arch",
"ar": "التطبيق الواحد والخدمات المصغّرة",
"aka": [
"microservices",
"microservice",
"monolith",
"مونوليث",
"مايكروسيرفس"
],
"short": "Monolith = تطبيق واحد فيه كل حاجة. Microservices = خدمات صغيرة مستقلة بتكلم بعض.",
"rel": [
"message-queue",
"api-gateway",
"scalability"
],
"tip": "ابدأ بـ monolith منظّم. الـ microservices بتحل مشاكل فرق كبيرة، وبتجيب مشاكل شبكة وتعقيد.",
"body": "الـ microservices كل واحدة ليها داتابيز ونشر مستقل، بس الـ debugging والمعاملات بقت أصعب."
},
{
"id": "api-gateway",
"term": "API Gateway",
"cat": "arch",
"ar": "بوابة الـ API",
"aka": [
"gateway",
"reverse proxy",
"nginx",
"load balancer"
],
"short": "باب واحد قدام كل الخدمات: بيوجّه الطلبات ويعمل auth و rate limiting.",
"rel": [
"monolith",
"rate-limiting",
"load-balancer"
],
"tip": "الـ load balancer بيوزّع الطلبات على نسخ كتير من نفس الخدمة.",
"body": "العميل يكلم `api.site.com` بس، والـ gateway يعرف يوديه فين."
},
{
"id": "load-balancer",
"term": "Load Balancer",
"cat": "arch",
"ar": "موزّع الأحمال",
"aka": [
"load balancing",
"round robin",
"لود بالانسر"
],
"short": "بيوزّع الطلبات على كذا سيرفر عشان محدش فيهم يتخنق.",
"rel": [
"scalability",
"api-gateway"
],
"tip": "عشان يشتغل صح، السيرفرات لازم تبقى stateless (الـ session في Redis مثلاً مش في السيرفر نفسه).",
"body": "خوارزميات: Round Robin، Least Connections، IP Hash."
},
{
"id": "scalability",
"term": "Scalability",
"cat": "arch",
"ar": "قابلية التوسّع",
"aka": [
"scaling",
"horizontal scaling",
"vertical scaling",
"scale up",
"scale out",
"توسع"
],
"short": "قدرة النظام إنه يستحمل ضغط أكتر لما المستخدمين يزيدوا.",
"rel": [
"load-balancer",
"cache",
"database"
],
"tip": "Vertical = سيرفر أقوى (ليها سقف). Horizontal = سيرفرات أكتر (محتاجة stateless).",
"body": "أول حاجة بتقع غالباً: الداتابيز. الحلول: cache، indexes، read replicas."
},
{
"id": "cap-theorem",
"term": "CAP Theorem",
"cat": "arch",
"ar": "نظرية CAP",
"aka": [
"cap",
"consistency availability partition",
"eventual consistency"
],
"short": "في نظام موزّع لما الشبكة تقطع، لازم تختار: الداتا تفضل متطابقة (C) ولا النظام يفضل شغال (A).",
"rel": [
"nosql",
"scalability"
],
"tip": "«Eventual consistency» = الداتا هتتطابق في الآخر، بس مش فوراً — زي عدد اللايكات.",
"body": "البنوك بتختار Consistency، والسوشيال ميديا غالباً Availability."
},
{
"id": "system-design",
"term": "System Design",
"cat": "arch",
"ar": "تصميم الأنظمة",
"aka": [
"system design interview",
"تصميم نظام"
],
"short": "تصميم نظام كامل (زي تويتر أو URL shortener): الخدمات، الداتابيز، الكاش، والتوسع.",
"rel": [
"scalability",
"cache",
"load-balancer",
"database"
],
"tip": "في الإنترفيو: اسأل عن الأرقام الأول (كام مستخدم؟ قراءة أكتر ولا كتابة؟) قبل ما ترسم.",
"body": "الخطوات: المتطلبات ← تقدير الحجم ← الـ API ← الداتا ← التصميم العالي ← الاختناقات."
},
{
"id": "git",
"term": "Git",
"cat": "git",
"ar": "جيت",
"aka": [
"جيت",
"version control",
"commit",
"repository",
"repo",
"كوميت"
],
"short": "نظام بيحفظ تاريخ كل تغيير في الكود، وتقدر ترجع لأي نقطة وتشتغل مع ناس تانية.",
"rel": [
"branch",
"merge-rebase",
"pull-request"
],
"tip": "commit صغير برسالة واضحة أحسن من commit ضخم اسمه «fix».",
"body": "```bash\ngit add .\ngit commit -m \"feat: add login page\"\ngit push origin main\n```"
},
{
"id": "branch",
"term": "Branch",
"cat": "git",
"ar": "فرع",
"aka": [
"branches",
"git branch",
"checkout",
"switch",
"برانش"
],
"short": "خط تطوير منفصل تجرّب فيه من غير ما تبوظ الكود الأساسي.",
"rel": [
"git",
"merge-rebase",
"pull-request"
],
"tip": "اعمل branch لكل ميزة (feature branch) ومتشتغلش على main مباشرة.",
"body": "```bash\ngit switch -c feature/dark-mode\n```"
},
{
"id": "merge-rebase",
"term": "Merge vs Rebase",
"cat": "git",
"ar": "الدمج وإعادة التأسيس",
"aka": [
"merge",
"rebase",
"conflict",
"merge conflict",
"ميرج",
"ريبيز"
],
"short": "الاتنين بيجمعوا تغييرات branch في التاني: merge بيعمل commit دمج، rebase بيعيد كتابة التاريخ في خط واحد.",
"rel": [
"branch",
"git"
],
"tip": "متعملش rebase على branch اتعمله push وحد تاني بيشتغل عليه.",
"body": "الـ **conflict** بيحصل لما اتنين يعدّلوا نفس السطر — git بيوقف ويستناك تختار."
},
{
"id": "pull-request",
"term": "Pull Request",
"cat": "git",
"ar": "طلب الدمج",
"aka": [
"pr",
"merge request",
"code review",
"mr",
"بول ريكويست"
],
"short": "طلب إن تغييراتك تتدمج، والفريق يراجعها الأول.",
"rel": [
"git",
"branch",
"ci-cd"
],
"tip": "PR صغير (أقل من ٤٠٠ سطر) بيتراجع أسرع وأحسن.",
"body": "اكتب في الوصف: عملت إيه، ليه، وإزاي يتجرّب."
},
{
"id": "ci-cd",
"term": "CI/CD",
"cat": "devops",
"ar": "التكامل والنشر المستمر",
"aka": [
"ci",
"cd",
"continuous integration",
"continuous deployment",
"github actions",
"pipeline"
],
"short": "كل push بيشغّل tests وبناء تلقائي (CI)، ولو كله تمام بيتنشر لوحده (CD).",
"rel": [
"git",
"unit-test",
"docker"
],
"tip": "الفايدة الأكبر: تكتشف الكود البايظ في دقايق بدل ما العميل يكتشفه.",
"body": "أدوات: **GitHub Actions**، GitLab CI، و Vercel بيعمل CD لوحده مع كل push."
},
{
"id": "docker",
"term": "Docker",
"cat": "devops",
"ar": "دوكر",
"aka": [
"container",
"containers",
"dockerfile",
"image",
"دوكر",
"كونتينر"
],
"short": "بيقفل تطبيقك مع كل اللي محتاجه في container يشتغل بنفس الشكل على أي جهاز.",
"rel": [
"kubernetes",
"ci-cd"
],
"tip": "نهاية جملة «على جهازي شغال!» — الـ container هو نفس البيئة في كل حتة.",
"body": "```dockerfile\nFROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD [\"node\", \"server.js\"]\n```\nالـ **image** هي الوصفة، والـ **container** هو النسخة الشغالة."
},
{
"id": "kubernetes",
"term": "Kubernetes",
"cat": "devops",
"ar": "كوبرنيتس",
"aka": [
"k8s",
"كوبرنيتس",
"pods",
"orchestration"
],
"short": "بيدير containers كتير: يشغّلهم، يكبّرهم، ويرجّعهم لو وقعوا.",
"rel": [
"docker",
"scalability"
],
"tip": "لمشروع صغير K8s تعقيد زيادة — Docker Compose أو PaaS كفاية.",
"body": "بتقوله «عايز ٣ نسخ شغالة»، وهو يتصرف."
},
{
"id": "cloud",
"term": "Cloud Computing",
"cat": "devops",
"ar": "الحوسبة السحابية",
"aka": [
"aws",
"gcp",
"azure",
"iaas",
"paas",
"saas",
"serverless",
"كلاود"
],
"short": "تأجير سيرفرات وخدمات على النت بدل ما تشتري أجهزة.",
"rel": [
"docker",
"serverless",
"scalability"
],
"tip": "IaaS = سيرفر خام. PaaS = ارفع كودك وبس (Vercel). SaaS = برنامج جاهز (Gmail).",
"body": "ادفع على قد استخدامك، وكبّر أو صغّر في دقايق."
},
{
"id": "serverless",
"term": "Serverless",
"cat": "devops",
"ar": "بدون سيرفر",
"aka": [
"lambda",
"functions",
"edge functions",
"سيرفرلس"
],
"short": "بتكتب دوال، والمنصة تشغّلها لما تتطلب — من غير ما تدير سيرفر.",
"rel": [
"cloud"
],
"tip": "«cold start» = أول طلب بعد فترة سكون بيتأخر شوية لأن الدالة بتصحى.",
"body": "Vercel Functions و AWS Lambda أمثلة."
},
{
"id": "unit-test",
"term": "Unit Test",
"cat": "testing",
"ar": "اختبار الوحدة",
"aka": [
"unit tests",
"testing",
"jest",
"phpunit",
"vitest",
"tests",
"اختبارات"
],
"short": "اختبار صغير بيتأكد إن دالة أو جزء واحد شغال صح لوحده.",
"rel": [
"tdd",
"integration-test",
"dependency-injection"
],
"tip": "هرم الاختبارات: unit كتير تحت، integration أقل، و e2e قليل فوق.",
"body": "```javascript\ntest('adds', () => { expect(add(2, 3)).toBe(5); });\n```"
},
{
"id": "integration-test",
"term": "Integration & E2E Tests",
"cat": "testing",
"ar": "اختبارات التكامل والنهاية للنهاية",
"aka": [
"e2e",
"end to end",
"integration tests",
"playwright",
"cypress"
],
"short": "Integration يختبر أجزاء مع بعض (API + DB). E2E يختبر التطبيق كله زي المستخدم.",
"rel": [
"unit-test",
"ci-cd"
],
"tip": "E2E بطيئة وهشة — خليها للمسارات المهمة بس (تسجيل، دفع).",
"body": "أدوات E2E: Playwright، Cypress."
},
{
"id": "tdd",
"term": "TDD",
"cat": "testing",
"ar": "التطوير المدفوع بالاختبار",
"aka": [
"test driven development",
"red green refactor"
],
"short": "تكتب الـ test الأول (يفشل)، وبعدين الكود اللي يخليه ينجح، وبعدين تحسّن.",
"rel": [
"unit-test",
"refactoring"
],
"tip": "الدورة: Red ← Green ← Refactor.",
"body": "بيجبرك تفكر في «المفروض يعمل إيه» قبل «هعمله إزاي»."
},
{
"id": "mock",
"term": "Mock",
"cat": "testing",
"ar": "البديل الوهمي",
"aka": [
"mocks",
"stub",
"fake",
"mocking",
"ماك"
],
"short": "نسخة مزيفة من حاجة خارجية (API، داتابيز) بتستخدمها في التست.",
"rel": [
"unit-test",
"dependency-injection"
],
"tip": "متعملش mock لكل حاجة — كتير قوي معناه إنك بتختبر الـ mocks مش الكود.",
"body": "بدل ما التست يكلم بوابة الدفع الحقيقية، بتديله واحدة بترجّع «نجح» على طول."
},
{
"id": "llm",
"term": "LLM",
"cat": "ai",
"ar": "نموذج اللغة الكبير",
"aka": [
"large language model",
"chatgpt",
"gemini",
"claude",
"ال ال ام",
"نموذج لغوي"
],
"short": "نموذج AI اتدرّب على كمية نصوص ضخمة، وبيتوقع الكلمة الجاية عشان يكتب ردود.",
"rel": [
"token",
"prompt-engineering",
"rag"
],
"tip": "الـ LLM ممكن «يهلوس» — يقول حاجة غلط بثقة. راجع أي معلومة مهمة.",
"body": "Gemini (اللي هامش بيستخدمه) واحد منهم."
},
{
"id": "token",
"term": "Token",
"cat": "ai",
"ar": "الوحدة النصية",
"aka": [
"tokens",
"context window",
"توكن"
],
"short": "حتة من النص (كلمة أو جزء منها) — الـ LLM بيقرا ويكتب بالتوكنز وبتتحسب الفلوس بيها.",
"rel": [
"llm",
"prompt-engineering"
],
"tip": "العربي بياخد توكنز أكتر من الإنجليزي لنفس المعنى.",
"body": "الـ **context window** = أقصى عدد توكنز النموذج يقدر يشوفه مرة واحدة."
},
{
"id": "prompt-engineering",
"term": "Prompt Engineering",
"cat": "ai",
"ar": "هندسة الأوامر",
"aka": [
"prompt",
"prompts",
"system prompt",
"برومبت"
],
"short": "إزاي تكتب طلبك للـ AI بحيث يطلّع أحسن نتيجة.",
"rel": [
"llm",
"token",
"rag"
],
"tip": "اديله دور، سياق، مثال، وشكل الإجابة اللي عايزه — كأنك بتكلم زميل جديد.",
"body": "الـ **system prompt** = تعليمات ثابتة للشخصية والقواعد (زي شخصية هامش)."
},
{
"id": "rag",
"term": "RAG",
"cat": "ai",
"ar": "التوليد المعزز بالاسترجاع",
"aka": [
"retrieval augmented generation",
"embeddings",
"vector database",
"راج"
],
"short": "قبل ما الـ AI يرد، بتدوّر في مستنداتك وتديله الأجزاء المناسبة عشان يجاوب منها.",
"rel": [
"llm",
"embedding",
"prompt-engineering"
],
"tip": "بيقلل الهلوسة جداً لأن الإجابة مبنية على مصادر حقيقية.",
"body": "النص بيتحوّل لـ **embeddings** (أرقام بتمثّل المعنى) وبيتخزن في vector database."
},
{
"id": "embedding",
"term": "Embedding",
"cat": "ai",
"ar": "التضمين الرقمي",
"aka": [
"embeddings",
"vectors",
"vector",
"امبيدنج"
],
"short": "تحويل نص (أو صورة) لمصفوفة أرقام بحيث المعاني القريبة أرقامها قريبة.",
"rel": [
"rag",
"llm"
],
"tip": "البحث بالـ embeddings بيلاقي «سيارة» لما تدوّر على «عربية» — بحث بالمعنى مش بالحروف.",
"body": "بنقيس القرب بـ cosine similarity."
},
{
"id": "agile",
"term": "Agile / Scrum",
"cat": "career",
"ar": "المنهجية المرنة",
"aka": [
"scrum",
"sprint",
"standup",
"kanban",
"اجايل",
"سكرم"
],
"short": "طريقة شغل بتقسّم المشروع لدورات قصيرة (sprints) وتسلّم حاجة شغالة كل دورة.",
"rel": [
"technical-debt"
],
"tip": "اجتماعات Scrum: Planning، Daily Standup، Review، Retrospective.",
"body": "بدل ما تخطط سنة وتسلّم مرة، بتسلّم كل أسبوعين وتتعلم من الفيدباك."
},
{
"id": "code-review",
"term": "Code Review",
"cat": "career",
"ar": "مراجعة الكود",
"aka": [
"review",
"كود ريفيو",
"peer review"
],
"short": "زميل يقرا كودك قبل ما يتدمج: يلاقي bugs، يقترح أحسن، وينقل معرفة.",
"rel": [
"pull-request",
"clean-code"
],
"tip": "علّق على الكود مش على الشخص، واقترح بدل ما تأمر.",
"body": "اسأل: الكود صح؟ مقروء؟ متغطّي بتستات؟ في ثغرة أمان؟"
},
{
"id": "star-method",
"term": "STAR Method",
"cat": "career",
"ar": "طريقة STAR",
"aka": [
"star",
"behavioral interview",
"سؤال سلوكي"
],
"short": "طريقة تجاوب بيها أسئلة الإنترفيو السلوكية: الموقف، المهمة، اللي عملته، النتيجة.",
"rel": [
"system-design"
],
"tip": "النتيجة بأرقام أقوى بكتير: «قللت وقت التحميل ٤٠٪» أحسن من «حسّنت الأداء».",
"body": "- **S**ituation: كان فيه إيه.\n- **T**ask: كان مطلوب منك إيه.\n- **A**ction: إنت عملت إيه بالظبط.\n- **R**esult: النتيجة."
},
{
"id": "debugging",
"term": "Debugging",
"cat": "basics",
"ar": "تصحيح الأخطاء",
"aka": [
"debug",
"bug",
"bugs",
"breakpoint",
"ديباج",
"باج"
],
"short": "إنك تلاقي سبب المشكلة في الكود وتصلحها.",
"rel": [
"logging",
"unit-test",
"stack-overflow"
],
"tip": "اقرا رسالة الخطأ للآخر الأول — نص المشاكل الحل مكتوب فيها.",
"body": "الخطوات: كرّر المشكلة ← ضيّق المكان (breakpoints / logs) ← افهم السبب ← صلّح ← اكتب test يمنع رجوعها."
},
{
"id": "regex",
"term": "Regular Expression",
"cat": "basics",
"ar": "التعبير النمطي",
"aka": [
"regex",
"regexp",
"regular expressions",
"ريجيكس"
],
"short": "نمط بتدوّر بيه على نصوص أو تتأكد من شكلها (إيميل، رقم تليفون).",
"rel": [
"string",
"sanitization"
],
"tip": "regex معقد = صعب يتقري. حط تعليق جنبه أو قسّمه.",
"body": "```javascript\n/^01[0125]\\d{8}$/.test('01022596130'); // رقم موبايل مصري\n```"
},
{
"id": "concurrency",
"term": "Concurrency vs Parallelism",
"cat": "basics",
"ar": "التزامن والتوازي",
"aka": [
"parallelism",
"threads",
"thread",
"process",
"multithreading",
"race condition",
"deadlock"
],
"short": "Concurrency = تتعامل مع كذا حاجة بالتبادل. Parallelism = تنفّذ كذا حاجة في نفس اللحظة.",
"rel": [
"event-loop",
"async-await"
],
"tip": "الـ Process ليه ذاكرة لوحده، والـ Threads بيتشاركوا ذاكرة نفس الـ process — وده سبب الـ race conditions.",
"body": "**Race condition**: اتنين بيعدّلوا نفس الداتا في نفس الوقت والنتيجة حسب مين سبق.\n**Deadlock**: كل واحد ماسك حاجة ومستني التاني يسيب."
},
{
"id": "idempotency",
"term": "Idempotency",
"cat": "backend",
"ar": "ثبات النتيجة عند التكرار",
"aka": [
"idempotent",
"idempotency key"
],
"short": "العملية لو اتنفذت مرة أو عشرة، النتيجة واحدة.",
"rel": [
"http-methods",
"rest-api"
],
"tip": "مهمة جداً في الدفع والـ webhooks — الشبكة ممكن تبعت نفس الطلب مرتين.",
"body": "الحل المشهور: `Idempotency-Key` في الطلب، وتخزّن النتيجة بيه."
},
{
"id": "webhook",
"term": "Webhook",
"cat": "backend",
"ar": "الويب هوك",
"aka": [
"webhooks",
"callback url",
"ويب هوك"
],
"short": "سيرفر تاني بيبعتلك طلب HTTP أول ما حاجة تحصل عنده (زي دفع نجح).",
"rel": [
"api",
"idempotency",
"rest-api"
],
"tip": "اتحقق من التوقيع (signature) في كل webhook — أي حد ممكن يبعت طلب على الـ URL بتاعك.",
"body": "بدل ما تسأل بوابة الدفع كل دقيقة «الدفع تم؟»، هي تقولك."
},
{
"id": "senior-developer",
"term": "Junior → Mid → Senior",
"cat": "career",
"ar": "مستويات المبرمج",
"aka": [
"senior",
"junior",
"mid level",
"سينيور",
"جونيور",
"ابقى سينيور",
"الترقية",
"career growth"
],
"short": "الفرق مش في عدد السنين — الـ Senior بيحل مشاكل غامضة لوحده، وبيرفع مستوى اللي حواليه.",
"rel": [
"system-design",
"code-review",
"clean-code",
"technical-debt"
],
"tip": "سؤال «إنت Senior ليه؟» جاوبه بقصة: مشكلة غامضة، قرار تقني بالـ trade-offs، والأثر على الفريق.",
"body": "- **Junior**: بينفّذ مهام واضحة ومحتاج توجيه.\n- **Mid**: بيسلّم features كاملة لوحده.\n- **Senior**: بيقسّم المشاكل الكبيرة، بيختار بين حلول بالـ trade-offs، بيراجع ويعلّم، وبيفكر في الصيانة والأمان والأداء.\nخطوات عملية: ادخل في الـ system design، اقرا كود ناس أشطر منك، اكتب docs، وخد ownership لحاجة كاملة."
},
{
"id": "learning-path",
"term": "How to Learn Programming",
"cat": "career",
"ar": "ازاي تتعلم صح",
"aka": [
"roadmap",
"رودماب",
"اتعلم برمجة",
"ابدأ منين",
"learning",
"التعلم"
],
"short": "اتعلم بالبناء: مشروع صغير حقيقي بيعلّمك أكتر من ١٠ كورسات.",
"rel": [
"senior-developer",
"debugging",
"git"
],
"tip": "قاعدة ٢٠/٨٠: ٢٠٪ تتفرج/تقرا، ٨٠٪ تكتب كود بإيدك.",
"body": "- اختار مسار واحد (فرونت، باك، موبايل) وخلّص أساسياته.\n- كل مفهوم جديد ← جرّبه في مشروع صغير ← اشرحه لحد (أو اكتبه كارت في هامش).\n- راجع بالـ spaced repetition عشان متنساش."
}
];
