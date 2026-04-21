/**
 * ============================================================
 * QUIZ ENGINE — Комплексний тест з JavaScript
 * Варіант 15/30
 * ============================================================
 * Демонструє:
 *  ✓ Класи ES6+ (Question, Quiz, Timer, LocalStorageManager)
 *  ✓ Методи масивів (map, filter, sort, forEach)
 *  ✓ Деструктуризація
 *  ✓ Стрілкові функції
 *  ✓ DOM-маніпуляції
 *  ✓ Обробка подій + делегування
 *  ✓ Drag & Drop API
 *  ✓ Робота з формами + валідація
 *  ✓ localStorage
 * ============================================================
 */

// ===================== БАЗОВИЙ КЛАС ПИТАННЯ =====================
class Question {
  /**
   * @param {Object} data — дані питання з банку
   */
  constructor(data) {
    this.id = data.id;
    this.type = data.type;
    this.text = data.text;
    this.points = data.points || 1;
    this.answered = false;
    this.earnedPoints = 0;
  }

  /**
   * Рендерить HTML-розмітку питання у контейнер
   * @param {HTMLElement} container
   */
  render(container) {
    throw new Error('render() must be implemented');
  }

  /**
   * Перевіряє відповідь і повертає { correct: bool, earned: number, feedback: string }
   */
  check() {
    throw new Error('check() must be implemented');
  }

  // Мітка типу для бейджу
  get typeLabel() {
    const labels = {
      radio: '○ Одна відповідь',
      checkbox: '☑ Кілька відповідей',
      select: '▽ Список',
      code: '{ } Написання коду',
      drag: '⇄ Drag & Drop',
      fill: '__ Заповнення пропусків',
      debug: '🐛 Виправлення помилки'
    };
    return labels[this.type] || this.type;
  }

  get typeCssClass() {
    return `type-${this.type}`;
  }
}

// ===================== RADIO QUESTION =====================
class RadioQuestion extends Question {
  constructor(data) {
    super(data);
    this.options = [...data.options];
    this.correct = data.correct;
    // Перемішуємо варіанти відповідей
    this.shuffledOptions = shuffle([...this.options]);
    this.selectedIndex = null; // зберігаємо індекс, не HTML-значення
  }

  render(container) {
    // FIX: value="idx" (number), текст рендеримо через textContent безпечно
    const optionsHTML = this.shuffledOptions.map((opt, i) =>
      `<div class="option-item" data-opt="${i}">
        <input type="radio" name="q_${this.id}" id="opt_${this.id}_${i}" value="${i}" ${this.selectedIndex === i ? 'checked' : ''} />
        <label for="opt_${this.id}_${i}"></label>
      </div>`
    ).join('');

    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text">${escHtml(this.text)}</div>
      <div class="options-list" id="opts_${this.id}">${optionsHTML}</div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;

    // Безпечно встановити текст через textContent (не innerHTML)
    this.shuffledOptions.forEach((opt, i) => {
      const lbl = container.querySelector(`label[for="opt_${this.id}_${i}"]`);
      if (lbl) lbl.textContent = opt;
    });

    const optionsEl = container.querySelector(`#opts_${this.id}`);

    // Делегування подій
    optionsEl.addEventListener('change', (e) => {
      if (e.target.type === 'radio') {
        this.selectedIndex = parseInt(e.target.value);
      }
    });

    optionsEl.addEventListener('click', (e) => {
      const optionItem = e.target.closest('.option-item');
      if (!optionItem || e.target.closest('input, label')) return;
      const input = optionItem.querySelector('input[type="radio"]');
      if (!input) return;
      input.checked = true;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  check() {
    const selectedValue = this.selectedIndex !== null ? this.shuffledOptions[this.selectedIndex] : null;
    const correct = selectedValue === this.correct;
    this.answered = true;
    this.earnedPoints = correct ? this.points : 0;

    // Візуальний фідбек — порівнюємо через textContent
    document.querySelectorAll(`#opts_${this.id} .option-item`).forEach(opt => {
      const lbl = opt.querySelector('label').textContent;
      if (lbl === this.correct) opt.classList.add('correct-ans');
      else if (lbl === selectedValue && !correct) opt.classList.add('wrong-ans');
    });

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${correct ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = correct
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Неправильно. Правильна відповідь: "${this.correct}"`;
    }
    return { correct, earned: this.earnedPoints };
  }
}

// ===================== CHECKBOX QUESTION =====================
class CheckboxQuestion extends Question {
  constructor(data) {
    super(data);
    this.options = [...data.options];
    this.correct = [...data.correct];
    this.shuffledOptions = shuffle([...this.options]);
    this.selectedIndexes = new Set();
  }

  render(container) {
    // FIX: value=index, текст — через textContent
    const optionsHTML = this.shuffledOptions.map((_, i) =>
      `<div class="option-item" data-opt="${i}">
        <input type="checkbox" id="chk_${this.id}_${i}" value="${i}" ${this.selectedIndexes.has(i) ? 'checked' : ''} />
        <label for="chk_${this.id}_${i}"></label>
      </div>`
    ).join('');

    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text">${escHtml(this.text)}</div>
      <div class="options-list" id="opts_${this.id}">${optionsHTML}</div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;

    // Безпечний textContent
    this.shuffledOptions.forEach((opt, i) => {
      const lbl = container.querySelector(`label[for="chk_${this.id}_${i}"]`);
      if (lbl) lbl.textContent = opt;
    });

    const optionsEl = container.querySelector(`#opts_${this.id}`);
    optionsEl.addEventListener('change', (e) => {
      if (e.target.type !== 'checkbox') return;
      const idx = parseInt(e.target.value);
      if (e.target.checked) this.selectedIndexes.add(idx);
      else this.selectedIndexes.delete(idx);
    });

    optionsEl.addEventListener('click', (e) => {
      const optionItem = e.target.closest('.option-item');
      if (!optionItem || e.target.closest('input, label')) return;
      const input = optionItem.querySelector('input[type="checkbox"]');
      if (!input) return;
      input.checked = !input.checked;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  check() {
    const checkboxes = document.querySelectorAll(`#opts_${this.id} input[type="checkbox"]`);
    // FIX: читаємо текст з label по value-індексу, не з .value
    const selected = [];
    checkboxes.forEach(cb => {
      if (cb.checked) selected.push(this.shuffledOptions[parseInt(cb.value)]);
    });

    const correctSet = new Set(this.correct);
    const selectedSet = new Set(selected);
    const correct = correctSet.size === selectedSet.size &&
      [...correctSet].every(v => selectedSet.has(v));

    this.answered = true;
    this.earnedPoints = correct ? this.points : 0;

    // Підсвічуємо через textContent
    document.querySelectorAll(`#opts_${this.id} .option-item`).forEach(opt => {
      const val = opt.querySelector('label').textContent;
      if (this.correct.includes(val)) opt.classList.add('correct-ans');
      else if (selected.includes(val)) opt.classList.add('wrong-ans');
    });

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${correct ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = correct
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Неправильно. Правильні відповіді: ${this.correct.join(', ')}`;
    }
    return { correct, earned: this.earnedPoints };
  }
}

// ===================== SELECT QUESTION =====================
class SelectQuestion extends Question {
  constructor(data) {
    super(data);
    this.options = [...data.options];
    this.correct = data.correct;
    this.shuffledOptions = shuffle([...this.options]);
  }

  render(container) {
    // FIX: value=index, текст через textContent в option
    const optionsHTML = this.shuffledOptions.map((_, i) =>
      `<option value="${i}"></option>`
    ).join('');

    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text">${escHtml(this.text)}</div>
      <div class="form-group">
        <label>Оберіть відповідь:</label>
        <select id="sel_${this.id}">
          <option value="">-- Оберіть --</option>
          ${optionsHTML}
        </select>
      </div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;

    // Безпечно встановити текст через textContent
    const sel = container.querySelector(`#sel_${this.id}`);
    this.shuffledOptions.forEach((opt, i) => {
      sel.options[i + 1].textContent = opt; // +1 бо перший — "-- Оберіть --"
    });
  }

  check() {
    const sel = document.getElementById(`sel_${this.id}`);
    const idx = sel ? sel.value : '';
    // FIX: порівнюємо через індекс
    const selectedValue = idx !== '' ? this.shuffledOptions[parseInt(idx)] : null;
    const correct = selectedValue === this.correct;
    this.answered = true;
    this.earnedPoints = correct ? this.points : 0;

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${correct ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = correct
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Неправильно. Правильна відповідь: "${this.correct}"`;
    }
    return { correct, earned: this.earnedPoints };
  }
}

// ===================== CODE QUESTION =====================
class CodeQuestion extends Question {
  constructor(data) {
    super(data);
    this.placeholder = data.placeholder || '';
    this.validateFn = data.validate;
    this.hint = data.hint || '';
    this.lastResult = null;
  }

  render(container) {
    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text" style="white-space:pre-wrap">${escHtml(this.text)}</div>
      <textarea class="code-input" id="code_${this.id}"
        spellcheck="false" autocorrect="off" autocapitalize="off"
        rows="8"></textarea>
      <button class="check-btn" id="runBtn_${this.id}">▶ Запустити перевірку</button>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;
    // FIX: встановлюємо placeholder через JS property (не HTML attr) — без HTML-entities
    container.querySelector(`#code_${this.id}`).placeholder = this.placeholder;

    // Динамічна перевірка при натисканні кнопки
    document.getElementById(`runBtn_${this.id}`).addEventListener('click', () => {
      this._runCheck();
    });
  }

  _runCheck() {
    const code = document.getElementById(`code_${this.id}`).value;
    let passed = false;
    try {
      passed = this.validateFn(code);
    } catch (e) {
      passed = false;
    }
    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${passed ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = passed
        ? `✓ Тести пройдено! Код працює правильно.`
        : `✗ Тести не пройдено. Підказка: ${this.hint}`;
    }
    this.lastResult = passed;
  }

  check() {
    const code = document.getElementById(`code_${this.id}`)?.value || '';
    let passed = false;
    try { passed = this.validateFn(code); } catch {}
    this.answered = true;
    this.earnedPoints = passed ? this.points : 0;

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${passed ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = passed
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Код не пройшов тести. Підказка: ${this.hint}`;
    }
    return { correct: passed, earned: this.earnedPoints };
  }
}

// ===================== DRAG & DROP QUESTION =====================
class DragQuestion extends Question {
  constructor(data) {
    super(data);
    this.pairs = data.pairs; // [{term, def}]
    this.shuffledDefs = shuffle(this.pairs.map(p => p.def));
    this.dropState = {}; // termIndex -> def
  }

  render(container) {
    const terms = this.pairs.map(p => p.term);

    // FIX: data-def тільки для ідентифікації; зберігаємо реальне значення на елементі окремо
    const dragItemsHTML = this.shuffledDefs.map((_, i) =>
      `<div class="drag-item" draggable="true" id="ditem_${this.id}_${i}">
      </div>`
    ).join('');

    const dropZonesHTML = terms.map((_, i) =>
      `<div class="drop-zone" id="dzone_${this.id}_${i}" data-term-idx="${i}">
        <span class="drop-zone-label"></span>
        <span class="drop-zone-value" style="color:var(--accent2); font-family:var(--mono); font-size:12px;"></span>
      </div>`
    ).join('');

    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text">${escHtml(this.text)}</div>
      <div class="drag-container">
        <div class="drag-source">
          <div class="drag-label">// Перетягніть відповіді</div>
          <div id="dragSrc_${this.id}">${dragItemsHTML}</div>
        </div>
        <div class="drag-targets">
          <div class="drag-label">// Зони для drop</div>
          ${dropZonesHTML}
        </div>
      </div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;

    // FIX: текст через textContent; зберігаємо def як JS властивість (не data-attribute)
    this.shuffledDefs.forEach((def, i) => {
      const el = document.getElementById(`ditem_${this.id}_${i}`);
      el.textContent = def;
      el._defValue = def; // власна JS-властивість — не проходить через HTML encoding
    });
    terms.forEach((term, i) => {
      const zone = document.getElementById(`dzone_${this.id}_${i}`);
      zone.querySelector('.drop-zone-label').textContent = `${term} →`;
    });

    this._initDragDrop();
  }

  _initDragDrop() {
    const items = document.querySelectorAll(`[id^="ditem_${this.id}_"]`);
    const zones = document.querySelectorAll(`[id^="dzone_${this.id}_"]`);

    items.forEach(item => {
      item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.id);
        item.classList.add('dragging');
      });
      item.addEventListener('dragend', () => item.classList.remove('dragging'));
    });

    zones.forEach(zone => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });
      zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        const draggedId = e.dataTransfer.getData('text/plain');
        const draggedEl = document.getElementById(draggedId);
        if (!draggedEl) return;

        // Якщо у зоні вже є елемент — повертаємо до джерела
        const existing = zone.querySelector('.drag-item');
        if (existing) {
          document.getElementById(`dragSrc_${this.id}`).appendChild(existing);
        }

        zone.appendChild(draggedEl);
        const termIdx = parseInt(zone.dataset.termIdx);
        // FIX: читаємо JS-властивість, а не dataset
        this.dropState[termIdx] = draggedEl._defValue;
      });
    });
  }

  check() {
    let allCorrect = true;
    this.pairs.forEach((pair, i) => {
      if (this.dropState[i] !== pair.def) allCorrect = false;
    });

    this.answered = true;
    this.earnedPoints = allCorrect ? this.points : 0;

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      const correctAnswer = this.pairs.map(p => `${p.term} → ${p.def}`).join(' | ');
      fb.className = `feedback-box show ${allCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = allCorrect
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Є помилки. Правильні відповідності: ${correctAnswer}`;
    }
    return { correct: allCorrect, earned: this.earnedPoints };
  }
}

// ===================== FILL-IN-THE-BLANK QUESTION =====================
class FillQuestion extends Question {
  constructor(data) {
    super(data);
    this.code = data.code;
    this.blanks = data.blanks; // масив правильних відповідей
    this.context = data.context || '';
  }

  render(container) {
    // FIX: НЕ екрануємо код перед підстановкою <input> тегів;
    // замість цього спочатку вставляємо inputs через placeholder рядки, потім escHtml тільки текстові частини
    let blankIdx = 0;
    const PLACEHOLDER = '\x00BLANK\x00';
    const rawWithPlaceholders = this.code.replace(/_{3,}/g, () => {
      const idx = blankIdx++;
      return `${PLACEHOLDER}${idx}${PLACEHOLDER}`;
    });

    // Тепер екрануємо весь рядок (безпечно)
    const escaped = escHtml(rawWithPlaceholders);

    // Замінюємо placeholder-и на реальні <input>
    const codeWithInputs = escaped.replace(/\x00BLANK\x00(\d+)\x00BLANK\x00/g, (_, idx) =>
      `<input class="fill-input" id="fill_${this.id}_${idx}" 
        data-idx="${idx}" spellcheck="false" autocomplete="off" />`
    );

    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text" style="white-space:pre-wrap">${escHtml(this.text)}</div>
      <div class="code-block" style="white-space:pre-wrap">${codeWithInputs}</div>
      <div style="font-family:var(--mono); font-size:11px; color:var(--text-muted); margin-top:8px;">
        💡 ${escHtml(this.context)}
      </div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;

    // Встановити placeholder через JS property
    for (let i = 0; i < this.blanks.length; i++) {
      const inp = container.querySelector(`#fill_${this.id}_${i}`);
      if (inp) inp.placeholder = '...';
    }
  }

  check() {
    let allCorrect = true;
    const wrongOnes = [];

    this.blanks.forEach((correct, i) => {
      const input = document.getElementById(`fill_${this.id}_${i}`);
      if (!input) { allCorrect = false; return; }
      const val = input.value.trim();
      const isCorrect = val.toLowerCase() === correct.toLowerCase();
      if (!isCorrect) {
        allCorrect = false;
        wrongOnes.push(`пропуск ${i+1}: очікувалось "${correct}", отримано "${val}"`);
      }
      input.style.borderColor = isCorrect ? 'var(--success)' : 'var(--danger)';
      input.style.color = isCorrect ? 'var(--success)' : 'var(--danger)';
    });

    this.answered = true;
    this.earnedPoints = allCorrect ? this.points : 0;

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${allCorrect ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.textContent = allCorrect
        ? `✓ Правильно! +${this.points} балів`
        : `✗ Помилки: ${wrongOnes.join('; ')}`;
    }
    return { correct: allCorrect, earned: this.earnedPoints };
  }
}

// ===================== DEBUG QUESTION =====================
class DebugQuestion extends Question {
  constructor(data) {
    super(data);
    this.code = data.code;
    this.issue = data.issue;
  }

  render(container) {
    container.innerHTML = `
      <div class="question-type-badge ${this.typeCssClass}">${this.typeLabel}</div>
      <div class="question-text">${escHtml(this.text)}</div>
      <div class="code-block">${syntaxHighlight(this.code)}</div>
      <div class="form-group">
        <label>Опишіть помилку та як її виправити:</label>
        <textarea class="code-input" id="debug_${this.id}" rows="5"
          placeholder="Знайдіть помилку та опишіть виправлення..."
          spellcheck="false"></textarea>
      </div>
      <div class="feedback-box" id="fb_${this.id}"></div>
    `;
  }

  check() {
    const answer = document.getElementById(`debug_${this.id}`)?.value?.trim() || '';
    // Базова перевірка: чи є щось написано (мін 15 символів)
    const hasAnswer = answer.length >= 15;
    this.answered = true;
    this.earnedPoints = hasAnswer ? this.points : 0;

    const fb = document.getElementById(`fb_${this.id}`);
    if (fb) {
      fb.className = `feedback-box show ${hasAnswer ? 'feedback-correct' : 'feedback-wrong'}`;
      fb.innerHTML = hasAnswer
        ? `✓ Відповідь зараховано (+${this.points} балів).<br><strong>Еталонна відповідь:</strong> ${escHtml(this.issue)}`
        : `✗ Відповідь занадто коротка (мін. 15 символів).<br><strong>Правильна відповідь:</strong> ${escHtml(this.issue)}`;
    }
    return { correct: hasAnswer, earned: this.earnedPoints };
  }
}

// ===================== ФАБРИКА ПИТАНЬ =====================
/**
 * Створює екземпляр правильного класу питання залежно від type
 * @param {Object} data
 * @returns {Question}
 */
function createQuestion(data) {
  const map = {
    radio: RadioQuestion,
    checkbox: CheckboxQuestion,
    select: SelectQuestion,
    code: CodeQuestion,
    drag: DragQuestion,
    fill: FillQuestion,
    debug: DebugQuestion
  };
  const Cls = map[data.type];
  if (!Cls) throw new Error(`Unknown question type: ${data.type}`);
  return new Cls(data);
}

// ===================== КЛАС ТАЙМЕРА =====================
class Timer {
  /**
   * @param {number} seconds — тривалість
   * @param {Function} onTick — колбек кожну секунду: (remaining) => void
   * @param {Function} onEnd — колбек при завершенні
   */
  constructor(seconds, onTick, onEnd) {
    this.total = seconds;
    this.remaining = seconds;
    this.onTick = onTick;
    this.onEnd = onEnd;
    this._timer = null;
  }

  start() {
    this._timer = setInterval(() => {
      this.remaining--;
      this.onTick(this.remaining);
      if (this.remaining <= 0) {
        this.stop();
        this.onEnd();
      }
    }, 1000);
  }

  stop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  get elapsed() { return this.total - this.remaining; }

  static format(seconds) {
    const m = String(Math.floor(Math.abs(seconds) / 60)).padStart(2, '0');
    const s = String(Math.abs(seconds) % 60).padStart(2, '0');
    return `${m}:${s}`;
  }
}

// ===================== LocalStorage менеджер =====================
class LocalStorageManager {
  static RESULTS_KEY = 'jsQuizResults';

  /**
   * Зберегти результат спроби
   * @param {Object} result
   */
  static save(result) {
    const history = LocalStorageManager.load();
    history.unshift({
      ...result,
      date: new Date().toLocaleString('uk-UA')
    });
    // Зберігаємо не більше 20 записів
    localStorage.setItem(LocalStorageManager.RESULTS_KEY, JSON.stringify(history.slice(0, 20)));
  }

  /**
   * Завантажити історію результатів
   * @returns {Array}
   */
  static load() {
    try {
      return JSON.parse(localStorage.getItem(LocalStorageManager.RESULTS_KEY)) || [];
    } catch {
      return [];
    }
  }

  static clear() {
    localStorage.removeItem(LocalStorageManager.RESULTS_KEY);
  }
}

// ===================== КЛАС QUIZ =====================
class Quiz {
  /**
   * @param {string} difficulty — 'easy' | 'medium' | 'hard'
   * @param {string} userName
   * @param {string} userGroup
   */
  constructor(difficulty, userName, userGroup) {
    this.difficulty = difficulty;
    this.userName = userName;
    this.userGroup = userGroup;
    this.currentIndex = 0;
    this.score = 0;
    this.correctCount = 0;
    this.maxScore = 0;
    this.questions = [];
    this.answers = []; // {correct, earned}
    this.timer = null;
    this.startTime = Date.now();
  }

  /**
   * Ініціалізація: вибрати 10 випадкових питань з банку
   */
  init() {
    const bank = QUESTION_BANKS[this.difficulty];
    const selected = shuffle([...bank]).slice(0, 10);
    this.questions = selected.map(data => createQuestion(data));
    this.maxScore = this.questions.reduce((sum, q) => sum + q.points, 0);
    this.answers = new Array(this.questions.length).fill(null);
  }

  get total() { return this.questions.length; }
  get current() { return this.questions[this.currentIndex]; }

  /**
   * Перейти до наступного питання
   * @returns {boolean} чи є наступне
   */
  next() {
    if (this.currentIndex < this.total - 1) {
      this.currentIndex++;
      return true;
    }
    return false;
  }

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      return true;
    }
    return false;
  }

  /**
   * Перевірити поточне питання
   */
  checkCurrent() {
    const q = this.current;
    if (q.answered) return this.answers[this.currentIndex];
    const result = q.check();
    this.answers[this.currentIndex] = result;
    this.score += result.earned;
    if (result.correct) this.correctCount++;
    return result;
  }

  get isFinished() {
    return this.answers.every(a => a !== null);
  }

  get percent() {
    return Math.round((this.score / this.maxScore) * 100);
  }

  getGrade() {
    const p = this.percent;
    if (p >= 90) return { label: 'Відмінно! 🏆', color: '#10b981' };
    if (p >= 75) return { label: 'Добре! 👍', color: '#06b6d4' };
    if (p >= 60) return { label: 'Задовільно', color: '#f59e0b' };
    return { label: 'Потрібно повторити', color: '#ef4444' };
  }
}

// ===================== ДОПОМІЖНІ ФУНКЦІЇ =====================

/**
 * Fisher-Yates перемішування масиву
 * @param {Array} arr
 * @returns {Array} нова перемішана копія
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Екранування HTML спецсимволів
 * @param {string} str
 * @returns {string}
 */
function escHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Базове синтаксичне підсвічування коду
 * @param {string} code
 * @returns {string} HTML
 */
function syntaxHighlight(code) {
  // FIX: escHtml першим, потім підсвічуємо вже екрановані токени
  const esc = escHtml(code);
  return esc
    // ключові слова (після escHtml => стрілка => =&gt;)
    .replace(/\b(const|let|var|function|class|return|if|else|for|while|new|this|extends|super|static|async|await)\b/g,
      '<span class="kw">$1</span>')
    .replace(/=&gt;/g, '<span class="kw">=&gt;</span>')
    // вбудовані об'єкти
    .replace(/\b(console|document|window|localStorage|Promise|Array|Object|Math|JSON)\b/g,
      '<span class="fn">$1</span>')
    // рядки в одинарних лапках &#39;...&#39;
    .replace(/(&#39;[^<]*?&#39;)/g, '<span class="str">$1</span>')
    // рядки в подвійних лапках &quot;...&quot;
    .replace(/(&quot;[^<]*?&quot;)/g, '<span class="str">$1</span>')
    // числа
    .replace(/\b(\d+\.?\d*)\b/g, '<span class="num">$1</span>')
    // коментарі \/\/ ...
    .replace(/(\/\/[^\n]*)/g, '<span class="cm">$1</span>');
}

// ===================== СТАН ЗАСТОСУНКУ =====================
let currentQuiz = null;
let selectedDifficulty = null;

// ===================== ОБРОБНИКИ ФОРМИ (валідація) =====================

/**
 * Вибір рівня складності
 * @param {'easy'|'medium'|'hard'} diff
 */
function selectDifficulty(diff) {
  selectedDifficulty = diff;

  // Оновлення стилів карток
  ['easy', 'medium', 'hard'].forEach(d => {
    const el = document.getElementById(`diff${d.charAt(0).toUpperCase() + d.slice(1)}`);
    el.className = 'diff-card';
  });

  const names = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const card = document.getElementById(`diff${names[diff]}`);
  card.className = `diff-card selected-${diff}`;

  document.getElementById('errDiff').style.display = 'none';
}

/**
 * Валідація та запуск тесту
 */
function startQuiz() {
  const nameEl = document.getElementById('inputName');
  const groupEl = document.getElementById('inputGroup');
  const nameErr = document.getElementById('errName');
  const groupErr = document.getElementById('errGroup');
  const diffErr = document.getElementById('errDiff');

  let valid = true;

  // Валідація імені
  if (!nameEl.value.trim() || nameEl.value.trim().length < 3) {
    nameEl.classList.add('invalid');
    nameErr.classList.add('show');
    valid = false;
  } else {
    nameEl.classList.remove('invalid');
    nameEl.classList.add('valid');
    nameErr.classList.remove('show');
  }

  // Валідація групи
  if (!groupEl.value.trim() || groupEl.value.trim().length < 2) {
    groupEl.classList.add('invalid');
    groupErr.classList.add('show');
    valid = false;
  } else {
    groupEl.classList.remove('invalid');
    groupEl.classList.add('valid');
    groupErr.classList.remove('show');
  }

  // Валідація рівня
  if (!selectedDifficulty) {
    diffErr.style.display = 'block';
    valid = false;
  }

  if (!valid) return;

  const userName = nameEl.value.trim();
  const userGroup = groupEl.value.trim();

  // Оновлення header
  document.getElementById('headerName').textContent = userName;
  document.getElementById('headerGroup').textContent = userGroup;
  document.getElementById('footerUser').textContent = `${userName} • ${userGroup}`;

  // Ініціалізація тесту
  currentQuiz = new Quiz(selectedDifficulty, userName, userGroup);
  currentQuiz.init();

  // Запуск таймера (15 хв)
  const timerBadge = document.getElementById('timerBadge');
  const timerDisplay = document.getElementById('timerDisplay');
  timerBadge.classList.remove('hidden');

  currentQuiz.timer = new Timer(
    15 * 60,
    (remaining) => {
      timerDisplay.textContent = Timer.format(remaining);
      timerBadge.className = `timer-badge${remaining < 120 ? ' danger' : remaining < 300 ? ' warning' : ''}`;
    },
    () => {
      // Час вийшов — автоматично завершуємо
      finishQuiz();
    }
  );
  currentQuiz.timer.start();

  // Перехід до екрану тесту
  showScreen('screenQuiz');
  renderQuestion();
}

// ===================== РЕНДЕРИНГ ПИТАНЬ =====================

function renderQuestion() {
  const q = currentQuiz.current;
  const idx = currentQuiz.currentIndex;
  const total = currentQuiz.total;
  const diffNames = { easy: 'Початковий', medium: 'Середній', hard: 'Складний' };

  // Оновлення meta-інфо
  document.getElementById('qNum').textContent = idx + 1;
  document.getElementById('qTotal').textContent = total;
  document.getElementById('qLevel').textContent = diffNames[currentQuiz.difficulty];
  document.getElementById('currentScore').textContent = currentQuiz.score;

  // Progress bar
  const pct = ((idx) / total) * 100;
  document.getElementById('progressFill').style.width = `${pct}%`;

  // Кнопки навігації
  document.getElementById('btnPrev').disabled = idx === 0;
  document.getElementById('btnNext').textContent = idx === total - 1 ? 'Завершити ✓' : 'Далі →';

  // Заголовок питання
  const container = document.getElementById('questionContainer');
  container.innerHTML = `
    <div class="question-card">
      <div class="question-num">Питання ${idx + 1} / ${total} &nbsp;•&nbsp; ${q.points} ${q.points === 1 ? 'бал' : 'балів'}</div>
      <div id="qBody_${q.id}"></div>
    </div>
  `;

  // Рендеримо тіло питання
  q.render(document.getElementById(`qBody_${q.id}`));
}

// ===================== НАВІГАЦІЯ =====================

function nextQuestion() {
  // Перевіряємо поточне питання
  currentQuiz.checkCurrent();
  document.getElementById('currentScore').textContent = currentQuiz.score;

  if (currentQuiz.currentIndex === currentQuiz.total - 1) {
    // Останнє питання — завершуємо
    setTimeout(finishQuiz, 600);
    return;
  }

  currentQuiz.next();
  renderQuestion();
}

function prevQuestion() {
  if (currentQuiz.prev()) {
    renderQuestion();
  }
}

// ===================== ЗАВЕРШЕННЯ ТЕСТУ =====================

function finishQuiz() {
  // FIX: зберігаємо elapsed ДО зупинки таймера
  const elapsed = currentQuiz.timer ? Timer.format(currentQuiz.timer.elapsed) : '00:00';
  if (currentQuiz.timer) currentQuiz.timer.stop();

  // Перевіряємо непідтверджені питання
  currentQuiz.questions.forEach((q, i) => {
    if (!q.answered) {
      q.answered = true;
      currentQuiz.answers[i] = { correct: false, earned: 0 };
    }
  });

  // Progress bar 100%
  document.getElementById('progressFill').style.width = '100%';

  const { score, correctCount, total, maxScore, percent, difficulty, userName, userGroup } = currentQuiz;
  const grade = currentQuiz.getGrade();

  // Анімація кола результату
  const circumference = 414.7;
  const offset = circumference - (percent / 100) * circumference;
  setTimeout(() => {
    const circle = document.getElementById('scoreCircle');
    if (circle) {
      circle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)';
      circle.style.strokeDashoffset = offset;
    }
  }, 300);

  document.getElementById('resultPercent').textContent = `${percent}%`;
  document.getElementById('resultPercent').style.color = grade.color;
  document.getElementById('resultTitle').textContent = grade.label;
  document.getElementById('resultSubtitle').textContent =
    `${userName} • ${userGroup} • ${['Початковий','Середній','Складний'][['easy','medium','hard'].indexOf(difficulty)]} рівень`;
  document.getElementById('statCorrect').textContent = correctCount;
  document.getElementById('statWrong').textContent = total - correctCount;
  document.getElementById('statScore').textContent = `${score}/${maxScore}`;

  // Зберегти в localStorage
  LocalStorageManager.save({
    name: userName,
    group: userGroup,
    difficulty,
    score,
    maxScore,
    percent,
    correct: correctCount,
    total,
    elapsed: elapsed
  });

  showScreen('screenResults');
}

// ===================== РЕЗУЛЬТАТИ / ПЕРЕЗАПУСК =====================

function restartQuiz() {
  currentQuiz = null;
  selectedDifficulty = null;
  document.getElementById('timerBadge').classList.add('hidden');
  document.getElementById('timerDisplay').textContent = '00:00';
  // Скидаємо форму
  document.getElementById('inputName').classList.remove('valid', 'invalid');
  document.getElementById('inputGroup').classList.remove('valid', 'invalid');
  document.getElementById('historySection').style.display = 'none';
  ['easy', 'medium', 'hard'].forEach(d => {
    const el = document.getElementById(`diff${d.charAt(0).toUpperCase() + d.slice(1)}`);
    if (el) el.className = 'diff-card';
  });
  showScreen('screenWelcome');
}

function showHistory() {
  const section = document.getElementById('historySection');
  const list = document.getElementById('historyList');
  const history = LocalStorageManager.load();

  if (!history.length) {
    list.innerHTML = '<div style="color:var(--text-muted);font-family:var(--mono);font-size:12px;">// Ще немає збережених результатів</div>';
  } else {
    list.innerHTML = history.map((r, i) =>
      `<div class="history-item">
        <span><strong>#${i+1}</strong> ${r.name} • ${r.group}</span>
        <span style="color:${r.percent>=75?'var(--success)':r.percent>=60?'var(--accent3)':'var(--danger)'}">
          ${r.percent}% (${r.score}/${r.maxScore}) • ${r.date}
        </span>
      </div>`
    ).join('');
  }

  section.style.display = section.style.display === 'none' ? 'block' : 'none';
}

// ===================== ПЕРЕКЛЮЧЕННЯ ЕКРАНІВ =====================

/**
 * Показати екран за id
 * @param {string} screenId
 */
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===================== REAL-TIME ВАЛІДАЦІЯ ФОРМИ =====================
document.addEventListener('DOMContentLoaded', () => {
  const nameEl = document.getElementById('inputName');
  const groupEl = document.getElementById('inputGroup');

  nameEl.addEventListener('input', () => {
    const valid = nameEl.value.trim().length >= 3;
    nameEl.classList.toggle('valid', valid);
    nameEl.classList.toggle('invalid', !valid && nameEl.value.length > 0);
    document.getElementById('errName').classList.toggle('show', !valid && nameEl.value.length > 0);
  });

  groupEl.addEventListener('input', () => {
    const valid = groupEl.value.trim().length >= 2;
    groupEl.classList.toggle('valid', valid);
    groupEl.classList.toggle('invalid', !valid && groupEl.value.length > 0);
    document.getElementById('errGroup').classList.toggle('show', !valid && groupEl.value.length > 0);
  });

  // Обробка submit форми через Enter
  document.getElementById('userForm').addEventListener('submit', (e) => {
    e.preventDefault();
    startQuiz();
  });
});
