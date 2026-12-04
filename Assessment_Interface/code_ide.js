/**
 * SkillBridge Personal Code IDE Engine (CodeMirror 5 + Native Smart Fallback)
 * -------------------------------------------------------------------------
 * Upgrades the plain textarea into a full IDE editing experience:
 * - Syntax highlighting per active language (JS, Python, Java, C++, C)
 * - Auto-closing brackets/quotes (), {}, [], "", '' + Backspace pair deletion
 * - Smart brace expansion on Enter ({|} -> indented block) + Python ':' indent
 * - Line numbers gutter, active line highlight, matching bracket highlights
 * - Tab / Shift+Tab multi-line indent/outdent + Ctrl+/ comment toggle
 * - Language-aware keyword & identifier autocomplete (auto + Ctrl+Space)
 * - Live cursor position telemetry (Ln X, Col Y)
 */
(function (global) {
  'use strict';

  const MODE_MAP = {
    javascript: 'javascript',
    python: 'python',
    java: 'text/x-java',
    cpp: 'text/x-c++src',
    c: 'text/x-csrc'
  };

  const LANG_KEYWORDS = {
    javascript: [
      'function', 'const', 'let', 'return', 'for', 'while', 'if', 'else', 'break', 'continue',
      'Math.max', 'Math.min', 'Math.floor', 'Math.ceil', 'Math.abs', 'Math.round',
      'Array.from', 'new Map()', 'new Set()', 'length', 'push', 'pop', 'shift', 'unshift',
      'slice', 'splice', 'filter', 'map', 'reduce', 'sort', 'includes', 'indexOf', 'join', 'split'
    ],
    python: [
      'def', 'return', 'for', 'while', 'if', 'elif', 'else', 'in', 'not', 'and', 'or', 'pass', 'break', 'continue',
      'range', 'len', 'enumerate', 'zip', 'sorted', 'reversed', 'sum', 'min', 'max', 'abs', 'round',
      'append', 'pop', 'extend', 'items', 'keys', 'values', 'get', 'set()', 'dict()',
      'collections', 'deque', 'Counter', 'defaultdict', 'bisect_left', 'bisect_right'
    ],
    java: [
      'public', 'private', 'class', 'static', 'void', 'return', 'int', 'long', 'double', 'boolean', 'String',
      'for', 'while', 'if', 'else', 'new', 'length', 'size()', 'charAt', 'substring', 'toCharArray',
      'ArrayList<>', 'HashMap<>', 'HashSet<>', 'ArrayDeque<>', 'Arrays.sort', 'Arrays.binarySearch',
      'Math.max', 'Math.min', 'Math.abs', 'StringBuilder', 'Collections.sort', 'getOrDefault', 'put', 'add', 'contains'
    ],
    cpp: [
      'class', 'public', 'return', 'int', 'long', 'double', 'bool', 'string', 'auto', 'const', 'for', 'while', 'if', 'else',
      'vector<int>', 'vector<string>', 'unordered_map<int, int>', 'unordered_set<int>', 'deque<int>',
      'push_back', 'pop_back', 'emplace_back', 'size()', 'empty()', 'begin()', 'end()', 'sort', 'lower_bound', 'upper_bound',
      'max', 'min', 'abs', 'count', 'find'
    ],
    c: [
      '#include <stdio.h>', '#include <stdlib.h>', '#include <string.h>', '#include <stdbool.h>',
      'int', 'long', 'double', 'char', 'bool', 'void', 'return', 'for', 'while', 'if', 'else', 'break', 'continue',
      'malloc', 'calloc', 'realloc', 'free', 'sizeof', 'strlen', 'strcmp', 'strcpy', 'strdup', 'memcpy', 'memset',
      'printf', 'NULL', 'true', 'false'
    ]
  };

  let cmInstance = null;
  let activeLang = 'javascript';
  let onChangeHandler = null;
  let onCursorHandler = null;
  let isSyncingProgrammatic = false;
  let cmLoadPromise = null;
  let pendingTextareaId = null;

  const CM_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.18/';
  const CM_SCRIPTS = [
    CM_BASE + 'codemirror.min.js',
    CM_BASE + 'mode/clike/clike.min.js',
    CM_BASE + 'mode/javascript/javascript.min.js',
    CM_BASE + 'mode/python/python.min.js',
    CM_BASE + 'addon/edit/closebrackets.min.js',
    CM_BASE + 'addon/edit/matchbrackets.min.js',
    CM_BASE + 'addon/selection/active-line.min.js',
    CM_BASE + 'addon/comment/comment.min.js',
    CM_BASE + 'addon/hint/show-hint.min.js'
  ];

  function loadScriptSeq(urls) {
    return urls.reduce((p, src) => p.then(() => new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.head.appendChild(s);
    })), Promise.resolve());
  }

  function ensureCodeMirrorLoaded() {
    if (global.CodeMirror) return Promise.resolve(true);
    if (cmLoadPromise) return cmLoadPromise;
    cmLoadPromise = loadScriptSeq(CM_SCRIPTS).then(() => {
      if (global.CodeMirror && pendingTextareaId && !cmInstance) {
        const ta = document.getElementById(pendingTextareaId);
        if (ta) upgradeTextareaToCodeMirror(ta);
      }
      return Boolean(global.CodeMirror);
    });
    return cmLoadPromise;
  }

  if (typeof window !== 'undefined') {
    const startWarm = () => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => ensureCodeMirrorLoaded(), { timeout: 1500 });
      } else {
        setTimeout(() => ensureCodeMirrorLoaded(), 400);
      }
    };
    if (document.readyState === 'complete') startWarm();
    else window.addEventListener('load', startWarm, { once: true });
  }
  let fallbackWired = false;

  const PAIR_MAP = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
  const CLOSE_SET = new Set([')', ']', '}', '"', "'"]);

  function buildCustomHints(cm) {
    const cur = cm.getCursor();
    const token = cm.getTokenAt(cur);
    const word = token.string.trim();
    const start = token.string.startsWith(' ') ? token.start + 1 : token.start;
    const from = global.CodeMirror.Pos(cur.line, start);
    const to = cur;

    const pool = new Set(LANG_KEYWORDS[activeLang] || []);
    // Also add words present in document
    const docWords = cm.getValue().match(/[A-Za-z_#][A-Za-z0-9_.<>]*/g) || [];
    docWords.forEach(w => { if (w.length >= 2) pool.add(w); });

    const prefix = word.toLowerCase();
    const list = Array.from(pool).filter(item =>
      item.toLowerCase().startsWith(prefix) && item !== word
    ).slice(0, 12);

    return { list, from, to };
  }

  function handleSmartEnter(cm) {
    const cur = cm.getCursor();
    const line = cm.getLine(cur.line) || '';
    const before = line.slice(0, cur.ch);
    const after = line.slice(cur.ch);
    const baseIndent = (before.match(/^\s*/) || [''])[0];
    const trimmedBefore = before.trimEnd();
    const trimmedAfter = after.trimStart();

    // Expand `{|}` or `(|)` or `[|]` onto 3 nicely indented lines
    const openBraceMatch =
      (trimmedBefore.endsWith('{') && trimmedAfter.startsWith('}')) ||
      (trimmedBefore.endsWith('[') && trimmedAfter.startsWith(']')) ||
      (trimmedBefore.endsWith('(') && trimmedAfter.startsWith(')'));

    if (openBraceMatch) {
      const innerIndent = baseIndent + '    ';
      cm.replaceSelection(`\n${innerIndent}\n${baseIndent}`, 'end');
      cm.setCursor({ line: cur.line + 1, ch: innerIndent.length });
      return;
    }

    // Increase indent automatically after `{` or Python `:`
    if (trimmedBefore.endsWith('{') || (activeLang === 'python' && trimmedBefore.endsWith(':'))) {
      const innerIndent = baseIndent + '    ';
      cm.replaceSelection(`\n${innerIndent}`, 'end');
      return;
    }

    cm.replaceSelection(`\n${baseIndent}`, 'end');
  }

  function initFallbackIde(textarea) {
    if (fallbackWired) return;
    fallbackWired = true;

    const emitInput = () => {
      if (onChangeHandler) onChangeHandler(textarea.value);
      if (onCursorHandler) {
        const upto = textarea.value.slice(0, textarea.selectionStart);
        const lines = upto.split('\n');
        onCursorHandler(lines.length, lines[lines.length - 1].length + 1);
      }
    };

    textarea.addEventListener('keydown', (e) => {
      const s = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;

      if (e.key === 'Tab') {
        e.preventDefault();
        textarea.value = val.slice(0, s) + '    ' + val.slice(end);
        textarea.selectionStart = textarea.selectionEnd = s + 4;
        emitInput();
        return;
      }

      if (PAIR_MAP[e.key] && s === end) {
        const nextChar = val[s];
        if ((e.key === '"' || e.key === "'") && nextChar === e.key) {
          e.preventDefault();
          textarea.selectionStart = textarea.selectionEnd = s + 1;
          return;
        }
        e.preventDefault();
        textarea.value = val.slice(0, s) + e.key + PAIR_MAP[e.key] + val.slice(end);
        textarea.selectionStart = textarea.selectionEnd = s + 1;
        emitInput();
        return;
      }

      if (CLOSE_SET.has(e.key) && s === end && val[s] === e.key) {
        e.preventDefault();
        textarea.selectionStart = textarea.selectionEnd = s + 1;
        return;
      }

      if (e.key === 'Backspace' && s === end && s > 0) {
        const prev = val[s - 1];
        const next = val[s];
        if (PAIR_MAP[prev] && PAIR_MAP[prev] === next) {
          e.preventDefault();
          textarea.value = val.slice(0, s - 1) + val.slice(s + 1);
          textarea.selectionStart = textarea.selectionEnd = s - 1;
          emitInput();
          return;
        }
      }

      if (e.key === 'Enter') {
        const lineStart = val.lastIndexOf('\n', s - 1) + 1;
        const before = val.slice(lineStart, s);
        const baseIndent = (before.match(/^\s*/) || [''])[0];
        const nextChar = val[s];
        const prevChar = val[s - 1];
        if ((prevChar === '{' && nextChar === '}') || (prevChar === '[' && nextChar === ']') || (prevChar === '(' && nextChar === ')')) {
          e.preventDefault();
          const inner = baseIndent + '    ';
          textarea.value = val.slice(0, s) + '\n' + inner + '\n' + baseIndent + val.slice(end);
          textarea.selectionStart = textarea.selectionEnd = s + 1 + inner.length;
          emitInput();
          return;
        }
        if (before.trimEnd().endsWith('{') || (activeLang === 'python' && before.trimEnd().endsWith(':'))) {
          e.preventDefault();
          const inner = baseIndent + '    ';
          textarea.value = val.slice(0, s) + '\n' + inner + val.slice(end);
          textarea.selectionStart = textarea.selectionEnd = s + 1 + inner.length;
          emitInput();
        }
      }
    });
  }

  function init(textareaId, opts) {
    opts = opts || {};
    onChangeHandler = opts.onChange || null;
    onCursorHandler = opts.onCursor || null;
    activeLang = opts.language || 'javascript';
    pendingTextareaId = textareaId;

    const textarea = document.getElementById(textareaId);
    if (!textarea) return;

    if (!global.CodeMirror) {
      initFallbackIde(textarea);
      ensureCodeMirrorLoaded();
      return;
    }

    upgradeTextareaToCodeMirror(textarea);
  }

  function upgradeTextareaToCodeMirror(textarea) {
    if (!global.CodeMirror || cmInstance) return;

    cmInstance = global.CodeMirror.fromTextArea(textarea, {
      mode: MODE_MAP[activeLang] || 'javascript',
      theme: 'skillbridge',
      lineNumbers: true,
      styleActiveLine: true,
      matchBrackets: true,
      autoCloseBrackets: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      smartIndent: true,
      lineWrapping: false,
      viewportMargin: Infinity,
      hintOptions: {
        hint: buildCustomHints,
        completeSingle: false
      },
      extraKeys: {
        'Enter': handleSmartEnter,
        'Ctrl-Space': 'autocomplete',
        'Ctrl-/': 'toggleComment',
        'Cmd-/': 'toggleComment',
        'Tab': function (cm) {
          if (cm.somethingSelected()) {
            cm.indentSelection('add');
          } else {
            cm.replaceSelection('    ', 'end');
          }
        },
        'Shift-Tab': function (cm) {
          cm.indentSelection('subtract');
        }
      }
    });

    cmInstance.on('change', (cm, changeObj) => {
      if (isSyncingProgrammatic) return;
      const val = cm.getValue();
      textarea.value = val;
      if (onChangeHandler) onChangeHandler(val);

      // Gentle auto-hint when typing >= 2 identifier characters
      if (changeObj.origin === '+input' && !cm.state.completionActive) {
        const cur = cm.getCursor();
        const tok = cm.getTokenAt(cur);
        if (/^[A-Za-z_#][A-Za-z0-9_.]{1,}$/.test(tok.string.trim())) {
          cm.showHint({ hint: buildCustomHints, completeSingle: false });
        }
      }
    });

    cmInstance.on('cursorActivity', (cm) => {
      const cur = cm.getCursor();
      if (onCursorHandler) onCursorHandler(cur.line + 1, cur.ch + 1);
    });
  }

  function setLanguage(lang) {
    activeLang = lang || 'javascript';
    if (cmInstance) {
      cmInstance.setOption('mode', MODE_MAP[activeLang] || 'javascript');
    }
  }

  function getValue() {
    if (cmInstance) return cmInstance.getValue();
    const ta = document.getElementById('code-editor');
    return ta ? ta.value : '';
  }

  function setValue(code) {
    const val = code == null ? '' : String(code);
    const ta = document.getElementById('code-editor');
    if (ta) ta.value = val;
    if (cmInstance) {
      isSyncingProgrammatic = true;
      cmInstance.setValue(val);
      cmInstance.clearHistory();
      isSyncingProgrammatic = false;
      setTimeout(() => cmInstance && cmInstance.refresh(), 20);
    }
    if (onCursorHandler) onCursorHandler(1, 1);
  }

  function refresh() {
    if (cmInstance) cmInstance.refresh();
  }

  function destroy() {
    if (cmInstance) {
      try { cmInstance.toTextArea(); } catch (_) {}
      cmInstance = null;
    }
    fallbackWired = false;
    pendingTextareaId = null;
  }

  global.SkillBridgeIDE = {
    init,
    setLanguage,
    getValue,
    setValue,
    refresh,
    destroy
  };
})(typeof window !== 'undefined' ? window : global);
