/**
 * ============================================================
 * БАНК ПИТАНЬ — Комплексний тест з JavaScript
 * Варіант 15/30: JS, DOM, об'єкти, форми
 * ============================================================
 * Типи питань:
 *  - radio     : одна правильна відповідь
 *  - checkbox  : кілька правильних відповідей
 *  - select    : випадаючий список
 *  - code      : написання коду у textarea
 *  - drag      : Drag & Drop відповідність
 *  - fill      : заповнення пропусків
 *  - debug     : виправлення помилки в коді
 * ============================================================
 */

// ===================== ПОЧАТКОВИЙ РІВЕНЬ =====================
const EASY_QUESTIONS = [
  {
    id: "e1",
    type: "radio",
    text: "Яке ключове слово використовується для оголошення константи в JavaScript?",
    options: ["var", "let", "const", "def"],
    correct: "const",
    points: 1
  },
  {
    id: "e2",
    type: "radio",
    text: "Який з наступних виразів поверне рядок 'number' у результаті typeof?",
    options: ["typeof '42'", "typeof 42", "typeof true", "typeof null"],
    correct: "typeof 42",
    points: 1
  },
  {
    id: "e3",
    type: "checkbox",
    text: "Які з наступних є примітивними типами даних у JavaScript?",
    options: ["string", "object", "number", "array", "boolean", "undefined"],
    correct: ["string", "number", "boolean", "undefined"],
    points: 2
  },
  {
    id: "e4",
    type: "select",
    text: "Що поверне вираз: typeof null?",
    options: ["null", "undefined", "object", "string"],
    correct: "object",
    points: 1
  },
  {
    id: "e5",
    type: "fill",
    text: "Заповніть пропуски у коді оголошення змінних:",
    code: "_____ name = 'JavaScript';\n_____ year = 2024;\n_____ PI = 3.14159;",
    blanks: ["let", "let", "const"],
    context: "Перша змінна — рядок (може змінюватись), друга — число (може змінюватись), третя — константа числа π",
    points: 2
  },
  {
    id: "e6",
    type: "radio",
    text: "Що виведе console.log(2 + '3') у JavaScript?",
    options: ["5", "'23'", "23", "Error"],
    correct: "23",
    points: 1
  },
  {
    id: "e7",
    type: "radio",
    text: "Який оператор перевіряє рівність значення І типу одночасно?",
    options: ["==", "!=", "===", "="],
    correct: "===",
    points: 1
  },
  {
    id: "e8",
    type: "debug",
    text: "У коді нижче є помилка. Визначте та виправте її:",
    code: "const arr = [1, 2, 3, 4, 5];\nconst sum = 0;\nfor (let i = 0; i <= arr.length; i++) {\n  sum += arr[i];\n}\nconsole.log(sum);",
    issue: "Два рядки містять помилки:\n1. `const sum = 0` — константу не можна змінювати в циклі, потрібно `let sum = 0`\n2. `i <= arr.length` → має бути `i < arr.length` (інакше arr[5] === undefined)",
    points: 2
  },
  {
    id: "e9",
    type: "checkbox",
    text: "Які з наступних є falsy-значеннями у JavaScript?",
    options: ["0", "''", "null", "undefined", "false", "[]", "{}"],
    correct: ["0", "''", "null", "undefined", "false"],
    points: 2
  },
  {
    id: "e10",
    type: "radio",
    text: "Що робить оператор typeof?",
    options: [
      "Повертає значення змінної",
      "Повертає рядок із назвою типу змінної",
      "Конвертує значення в інший тип",
      "Перевіряє чи змінна оголошена"
    ],
    correct: "Повертає рядок із назвою типу змінної",
    points: 1
  },
  {
    id: "e11",
    type: "select",
    text: "Яке значення поверне: Boolean(0)?",
    options: ["true", "false", "0", "undefined"],
    correct: "false",
    points: 1
  },
  {
    id: "e12",
    type: "fill",
    text: "Доповніть умовну конструкцію:",
    code: "_____ (score >= 90) {\n  grade = 'A';\n} _____ _____ (score >= 75) {\n  grade = 'B';\n} _____ {\n  grade = 'C';\n}",
    blanks: ["if", "else", "if", "else"],
    context: "Класична конструкція if / else if / else",
    points: 2
  },
  {
    id: "e13",
    type: "radio",
    text: "Що поверне вираз: 5 % 2?",
    options: ["2", "2.5", "1", "0"],
    correct: "1",
    points: 1
  },
  {
    id: "e14",
    type: "code",
    text: "Напишіть функцію, яка приймає число та повертає true якщо воно парне, або false якщо непарне:",
    placeholder: "function isEven(n) {\n  // ваш код\n}",
    validate: (code) => {
      try {
        const fn = new Function(`${code}; return isEven;`)();
        return fn(4) === true && fn(7) === false && fn(0) === true;
      } catch { return false; }
    },
    hint: "Використайте оператор % (остача від ділення)",
    points: 3
  },
  {
    id: "e15",
    type: "radio",
    text: "Яка різниця між var і let?",
    options: [
      "Немає різниці",
      "var має блочну область видимості, let — функціональну",
      "let має блочну область видимості, var — функціональну/глобальну",
      "var не можна перевизначати, let — можна"
    ],
    correct: "let має блочну область видимості, var — функціональну/глобальну",
    points: 1
  },
  {
    id: "e16",
    type: "checkbox",
    text: "Які з наступних є коректними способами оголошення функції в JavaScript?",
    options: [
      "function greet() {}",
      "const greet = () => {}",
      "const greet = function() {}",
      "def greet() {}",
      "fn greet() {}"
    ],
    correct: ["function greet() {}", "const greet = () => {}", "const greet = function() {}"],
    points: 2
  }
];

// ===================== СЕРЕДНІЙ РІВЕНЬ =====================
const MEDIUM_QUESTIONS = [
  {
    id: "m1",
    type: "radio",
    text: "Який метод масиву створює НОВИЙ масив з елементами, що пройшли тест?",
    options: ["map()", "filter()", "forEach()", "reduce()"],
    correct: "filter()",
    points: 1
  },
  {
    id: "m2",
    type: "code",
    text: "Напишіть функцію, яка використовує метод map() для подвоєння кожного елемента масиву:\nПриклад: doubled([1,2,3]) → [2,4,6]",
    placeholder: "function doubled(arr) {\n  // ваш код\n}",
    validate: (code) => {
      try {
        const fn = new Function(`${code}; return doubled;`)();
        const r = fn([1, 2, 3]);
        return JSON.stringify(r) === JSON.stringify([2, 4, 6]);
      } catch { return false; }
    },
    hint: "return arr.map(x => x * 2)",
    points: 3
  },
  {
    id: "m3",
    type: "drag",
    text: "Встановіть відповідність між методом масиву та його описом:",
    pairs: [
      { term: ".map()", def: "Трансформує кожен елемент" },
      { term: ".filter()", def: "Відфільтровує елементи" },
      { term: ".reduce()", def: "Згортає масив в одне значення" },
      { term: ".find()", def: "Знаходить перший збіг" }
    ],
    points: 3
  },
  {
    id: "m4",
    type: "fill",
    text: "Заповніть пропуски у методах роботи з масивами:",
    code: "const nums = [1, 2, 3, 4, 5];\n\n// Отримати парні числа:\nconst evens = nums._____(n => n % 2 === 0);\n\n// Сума всіх елементів:\nconst sum = nums._____(_____, 0);\n\n// Квадрат кожного:\nconst squares = nums._____(n => n * n);",
    blanks: ["filter", "reduce", "(acc, n) => acc + n", "map"],
    context: "filter, reduce (з акумулятором), map",
    points: 3
  },
  {
    id: "m5",
    type: "radio",
    text: "Що виведе console.log після виконання:\nconst obj = {a: 1};\nconst {a, b = 10} = obj;\nconsole.log(a, b);",
    options: ["1 undefined", "1 10", "undefined 10", "Error"],
    correct: "1 10",
    points: 1
  },
  {
    id: "m6",
    type: "checkbox",
    text: "Які з наступних методів масиву повертають НОВИЙ масив?",
    options: ["map()", "filter()", "forEach()", "sort()", "slice()", "push()"],
    correct: ["map()", "filter()", "slice()"],
    points: 2
  },
  {
    id: "m7",
    type: "debug",
    text: "Знайдіть та поясніть помилку в коді:",
    code: "const person = {\n  name: 'Alice',\n  greet: () => {\n    console.log('Hello, ' + this.name);\n  }\n};\nperson.greet(); // виводить: 'Hello, undefined'",
    issue: "Стрілкові функції НЕ мають власного this. У методах об'єкта потрібно використовувати звичайну функцію:\ngreet: function() { console.log('Hello, ' + this.name); }\nабо скорочений запис:\ngreet() { console.log('Hello, ' + this.name); }",
    points: 2
  },
  {
    id: "m8",
    type: "select",
    text: "Що поверне [1,2,3].reduce((acc, val) => acc + val, 0)?",
    options: ["[1,2,3]", "6", "0", "undefined"],
    correct: "6",
    points: 1
  },
  {
    id: "m9",
    type: "radio",
    text: "Як правильно вибрати елемент з id='title' у DOM?",
    options: [
      "document.querySelector('.title')",
      "document.getElementById('title')",
      "document.getElement('title')",
      "document.selectById('title')"
    ],
    correct: "document.getElementById('title')",
    points: 1
  },
  {
    id: "m10",
    type: "code",
    text: "Напишіть функцію, яка використовує деструктуризацію для отримання firstName та lastName з об'єкта person та повертає повне ім'я:\nПриклад: fullName({firstName: 'John', lastName: 'Doe'}) → 'John Doe'",
    placeholder: "function fullName(person) {\n  // деструктуризуйте та поверніть повне ім'я\n}",
    validate: (code) => {
      try {
        const fn = new Function(`${code}; return fullName;`)();
        return fn({ firstName: 'John', lastName: 'Doe' }) === 'John Doe';
      } catch { return false; }
    },
    hint: "const { firstName, lastName } = person;",
    points: 3
  },
  {
    id: "m11",
    type: "drag",
    text: "Встановіть відповідність між DOM-методом та його призначенням:",
    pairs: [
      { term: "querySelector()", def: "Перший елемент за CSS-селектором" },
      { term: "querySelectorAll()", def: "Всі елементи за CSS-селектором" },
      { term: "createElement()", def: "Створити новий DOM-елемент" },
      { term: "addEventListener()", def: "Підписатись на подію" }
    ],
    points: 3
  },
  {
    id: "m12",
    type: "checkbox",
    text: "Які події є частиною браузерного DOM API?",
    options: ["click", "keydown", "DOMContentLoaded", "malloc", "mouseover", "process.exit"],
    correct: ["click", "keydown", "DOMContentLoaded", "mouseover"],
    points: 2
  },
  {
    id: "m13",
    type: "fill",
    text: "Заповніть пропуски для роботи з DOM:",
    code: "// Знайти елемент\nconst btn = document._____('#myBtn');\n\n// Додати обробник події\nbtn._____(\'click\', function() {\n  // змінити текст\n  this._____ = 'Натиснуто!';\n});",
    blanks: ["querySelector", "addEventListener", "textContent"],
    context: "querySelector, addEventListener, textContent",
    points: 2
  },
  {
    id: "m14",
    type: "radio",
    text: "Що таке делегування подій (event delegation)?",
    options: [
      "Видалення обробника події з елемента",
      "Додавання обробника до батьківського елемента для обробки подій дочірніх",
      "Зупинка поширення події",
      "Створення власних подій"
    ],
    correct: "Додавання обробника до батьківського елемента для обробки подій дочірніх",
    points: 1
  },
  {
    id: "m15",
    type: "select",
    text: "Яка властивість об'єкта event повертає елемент, на якому відбулась подія (не той, де стоїть обробник)?",
    options: ["event.target", "event.currentTarget", "event.srcElement", "event.element"],
    correct: "event.target",
    points: 1
  },
  {
    id: "m16",
    type: "debug",
    text: "Що не так у цьому коді валідації форми?",
    code: "const form = document.querySelector('form');\nform.addEventListener('submit', (e) => {\n  const name = document.querySelector('#name').value;\n  if (name === '') {\n    alert('Введіть ім\\'я');\n  }\n  form.submit();\n});",
    issue: "Відсутній e.preventDefault() для зупинки стандартної поведінки форми (перезавантаження сторінки). Також form.submit() потрібно викликати лише якщо валідація пройшла — вона виконається навіть при порожньому імені. Правильно:\nif (name === '') {\n  alert('...');\n  return; // зупиняємось\n}\ne.preventDefault(); // або в самому початку",
    points: 2
  }
];

// ===================== СКЛАДНИЙ РІВЕНЬ =====================
const HARD_QUESTIONS = [
  {
    id: "h1",
    type: "code",
    text: "Реалізуйте клас Stack (стек) з методами push(item), pop() та peek(). peek() повертає верхній елемент без видалення:",
    placeholder: "class Stack {\n  constructor() {\n    // ваш код\n  }\n  push(item) { /* ... */ }\n  pop() { /* ... */ }\n  peek() { /* ... */ }\n}",
    validate: (code) => {
      try {
        const Cls = new Function(`${code}; return Stack;`)();
        const s = new Cls();
        s.push(1); s.push(2); s.push(3);
        return s.peek() === 3 && s.pop() === 3 && s.peek() === 2;
      } catch { return false; }
    },
    hint: "Зберігайте елементи у масиві this.items = []",
    points: 4
  },
  {
    id: "h2",
    type: "drag",
    text: "Встановіть відповідність між концепцією ООП та її описом у JavaScript:",
    pairs: [
      { term: "constructor()", def: "Метод ініціалізації об'єкта" },
      { term: "extends", def: "Наслідування класу від батьківського" },
      { term: "super()", def: "Виклик конструктора батьківського класу" },
      { term: "static", def: "Метод або властивість класу, не екземпляра" }
    ],
    points: 3
  },
  {
    id: "h3",
    type: "fill",
    text: "Заповніть пропуски для реалізації класу з наслідуванням:",
    code: "class Animal {\n  _____(name) {\n    this.name = name;\n  }\n  speak() {\n    return `${this.name} видає звук`;\n  }\n}\n\nclass Dog _____ Animal {\n  constructor(name) {\n    _____();\n  }\n  speak() {\n    return `${this.name} гавкає`;\n  }\n}",
    blanks: ["constructor", "extends", "super(name)"],
    context: "constructor, extends, super(name)",
    points: 3
  },
  {
    id: "h4",
    type: "radio",
    text: "Що виведе цей код?\nclass Counter {\n  #count = 0;\n  increment() { this.#count++; }\n  get value() { return this.#count; }\n}\nconst c = new Counter();\nc.increment(); c.increment();\nconsole.log(c.value);",
    options: ["0", "1", "2", "Error: private field"],
    correct: "2",
    points: 2
  },
  {
    id: "h5",
    type: "debug",
    text: "Знайдіть проблему у коді з Drag & Drop:",
    code: "const draggable = document.querySelector('.item');\nconst dropzone = document.querySelector('.zone');\n\ndraggable.addEventListener('dragstart', (e) => {\n  e.dataTransfer.setData('text', e.target.id);\n});\n\ndropzone.addEventListener('drop', (e) => {\n  const id = e.dataTransfer.getData('text');\n  dropzone.appendChild(document.getElementById(id));\n});",
    issue: "Відсутній обробник dragover з e.preventDefault()!\nБез нього drop-подія НЕ спрацює, оскільки браузер за замовчуванням забороняє drop.\nПотрібно додати:\ndropzone.addEventListener('dragover', (e) => {\n  e.preventDefault();\n});",
    points: 2
  },
  {
    id: "h6",
    type: "checkbox",
    text: "Які твердження про localStorage є ПРАВИЛЬНИМИ?",
    options: [
      "Зберігає дані між сесіями браузера",
      "Обмежений приблизно 5MB",
      "Зберігає дані як рядки",
      "Автоматично конвертує об'єкти у JSON",
      "Доступний із будь-якого домену",
      "Підтримує методи setItem, getItem, removeItem"
    ],
    correct: ["Зберігає дані між сесіями браузера", "Обмежений приблизно 5MB", "Зберігає дані як рядки", "Підтримує методи setItem, getItem, removeItem"],
    points: 3
  },
  {
    id: "h7",
    type: "code",
    text: "Напишіть функцію deepClone(obj), яка створює глибоку копію об'єкта (включаючи вкладені об'єкти), не використовуючи JSON.parse/stringify:\nПриклад: deepClone({a: 1, b: {c: 2}}) → {a: 1, b: {c: 2}} (новий об'єкт)",
    placeholder: "function deepClone(obj) {\n  // ваш код\n}",
    validate: (code) => {
      try {
        const fn = new Function(`${code}; return deepClone;`)();
        const original = { a: 1, b: { c: 2 } };
        const clone = fn(original);
        clone.b.c = 99;
        return original.b.c === 2 && clone.a === 1;
      } catch { return false; }
    },
    hint: "Рекурсія + перевірка typeof obj === 'object'",
    points: 4
  },
  {
    id: "h8",
    type: "drag",
    text: "Встановіть відповідність між асинхронними концепціями JavaScript та їх описом:",
    pairs: [
      { term: "Promise.all()", def: "Чекає завершення всіх Promise" },
      { term: "async/await", def: "Синтаксичний цукор над Promise" },
      { term: "Promise.race()", def: "Повертає результат першого Promise" },
      { term: "setTimeout(fn, 0)", def: "Відкладає виконання до кінця черги" }
    ],
    points: 3
  },
  {
    id: "h9",
    type: "fill",
    text: "Заповніть пропуски для збереження та читання даних з localStorage:",
    code: "// Збереження об'єкта\nconst user = { name: 'Alice', score: 95 };\nlocalStorage._____(\'user\', _____(user));\n\n// Читання\nconst saved = _____(localStorage._____(\'user\'));",
    blanks: ["setItem", "JSON.stringify", "JSON.parse", "getItem"],
    context: "setItem, JSON.stringify, JSON.parse, getItem",
    points: 3
  },
  {
    id: "h10",
    type: "select",
    text: "Що поверне наступний код?\nconst p = new Promise((resolve) => resolve(42));\np.then(v => v * 2).then(v => console.log(v));",
    options: ["42", "84", "Promise {42}", "undefined"],
    correct: "84",
    points: 2
  },
  {
    id: "h11",
    type: "debug",
    text: "Знайдіть проблему у реалізації класу:",
    code: "class EventEmitter {\n  constructor() {\n    this.listeners = {};\n  }\n  \n  on(event, callback) {\n    this.listeners[event] = callback;\n  }\n  \n  emit(event, data) {\n    this.listeners[event](data);\n  }\n}\n\n// Використання:\nconst ee = new EventEmitter();\nee.on('data', d => console.log('1:', d));\nee.on('data', d => console.log('2:', d));\nee.emit('data', 42); // Виводить лише '2: 42'",
    issue: "Метод on() перезаписує обробник замість додавання нового. Потрібно зберігати масив:\non(event, callback) {\n  if (!this.listeners[event]) this.listeners[event] = [];\n  this.listeners[event].push(callback);\n}\nemit(event, data) {\n  (this.listeners[event] || []).forEach(cb => cb(data));\n}",
    points: 3
  },
  {
    id: "h12",
    type: "radio",
    text: "Який патерн проектування реалізує наступний код?\nconst singleton = (() => {\n  let instance;\n  return {\n    getInstance: () => {\n      if (!instance) instance = { count: 0 };\n      return instance;\n    }\n  };\n})();",
    options: ["Factory", "Observer", "Singleton", "Decorator"],
    correct: "Singleton",
    points: 2
  },
  {
    id: "h13",
    type: "checkbox",
    text: "Які з наступних є коректними способами створення Promise?",
    options: [
      "new Promise((resolve, reject) => {})",
      "Promise.resolve(42)",
      "Promise.reject(new Error('fail'))",
      "async function foo() { return 42; }",
      "Promise.create(() => {})",
      "new Async(() => {})"
    ],
    correct: ["new Promise((resolve, reject) => {})", "Promise.resolve(42)", "Promise.reject(new Error('fail'))", "async function foo() { return 42; }"],
    points: 3
  },
  {
    id: "h14",
    type: "code",
    text: "Реалізуйте функцію memoize(fn), яка кешує результати дорогої функції:\nПриклад: const cachedAdd = memoize((a,b) => a+b); cachedAdd(1,2) === 3",
    placeholder: "function memoize(fn) {\n  // ваш код\n}",
    validate: (code) => {
      try {
        const fn = new Function(`${code}; return memoize;`)();
        let calls = 0;
        const expensive = (a, b) => { calls++; return a + b; };
        const cached = fn(expensive);
        cached(1, 2); cached(1, 2); cached(3, 4);
        return calls === 2; // кешовано
      } catch { return false; }
    },
    hint: "const cache = {}; const key = JSON.stringify(args);",
    points: 4
  },
  {
    id: "h15",
    type: "fill",
    text: "Заповніть пропуски в коді Drag & Drop:",
    code: "elem._____(\'dragstart\', (e) => {\n  e.dataTransfer.setData(\'text/plain\', e.target.id);\n});\n\nzone._____(\'dragover\', (e) => {\n  e._____(); // дозволити drop\n});\n\nzone._____(\'drop\', (e) => {\n  const id = e.dataTransfer._____(\'text/plain\');\n  zone.appendChild(document.getElementById(id));\n});",
    blanks: ["addEventListener", "addEventListener", "preventDefault", "addEventListener", "getData"],
    context: "addEventListener x3, preventDefault, getData",
    points: 3
  },
  {
    id: "h16",
    type: "radio",
    text: "Що таке замикання (closure) у JavaScript?",
    options: [
      "Функція без параметрів",
      "Функція, що має доступ до змінних зовнішньої функції навіть після її виконання",
      "Функція, що викликає сама себе",
      "Блокування об'єкта від змін"
    ],
    correct: "Функція, що має доступ до змінних зовнішньої функції навіть після її виконання",
    points: 2
  }
];

// Експорт банку питань
const QUESTION_BANKS = {
  easy: EASY_QUESTIONS,
  medium: MEDIUM_QUESTIONS,
  hard: HARD_QUESTIONS
};
