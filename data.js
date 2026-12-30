/**
 * Self-Paced CS University - Curriculum Data
 * 6 Semesters | 29 Core CS Courses | Prerequisites Graph | Original Lessons & Quizzes
 */

const SEMESTERS = [
  { id: 1, name: "الفصل الأول: الأساسيات والمنطق", description: "بناء الأساس الرياضي والبرمجي: المنطق الرقمي، البرمجة 1، والرياضيات المتقطعة." },
  { id: 2, name: "الفصل الثاني: الهياكل والمعمارية", description: "البرمجة الكائنية، معمارية الحاسوب، والاحتمالات." },
  { id: 3, name: "الفصل الثالث: الخوارزميات والأنظمة", description: "تراكيب البيانات، نظم التشغيل، وقواعد البيانات." },
  { id: 4, name: "الفصل الرابع: الشبكات وهندسة البرمجيات", description: "تحليل الخوارزميات، شبكات الحاسوب، وهندسة البرمجيات." },
  { id: 5, name: "الفصل الخامس: الأنظمة المتقدمة والذكاء", description: "المترجمات، الأنظمة الموزعة، أمن المعلومات، والذكاء الاصطناعي." },
  { id: 6, name: "الفصل السادس: التخصص ومشروع التخرج", description: "تعلم الآلة، الحوسبة السحابية، ومشروع التخرج المتكامل." }
];

const COURSES = [
  // ================= SEMESTER 1 (4 Core CS & Math Courses) =================
  {
    id: "cs102",
    code: "CS102",
    title: "البرمجة 1 (أساسيات C/C++)",
    semester: 1,
    description: "تعلم المتغيرات، الجمل الشرطية، الحلقات، الدوال، والمؤشرات الأساسية.",
    prerequisites: [],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "cs102-l1",
        phase: "midterm",
        title: "المتغيرات وأنواع البيانات",
        problem: "الذاكرة العشوائية (RAM) عبارة عن مصفوفة ضخمة من البايتات المتجاورة. بدون نظام أنواع (Type System)، لن يعرف المعالج هل البايتات الأربعة الموجودة في عنوان معين تمثل عدداً صحيحاً، أم عدداً عشرياً، أم أربعة أحرف نصية.",
        explanation: "في C++ نحدد نوع المتغير مسبقاً (Static Typing): مثل int للأعداد الصحيحة (عادة 4 بايت)، و double للأعداد العشرية بدقة عالية (8 بايت)، و char لحرف واحد (1 بايت)، و bool للقيم المنطقية. يقوم المترجم (Compiler) بحجز المساحة المناسبة في الذاكرة (Stack) والتحقق من صحة العمليات الحسابية قبل تشغيل البرنامج.",
        tradeoffs: "تحديد الأنواع الصارم يكتشف أخطاءً كثيرة أثناء الترجمة (Compile-time) ويمنح البرنامج سرعة تنفيذ فائقة، لكنه يتطلب كتابة تفاصيل أكثر مقارنة بلغات مثل Python. كما يجب الحذر من تجاوز السعة (Integer Overflow) عند تخزين رقم أكبر من سعة int.",
        example: `// المثال 1 (بسيط جداً): تخزين رقم صحيح وطباعته
int apples = 5;
cout << apples << endl; // المخرج: 5

// المثال 2 (قياسي مع تتبع الذاكرة): حساب مجموع ومعدل
int a = 10, b = 3;
// int / int يعطي قسمة صحيحة (3) وليس (3.33)!
double avg = (a + b) / 2.0; // القسمة على 2.0 تجعل الناتج عشرياً
// الذاكرة: a=10 (4B), b=3 (4B), avg=6.5 (8B)
cout << "Average: " << avg << endl; // المخرج: 6.5

// المثال 3 (جسر للواجب): حساب مساحة دائرة
double radius = 4.5;
double area = 3.14159 * radius * radius;
cout << "Area = " << area << endl; // نفس أسلوب واجب المستطيل`,
        assignment: {
          id: "cs102-l1-a1",
          title: "برنامج حساب مساحة المستطيل في C++",
          description: "اكتب برنامج C++ يعرّف متغيرين عشريين (double) للطول والعرض، ويحسب المساحة والمحيط ثم يطبعهما مع توضيح سبب اختيار double بدلاً من int.",
          hint: "استخدم الصيغة: area = width * height و perimeter = 2 * (width + height)."
        },
        resources: [
          { title: "cppreference — Fundamental Types in C++", url: "https://en.cppreference.com/w/cpp/language/types", type: "docs" },
          { title: "learncpp.com — Fundamental Data Types", url: "https://www.learncpp.com/cpp-tutorial/introduction-to-fundamental-data-types/", type: "article" }
        ]
      },
      {
        id: "cs102-l2",
        phase: "final",
        title: "الحلقات التكرارية والدوال",
        problem: "تكرار كتابة نفس الكود لعشرات أو آلاف العناصر يجعل البرنامج ضخماً ومليئاً بالأخطاء وصعب الصيانة عند أي تعديل.",
        explanation: "الحلقات التكرارية (for, while) تسمح بتنفيذ كتلة برمجية طالما تحقق شرط معين. أما الدوال (Functions) فتغلف منطقاً محدداً باسم واضح ومدخلات (Parameters) ومخرجات (Return Value). عند استدعاء دالة، يتم إنشاء إطار لها في مكدس الاستدعاء (Call Stack) لحفظ متغيراتها المحلية وعنوان العودة.",
        tradeoffs: "تقسيم الكود إلى دوال صغيرة يحسن القراءة وإعادة الاستخدام، لكن الاستدعاء المتكرر جداً (مثل التعاود العميق Recursion) قد يستهلك مساحة المكدس ويسبب Stack Overflow إذا لم يُضبط شرط التوقف.",
        example: `// المثال 1 (بسيط جداً): حلقة تطبع الأرقام من 1 إلى 3
for (int i = 1; i <= 3; i++) {
  cout << i << " "; // المخرج: 1 2 3
}

// المثال 2 (قياسي مع تتبع خطوة بخطوة): جمع الأعداد من 1 إلى 4
int sumToN(int n) {
  int total = 0; // i=1 -> total=1 | i=2 -> total=3 | i=3 -> total=6 | i=4 -> total=10
  for (int i = 1; i <= n; i++) total += i;
  return total;
}

// المثال 3 (جسر للواجب): فحص قابلية القسمة داخل دالة
bool isEven(int n) {
  if (n % 2 == 0) return true;
  return false; // في الواجب ستفحص الباقي (n % i == 0) داخل حلقة
}`,
        assignment: {
          id: "cs102-l2-a1",
          title: "دالة التحقق من العدد الأولي",
          description: "اكتب دالة C++ باسم isPrime(int n) تُرجع bool وتتحقق مما إذا كان العدد n أولياً أم لا باستخدام حلقة تكرارية، ثم اختبرها داخل main().",
          hint: "العدد الأولي أكبر من 1 ولا يقبل القسمة إلا على 1 ونفسه؛ يكفي الفحص حتى الجذر التربيعي لـ n."
        },
        resources: [
          { title: "cppreference — Functions in C++", url: "https://en.cppreference.com/w/cpp/language/functions", type: "docs" },
          { title: "learncpp.com — Introduction to Loops", url: "https://www.learncpp.com/cpp-tutorial/introduction-to-loops-and-while-statements/", type: "article" }
        ]
      }
    ],
    quizzes: {
      midterm: [
        {
          q: "ما هو نوع البيانات الأنسب لتخزين المعدل التراكمي مثل 3.75 في C++؟",
          options: ["int", "char", "double", "bool"],
          answer: 2,
          explanation: "النوع double مخصص للأعداد العشرية ذات الدقة المضاعفة."
        }
      ],
      final: [
        {
          q: "الدالة التي لا تُرجع أي قيمة تستخدم الكلمة المفتاحية void.",
          options: ["صحيح", "خطأ"],
          answer: 0,
          explanation: "void تعني أن الدالة تنفذ عملاً دون إرجاع قيمة."
        }
      ]
    }
  },
  {
    id: "cs103",
    code: "CS103",
    title: "المنطق الرقمي وتصميم الدوائر",
    semester: 1,
    description: "البوابات المنطقية، الجبر البولياني، والدوائر التوافقية والتتابعية.",
    prerequisites: [],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "cs103-l1",
        phase: "midterm",
        title: "البوابات المنطقية الأساسية",
        problem: "كيف يمكن بناء معالج حاسوبي ينفذ عمليات الجمع والمقارنة واتخاذ القرارات باستخدام إشارات كهربائية (جهد عالٍ ومنخفض) فقط؟",
        explanation: "البوابات المنطقية (Logic Gates) هي اللبنات الأساسية للدوائر الرقمية، وتعتمد على الجبر البولياني (Boolean Algebra). بوابة AND تُخرج 1 فقط إذا كان كل المدخلين 1؛ وبوابة OR تُخرج 1 إذا كان أحد المدخلين على الأقل 1؛ وبوابة NOT تعكس الإشارة؛ أما بوابة XOR فتُخرج 1 فقط عندما يختلف المدخلان، وهي أساس دوائر الجمع (Half Adder).",
        tradeoffs: "كل بوابة منطقية تُبنى من عدة ترانزستورات وتستغرق زمناً ضئيلاً لتمرير الإشارة يُعرف بزمن التأخير (Propagation Delay). زيادة عدد البوابات المتسلسلة يبطئ التردد الأقصى للمعالج ويزيد استهلاك الطاقة الحرارية.",
        example: `// المثال 1 (بسيط جداً): بوابة NOT تعكس الإشارة
A = 0 => NOT A = 1
A = 1 => NOT A = 0

// المثال 2 (قياسي مع تتبع خطوة بخطوة): بوابة XOR (الجمع بدون حمل)
A=0, B=0 => 0 | A=0, B=1 => 1 | A=1, B=0 => 1 | A=1, B=1 => 0

// المثال 3 (جسر للواجب): تقييم تعبير مركب F = A AND (NOT B)
// عندما A=1, B=0: أولاً NOT B = 1، ثانياً (1 AND 1) = 1`,
        assignment: {
          id: "cs103-l1-a1",
          title: "تصميم جدول الحقيقة لدائرة منطقية",
          description: "ارسم جدول الحقيقة الكامل للتعبير المنطقي: F = (A AND B) OR (NOT A)، لجميع الاحتمالات الأربعة للمدخلين A و B.",
          hint: "ابدأ بحساب (A AND B) ثم (NOT A) في عمودين منفصلين، ثم اجمعهما ببوابة OR."
        },
        resources: [
          { title: "Nand2Tetris — Boolean Logic (Official)", url: "https://www.nand2tetris.org/", type: "course" },
          { title: "Khan Academy — Logic Gates", url: "https://www.khanacademy.org/computing/computers-and-internet/xcae6f4a7ff015e7d:computers/xcae6f4a7ff015e7d:logic-gates/a/logic-gates", type: "article" }
        ]
      }
    ],
    quizzes: {
      midterm: [
        {
          q: "ما هو ناتج بوابة AND إذا كان المدخلان 1 و 0؟",
          options: ["1", "0"],
          answer: 1,
          explanation: "بوابة AND تُخرج 1 فقط إذا كان جميع المدخلات 1."
        }
      ],
      final: [
        {
          q: "تُستخدم بوابة XOR في بناء دوائر الجمع الثنائي (Half Adder).",
          options: ["صحيح", "خطأ"],
          answer: 0,
          explanation: "مجموع بتّين في النظام الثنائي يطابق تماماً ناتج بوابة XOR."
        }
      ]
    }
  },
  {
    id: "math101",
    code: "MATH101",
    title: "الرياضيات المتقطعة",
    semester: 1,
    description: "المنطق الرياضي، المجموعات، العلاقات، الدوال، ونظرية الرسوم البيانية.",
    prerequisites: [],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "math101-l1",
        phase: "midterm",
        title: "المجموعات والعلاقات",
        problem: "تحتاج قواعد البيانات العلائقية، ومحركات البحث، وخوارزميات الشبكات إلى نموذج رياضي دقيق لتمثيل تجمعات البيانات والروابط المنطقية بينها دون غموض.",
        explanation: "المجموعة (Set) هي تجمع غير مرتب وغير مكرر من العناصر المميزة. العمليات الأساسية تشمل الاتحاد (Union: A ∪ B)، والتقاطع (Intersection: A ∩ B)، والفرق (Difference: A - B). أما العلاقة (Relation) فهي مجموعة جزئية من الضرب الديكارتي A × B، وتُستخدم لتمثيل الروابط مثل: طالب مسجل في مقرر، أو عقدة متصلة بعقدة أخرى في رسم بياني (Graph).",
        tradeoffs: "التمثيل الرياضي الصارم بالمجموعات يضمن صحة البراهين وخلو الاستعلامات من التكرار غير المقصود، لكنه يتطلب تجريداً ذهنياً عالياً، كما أن عمليات الضرب الديكارتي الكبيرة قد تستهلك ذاكرة ضخمة إذا لم تُحسّن بالفهارس.",
        example: `// المثال 1 (بسيط جداً):
A = {1, 2}, B = {2, 3} => A ∩ B = {2}

// المثال 2 (قياسي مع تتبع):
A = {1, 2, 3}, B = {3, 4}
الاتحاد A ∪ B = {1, 2, 3, 4} (بدون تكرار 3)
الفرق A - B = {1, 2}

// المثال 3 (جسر للواجب): الضرب الديكارتي A × B
// إذا A = {x, y} و B = {1, 2} فإن:
// A × B = {(x,1), (x,2), (y,1), (y,2)} وعددها 2 × 2 = 4 أزواج`,
        assignment: {
          id: "math101-l1-a1",
          title: "عمليات المجموعات والضرب الديكارتي",
          description: "إذا كانت A = {a, b} و B = {b, c, d}، أوجد كلاً من (A ∪ B) و (A ∩ B) و (A × B)، واذكر عدد العناصر في الضرب الديكارتي.",
          hint: "عدد عناصر A × B يساوي |A| مضروباً في |B|."
        },
        resources: [
          { title: "MIT OCW — Mathematics for Computer Science", url: "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/", type: "course" },
          { title: "Khan Academy — Sets & Venn Diagrams", url: "https://www.khanacademy.org/math/statistics-probability/probability-library/basic-set-ops/a/basic-set-notation", type: "article" }
        ]
      }
    ],
    quizzes: {
      midterm: [
        {
          q: "إذا كانت A = {1, 2} و B = {2, 3}، فما هو ناتج التقاطع A ∩ B؟",
          options: ["{1, 2, 3}", "{2}", "{1, 3}", "∅"],
          answer: 1,
          explanation: "التقاطع يضم العناصر المشتركة فقط بين المجموعتين."
        }
      ],
      final: [
        {
          q: "في المجموعات الرياضية، تكرار العنصر يغيّر من قيمة المجموعة.",
          options: ["صحيح", "خطأ"],
          answer: 1,
          explanation: "المجموعة لا تهتم بالتكرار أو الترتيب؛ {1, 1, 2} هي نفسها {1, 2}."
        }
      ]
    }
  },
  {
    id: "math102",
    code: "MATH102",
    title: "الجبر الخطي للحوسبة",
    semester: 1,
    description: "المتجهات، المصفوفات، التحويلات الخطية، وتطبيقاتها في الرسوميات والذكاء الاصطناعي.",
    prerequisites: [],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "math102-l1",
        phase: "midterm",
        title: "المتجهات والمصفوفات",
        problem: "كيف نمثل الصور الرقمية، أو بيانات آلاف المستخدمين، أو تدوير المجسمات ثلاثية الأبعاد في الألعاب والذكاء الاصطناعي بطريقة موحدة وسريعة؟",
        explanation: "المتجه (Vector) هو قائمة مرتبة من الأرقام تمثل نقطة أو اتجاهاً في الفضاء. أما المصفوفة (Matrix) فهي شبكة ثنائية الأبعاد من الأرقام تمثل تحويلاً خطياً (Linear Transformation) مثل التدوير أو التكبير، أو جدول بيانات. ضرب مصفوفة بأبعاد (m × n) في أخرى بأبعاد (n × p) ينتج مصفوفة بأبعاد (m × p) بشرط تساوي الأعمدة الأولى مع صفوف الثانية.",
        tradeoffs: "ضرب المصفوفات التقليدي مكلف حسابياً بتعقيد O(n^3)، لذا تعتمد المعالجات الرسومية (GPU) ومكتبات التعلم الآلي على التوازي (Parallelism) لتنفيذ ملايين العمليات في وقت واحد.",
        example: `// المثال 1 (بسيط جداً): جمع متجهين
v1 = [2, 3], v2 = [4, -1] => v1 + v2 = [6, 2]

// المثال 2 (قياسي مع تتبع): الضرب القياسي (Dot Product)
// v1 · v2 = (2 * 4) + (3 * -1) = 8 + (-3) = 5

// المثال 3 (جسر للواجب): التحقق من أبعاد ضرب المصفوفات
// مصفوفة (2×3) × مصفوفة (3×4): الأعمدة (3) == الصفوف (3) => ممكن، والناتج (2×4)`,
        assignment: {
          id: "math102-l1-a1",
          title: "حساب الضرب القياسي وضرب المصفوفات",
          description: "احسب الضرب القياسي (Dot Product) للمتجهين u = [1, -2, 3] و v = [4, 0, -1]، ثم تحقق مما إذا كان يمكن ضرب مصفوفة 3×2 في مصفوفة 2×5 وما أبعاد الناتج.",
          hint: "اضرب كل عنصر في نظيره ثم اجمع النواتج."
        },
        resources: [
          { title: "3Blue1Brown — Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra", type: "video" },
          { title: "MIT OCW — Linear Algebra (Gilbert Strang)", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", type: "course" }
        ]
      }
    ],
    quizzes: {
      midterm: [
        {
          q: "حاصل ضرب مصفوفة 2×3 في مصفوفة 3×4 ينتج مصفوفة بأبعاد:",
          options: ["3×3", "2×4", "4×2", "غير ممكن"],
          answer: 1,
          explanation: "الشرط متحقق (3 == 3) والأبعاد الناتجة هي الصفوف الأولى × الأعمدة الثانية (2×4)."
        }
      ],
      final: [
        {
          q: "المصفوفة المحايدة (Identity Matrix) تحتوي على أصفار في القطر الرئيسي.",
          options: ["صحيح", "خطأ"],
          answer: 1,
          explanation: "المصفوفة المحايدة تحتوي على 1 في القطر الرئيسي و 0 في باقي العناصر."
        }
      ]
    }
  },

  // ================= SEMESTER 2 (5 Courses) =================
  {
    id: "cs201",
    code: "CS201",
    title: "البرمجة كائنية التوجه (OOP)",
    semester: 2,
    description: "التغليف، الوراثة، تعدد الأشكال، وتصميم الفئات.",
    prerequisites: ["cs102"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "cs201-l1",
        title: "الفئات والكائنات والتغليف",
        problem: "تضخم البرامج الإجرائية يجعل تعديل البيانات المشتركة سبباً للأخطاء.",
        explanation: "تجمع البرمجة الكائنية البيانات والدوال المرتبطة بها داخل كائن واحد، وتخفي التفاصيل الداخلية عبر التغليف (Encapsulation).",
        tradeoffs: "تزيد من حجم الكود المبدئي، لكنها تسهل الصيانة في المشاريع الكبيرة.",
        example: `class Student {\nprivate:\n  string name;\npublic:\n  Student(string n) : name(n) {}\n  string getName() { return name; }\n};`
      }
    ],
    quizzes: {
      midterm: [
        {
          q: "أي مبدأ في OOP يسمح بإخفاء البيانات الداخلية وحمايتها من التعديل المباشر؟",
          options: ["الوراثة", "التغليف (Encapsulation)", "تعدد الأشكال"],
          answer: 1,
          explanation: "التغليف يقيد الوصول المباشر لخصائص الكائن عبر محددات الوصول مثل private."
        }
      ],
      final: []
    }
  },
  {
    id: "cs202",
    code: "CS202",
    title: "معمارية الحاسوب ولغة التجميع",
    semester: 2,
    description: "بنية المعالج، المسجلات، دورة الجلب والتنفيذ، ولغة Assembly.",
    prerequisites: ["cs103", "cs102"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [
      {
        id: "cs202-l1",
        title: "دورة الجلب وفك التشفير والتنفيذ",
        problem: "كيف ينفذ المعالج التعليمات المخزنة في الذاكرة؟",
        explanation: "يقوم المعالج بجلب التعليمة من الذاكرة (Fetch)، ثم فك تشفيرها (Decode)، ثم تنفيذها (Execute) باستخدام وحدة الحساب والمنطق.",
        tradeoffs: "تقسيم التنفيذ لمراحل (Pipelining) يرفع الإنتاجية لكنه يعقد التعامل مع التفرعات الشرطية.",
        example: `MOV EAX, 5\nADD EAX, 3 ; EAX = 8`
      }
    ],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs203",
    code: "CS203",
    title: "تطوير الويب الأساسي",
    semester: 2,
    description: "HTML5، CSS3، JavaScript، وبروتوكول HTTP.",
    prerequisites: [],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs204",
    code: "CS204",
    title: "أدوات المطورين وأنظمة لينكس",
    semester: 2,
    description: "سطر الأوامر، Git، إدارة العمليات، وكتابة سكربتات Bash.",
    prerequisites: [],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },

  // ================= SEMESTER 3 (5 Courses) =================
  {
    id: "cs301",
    code: "CS301",
    title: "تراكيب البيانات (Data Structures)",
    semester: 3,
    description: "القوائم المترابطة، المكدسات، الطوابير، الأشجار، وجداول التجزئة.",
    prerequisites: ["cs201", "math101"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs302",
    code: "CS302",
    title: "نظم التشغيل (Operating Systems)",
    semester: 3,
    description: "إدارة العمليات، الجدولة، الذاكرة الافتراضية، والتزامن.",
    prerequisites: ["cs202", "cs204"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs303",
    code: "CS303",
    title: "قواعد البيانات (Databases)",
    semester: 3,
    description: "النموذج العلائقي، لغة SQL، التطبيع، والفهارس.",
    prerequisites: ["math101", "cs201"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs304",
    code: "CS304",
    title: "نظرية الحوسبة واللغات الصورية",
    semester: 3,
    description: "الأوتوماتا المنتهية، اللغات المنتظمة، وآلات تورنغ.",
    prerequisites: ["math101"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs305",
    code: "CS305",
    title: "البرمجة الوظيفية",
    semester: 3,
    description: "الدوال النقية، عدم تغيير الحالة، والتكرار الذاتي.",
    prerequisites: ["cs201"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },

  // ================= SEMESTER 4 (5 Courses) =================
  {
    id: "cs401",
    code: "CS401",
    title: "تصميم وتحليل الخوارزميات",
    semester: 4,
    description: "فرق تسد، البرمجة الديناميكية، الخوارزميات الجشعة، و NP-Completeness.",
    prerequisites: ["cs301"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs402",
    code: "CS402",
    title: "شبكات الحاسوب",
    semester: 4,
    description: "نموذج TCP/IP، التوجيه، DNS، وبروتوكولات الطبقة التطبيقية.",
    prerequisites: ["cs302"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs403",
    code: "CS403",
    title: "هندسة البرمجيات",
    semester: 4,
    description: "دورة حياة البرمجيات، أنماط التصميم، والاختبار الآلي.",
    prerequisites: ["cs201", "cs303"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs404",
    code: "CS404",
    title: "رسوميات الحاسوب",
    semester: 4,
    description: "التحويلات الهندسية، الإضاءة، وخط أنابيب التصيير (Rendering Pipeline).",
    prerequisites: ["math102", "cs301"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs405",
    code: "CS405",
    title: "تطوير تطبيقات الويب المتقدم",
    semester: 4,
    description: "واجهات API، المصادقة، وإدارة الحالة في التطبيقات الحديثة.",
    prerequisites: ["cs203", "cs303"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },

  // ================= SEMESTER 5 (5 Courses) =================
  {
    id: "cs501",
    code: "CS501",
    title: "بناء المترجمات (Compilers)",
    semester: 5,
    description: "التحليل المعجمي والنحوي، شجرة التجريد، وتوليد الشيفرة.",
    prerequisites: ["cs304", "cs301"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs502",
    code: "CS502",
    title: "الأنظمة الموزعة",
    semester: 5,
    description: "التوافق (Consensus)، نظرية CAP، والتسامح مع الأخطاء.",
    prerequisites: ["cs302", "cs402"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs503",
    code: "CS503",
    title: "أمن المعلومات والتشفير",
    semester: 5,
    description: "التشفير المتماثل وغير المتماثل، التوقيع الرقمي، وأمن الشبكات.",
    prerequisites: ["cs402", "math101"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs504",
    code: "CS504",
    title: "الذكاء الاصطناعي",
    semester: 5,
    description: "خوارزميات البحث، تمثيل المعرفة، واتخاذ القرار.",
    prerequisites: ["cs401"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs505",
    code: "CS505",
    title: "هندسة البيانات الضخمة",
    semester: 5,
    description: "معالجة البيانات الموزعة، MapReduce، وقواعد البيانات غير العلائقية.",
    prerequisites: ["cs303", "cs401"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },

  // ================= SEMESTER 6 (4 Courses) =================
  {
    id: "cs601",
    code: "CS601",
    title: "تعلم الآلة والشبكات العصبية",
    semester: 6,
    description: "الانحدار، التصنيف، الشبكات العصبية العميقة، وتقييم النماذج.",
    prerequisites: ["cs504", "math102"],
    hasMidterm: true,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs602",
    code: "CS602",
    title: "الحوسبة السحابية والحاويات",
    semester: 6,
    description: "Docker، Kubernetes، البنية التحتية ككود، والمراقبة.",
    prerequisites: ["cs502"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs603",
    code: "CS603",
    title: "البرمجة المتوازية والمعالجات الرسومية",
    semester: 6,
    description: "الخيوط المتعددة، الذاكرة المشتركة، وتسريع الحسابات عبر GPU.",
    prerequisites: ["cs302", "cs401"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  },
  {
    id: "cs699",
    code: "CS699",
    title: "مشروع التخرج",
    semester: 6,
    description: "تصميم وبناء وتوثيق نظام برمجي متكامل يجمع مهارات التخصص.",
    prerequisites: ["cs403", "cs502"],
    hasMidterm: false,
    hasFinal: true,
    lessons: [],
    quizzes: { midterm: [], final: [] }
  }
];

const DEFAULT_TASKS = [
  { id: "t1", text: "إنهاء دروس الأسبوع الأول في CS101", done: false },
  { id: "t2", text: "حل تمارين البوابات المنطقية (CS103)", done: false },
  { id: "t3", text: "مشروع الفصل: آلة حاسبة بلغة C++", done: false }
];
