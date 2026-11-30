/*!
 * Виджет онлайн-записи ClickTak для любого сайта.
 * Вставьте перед </body>:
 *   <script src="https://ВАШ-ДОМЕН/widget.js" data-business="slug" data-text="Записаться онлайн" data-color="#4f46e5" async></script>
 * Появится плавающая кнопка; по нажатию откроется окно записи.
 *
 * Необязательные атрибуты:
 *   data-theme="dark" | "light"  — тема окна записи (по умолчанию — как у телефона посетителя)
 *   data-button="false"          — без плавающей кнопки (окно открывают кнопки самого сайта)
 *   data-position="left"         — плавающая кнопка слева
 *   data-app="https://…/index.html#" — адрес приложения записи, если он не совпадает с адресом скрипта
 *
 * Любой элемент с атрибутом data-okoshko-open (или data-clicktak-open) тоже открывает окно.
 * Значение атрибута — номер услуги: data-okoshko-open="12" сразу откроет запись на неё.
 * Из скрипта: window.ClickTak.open() или window.ClickTak.open({ service: 12 }).
 */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var slug = script.getAttribute('data-business');
  if (!slug) return console.warn('[clicktak] не указан data-business');
  var origin = new URL(script.src).origin;
  var text = script.getAttribute('data-text') || 'Записаться онлайн';
  var color = script.getAttribute('data-color') || '#4f46e5';
  var position = script.getAttribute('data-position') === 'left' ? 'left' : 'right';
  var hideButton = script.getAttribute('data-button') === 'false';
  var theme = script.getAttribute('data-theme');
  if (theme !== 'dark' && theme !== 'light') theme = '';
  // data-app — адрес приложения, если он отличается от адреса скрипта (демо-версия: .../index.html#)
  var app = (script.getAttribute('data-app') || origin).replace(/\/$/, '');
  var base = app + '/b/' + encodeURIComponent(slug) + '/book?src=site&embed=1' + (theme ? '&theme=' + theme : '');
  var boxBg = theme === 'dark' ? '#0d1118' : '#fff';
  var xColor = theme === 'dark' ? '#e8ebf2' : '#151b28';
  var xBg = theme === 'dark' ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.06)';

  var css =
    '.okw-btn{position:fixed;bottom:20px;' + position + ':20px;z-index:2147483000;background:' + color + ';color:#fff;border:0;border-radius:999px;padding:14px 22px;font:600 16px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}' +
    '.okw-btn:hover{filter:brightness(1.08)}' +
    '.okw-bg{position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.okw-box{position:relative;width:100%;max-width:480px;height:min(760px,100%);background:' + boxBg + ';border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '.okw-box iframe{border:0;width:100%;height:100%;background:' + boxBg + '}' +
    '.okw-x{position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:50%;border:0;background:' + xBg + ';color:' + xColor + ';font-size:20px;cursor:pointer;z-index:1}' +
    '@media (max-width:520px){.okw-bg{padding:0}.okw-box{height:100%;max-width:none;border-radius:0}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var lastFocus = null;
  function open(opts) {
    var service = opts && opts.service ? String(opts.service).replace(/\D/g, '') : '';
    lastFocus = document.activeElement;
    var bg = document.createElement('div');
    bg.className = 'okw-bg';
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-label', 'Онлайн-запись');
    bg.innerHTML = '<div class="okw-box"><button class="okw-x" type="button" aria-label="Закрыть">×</button><iframe title="Онлайн-запись" allow="clipboard-write"></iframe></div>';
    bg.querySelector('iframe').src = base + (service ? '&service=' + service : '');
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    function close() {
      bg.remove();
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
    }
    bg.addEventListener('click', function (e) {
      if (e.target === bg) close();
    });
    bg.querySelector('.okw-x').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bg);
    bg.querySelector('.okw-x').focus();
  }

  if (!hideButton) {
    var btn = document.createElement('button');
    btn.className = 'okw-btn';
    btn.type = 'button';
    btn.textContent = text;
    btn.addEventListener('click', function () {
      open();
    });
    document.body.appendChild(btn);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-okoshko-open],[data-clicktak-open]');
    if (t) {
      e.preventDefault();
      open({ service: t.getAttribute('data-clicktak-open') || t.getAttribute('data-okoshko-open') });
    }
  });
  window.ClickTak = window.Okoshko = { open: open };
})();
