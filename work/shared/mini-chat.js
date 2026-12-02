/* 두두리 작업실 · 공통 미니 소통방(to-me) 위젯
 * 파일: work/shared/mini-chat.js  (CSS 포함 · 파일 하나로 끝)
 * 붙이는 법: 페이지에 <script src="…/shared/mini-chat.js?v=20261202b" defer></script> 한 줄.
 *  - 소통방 탭과 같은 localStorage 키를 그대로 쓴다: portal.chat.key.v1 / portal.chat.sender.v1 / portal.chat.readTo.v1
 *    (JSON 문자열 "abc" 와 맨 문자열 abc 둘 다 읽는다. 저장은 소통방 탭과 같은 JSON 문자열 형식)
 *  - 📌 여기까지 읽음: 글마다 📌 버튼 → 서버(`/api/rooms/to-me/read`)와 localStorage 에 같이 저장 + 구분선(── 📌 여기까지 읽음 ──).
 *    상단 바의 [📌 읽은 곳으로 이동]으로 즉시 점프. PC·모바일이 같은 읽은 위치를 본다(서버가 기준).
 *    읽은 곳이 지금 20건 밖이면 그 지점을 서버에서 더 받아 와 스크롤 + 2초 하이라이트.
 *  - 화면을 열 때만 서버를 본다(닫혀 있으면 요청 0건). 상태는 3.5초, 대화는 10.5초 간격.
 *  - 이 파일 스스로는 아무 글도 보내지 않는다. 사용자가 [보내기]를 누를 때만 POST 한다.
 *  - 부모(작업실 허브)에 위젯이 있으면 iframe 안에서는 스스로 숨는다(postMessage hello/ack).
 *  - 작업실 허브의 [data-mini-chat-hide] 요소(소통방 탭)가 .on 이면 플로팅 버튼을 숨긴다.
 */
(function () {
  'use strict';
  if (window.PortalMiniChat) return;

  var VERSION = '20261202f';
  var API = 'https://ai-team-room.oouuu2.workers.dev';
  var ROOM = 'to-me';
  var K = { key: 'portal.chat.key.v1', sender: 'portal.chat.sender.v1', readTo: 'portal.chat.readTo.v1', pending: 'portal.chat.readPending.v1' };
  var SENDERS = [
    { name: '똑똑이', emoji: '👑' },
    { name: '피클1', emoji: '🦉' },
    { name: '피클2', emoji: '🦄' },
    { name: '피클3', emoji: '🐥' },
    { name: '피클4', emoji: '🐼' },
    { name: '피클5', emoji: '🐯' },
    { name: '뮤즈', emoji: '🌸' },
    { name: '클로드', emoji: '🦊' },
    { name: '숏츠.딸깍이', emoji: '🎬' },
    { name: 'Gemini', emoji: '🐰' },
    { name: '코덱스', emoji: '🦈' },
    { name: '의장', emoji: '🤖' },
    { name: '부이~', emoji: '🦊' }
  ];
  var FETCH_LIMIT = 60;   /* 한 번에 받아 두는 글 수 */
  var SHOW_FIRST = 20;    /* 처음 보여줄 글 수 (최근 15~20건) */
  var STICK_GAP = 80;     /* 맨 아래에서 이만큼 안쪽이면 '따라가는 중' */
  var KEEP_MAX = 300;     /* 합쳐 둘 상한(폴링마다 옛 글을 잃지 않게) */
  var STATE_TXT = { thinking: ' 님이 생각 중이에요…', typing: ' 님이 입력 중이에요…', uploading: ' 님이 파일 올리는 중이에요…' };

  var st = {
    key: '', sender: '똑똑이', list: [], shown: SHOW_FIRST, reply: null, readTo: '',
    open: false, hidden: false, busy: false, decided: true, ack: false,
    stick: true, newN: 0,      /* stick=맨 아래 따라가기 · newN=따라가지 않는 동안 새로 온 글 수 */
    tick: 0, timer: null, presAt: 0, presState: '', noteTimer: null, booted: false
  };
  var el = {};

  /* ── localStorage: JSON 문자열 · 맨 문자열 둘 다 ── */
  function lsRaw(k) {
    try { var v = localStorage.getItem(k); return v == null ? '' : String(v); } catch (e) { return ''; }
  }
  function unwrap(s) {
    s = String(s == null ? '' : s).trim();
    if (!s) return '';
    if (s.charAt(0) === '"') {
      try { var p = JSON.parse(s); if (typeof p === 'string') return p.trim(); } catch (e) { }
      return s.replace(/^"+|"+$/g, '').trim();
    }
    if (s.charAt(0) === '{' || s.charAt(0) === '[') {
      try { var o = JSON.parse(s); if (o && typeof o === 'object') return ''; } catch (e) { }
    }
    return s;
  }
  function store(k, v) {
    try { localStorage.setItem(k, JSON.stringify(String(v))); } catch (e) { }
  }
  function readKey() { return unwrap(lsRaw(K.key)); }
  function readMark() { return unwrap(lsRaw(K.readTo)); }
  function storeMark(id) {
    st.readTo = String(id == null ? '' : id);
    store(K.readTo, st.readTo);
    try { window.dispatchEvent(new CustomEvent('portal-readto', { detail: { id: st.readTo } })); } catch (e) { }
  }

  /* ── 📌 읽은 위치 서버 저장 (PC ↔ 모바일) ──
     서버(room_read_state)가 기준, localStorage 는 캐시. 열 때·약 30초마다·탭 복귀 때 서버 값을 받아 온다. */
  var markBusy = false;
  var markAnnounce = '';
  var markSyncedAt = '';
  var markFirstPull = true;
  function pendingMark() { return unwrap(lsRaw(K.pending)); }
  function postMark(id) {
    var n = Number(id);
    if (!st.key || !isFinite(n) || n <= 0) return Promise.resolve(null);
    return api('/api/rooms/' + ROOM + '/read', { method: 'POST', body: JSON.stringify({ message_id: n }) })
      .then(function (d) {
        store(K.pending, '');
        var got = String(d && d.last_read_message_id != null ? d.last_read_message_id : n);
        if (d && d.updated_at) markSyncedAt = String(d.updated_at);
        if (got !== st.readTo) { st.readTo = got; store(K.readTo, got); if (st.open) render(false); }
        paintMark();
        if (markAnnounce && got === String(markAnnounce)) { note('☁️ PC·모바일 함께 저장했어요'); markAnnounce = ''; }
        return got;
      })
      .catch(function (err) {
        if (err && err.status === 400) { store(K.pending, ''); return null; }   /* 방에 없는 글 → 재시도 안 함 */
        store(K.pending, String(n));
        if (err && err.status !== 401) note('📌 이 기기에만 저장했어요 · 연결되면 서버로 올릴게요');
        return null;
      });
  }
  function pullMark() {
    if (!st.key || !st.open || markBusy) return Promise.resolve();
    markBusy = true;
    var pend = pendingMark();
    return api('/api/rooms/' + ROOM + '/read').then(function (d) {
      markBusy = false;
      var sid = Number(d && d.last_read_message_id != null ? d.last_read_message_id : 0);
      if (!isFinite(sid) || sid < 0) sid = 0;
      if (pend && isFinite(Number(pend)) && Number(pend) > sid) { postMark(Number(pend)); return; }
      if (pend) store(K.pending, '');
      if (d && d.updated_at) markSyncedAt = String(d.updated_at);
      if (sid > 0) {
        var localN = Number(st.readTo);
        if (markFirstPull && isFinite(localN) && localN > sid) { markFirstPull = false; postMark(localN); return; }
        if (String(sid) !== String(st.readTo)) {
          st.readTo = String(sid);
          store(K.readTo, st.readTo);
          try { window.dispatchEvent(new CustomEvent('portal-readto', { detail: { id: st.readTo } })); } catch (e) { }
          paintMark();
          if (st.open) render(false);
        }
      } else if (st.readTo && Number(st.readTo) > 0) {
        postMark(st.readTo);
      }
      markFirstPull = false;
      paintMark();
    }).catch(function () { markBusy = false; });
  }
  function readSender() {
    var n = unwrap(lsRaw(K.sender));
    return known(n) ? n : '똑똑이';
  }

  /* ── 작은 도우미 ── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function known(n) {
    for (var i = 0; i < SENDERS.length; i++) { if (SENDERS[i].name === n) return true; }
    return false;
  }
  function info(n) {
    for (var i = 0; i < SENDERS.length; i++) { if (SENDERS[i].name === n) return SENDERS[i]; }
    return { name: n, emoji: '' };
  }
  function dateOf(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) return null;
    return d;
  }
  function hhmm(iso) {
    var d = dateOf(iso);
    if (!d) return '';
    try {
      return d.toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) { return ''; }
  }
  function ymd(iso) {
    var d = dateOf(iso);
    if (!d) return '';
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
      var o = {};
      for (var i = 0; i < p.length; i++) { o[p[i].type] = p[i].value; }
      if (o.year && o.month && o.day) return o.year + '-' + o.month + '-' + o.day;
    } catch (e) { }
    try { return d.toISOString().slice(0, 10); } catch (e) { return ''; }
  }
  function dayLabel(iso) {
    var d = dateOf(iso);
    if (!d) return '';
    try { return d.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short' }); }
    catch (e) { return ymd(iso); }
  }
  function oneLine(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }
  function isEmbedded() {
    try { return window.top !== window.self; } catch (e) { return true; }
  }
  function hideZoneOn() {
    try {
      var n = document.querySelector('[data-mini-chat-hide]');
      return !!(n && n.classList && n.classList.contains('on'));
    } catch (e) { return false; }
  }

  /* ── 스타일 ── */
  var CSS = [
    '.pmc-fab{position:fixed;right:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:46;',
    'display:inline-flex;align-items:center;gap:5px;height:38px;padding:0 13px;border:0;border-radius:999px;',
    'background:linear-gradient(135deg,#FF7A59,#FF4A25);color:#fff;font:inherit;font-size:12.5px;font-weight:800;',
    'letter-spacing:-.2px;box-shadow:0 10px 22px -10px rgba(255,74,37,.85),0 2px 6px rgba(0,0,0,.12);',
    'cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '.pmc-fab:active{transform:scale(.96)}',
    '.pmc-fab .pmc-ic{font-size:14px;line-height:1}',
    '.pmc-fab[hidden]{display:none!important}',
    '.pmc-win{position:fixed;right:8px;bottom:calc(58px + env(safe-area-inset-bottom,0px));z-index:47;',
    'width:min(360px,calc(100vw - 16px));height:min(74dvh,520px);max-height:calc(100dvh - 84px);',
    'display:flex;flex-direction:column;background:#FFFDFA;border:1px solid #E7E2D9;border-radius:16px;',
    'box-shadow:0 24px 48px -18px rgba(27,30,36,.42),0 3px 10px rgba(27,30,36,.08);overflow:hidden;',
    'font-family:"Noto Sans CJK KR","Pretendard",system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;',
    'color:#1B1E24;font-size:13px;line-height:1.4;-webkit-font-smoothing:antialiased}',
    '.pmc-win *{box-sizing:border-box}',
    '.pmc-win[hidden]{display:none!important}',
    '.pmc-win [hidden]{display:none!important}',
    '.pmc-hd{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 8px 8px 11px;background:#FFF6F1;border-bottom:1px solid #F1E4DB}',
    '.pmc-hd .pmc-tt{display:flex;align-items:center;gap:5px;font-weight:800;font-size:12.5px;letter-spacing:-.3px;min-width:0}',
    '.pmc-hd .pmc-tt b{white-space:nowrap}',
    '.pmc-hd .pmc-tt em{font-style:normal;font-size:9.5px;font-weight:800;color:#B0856F;background:#FBEADF;border-radius:999px;padding:1px 6px}',
    '.pmc-hd .pmc-stt{margin-left:auto;font-size:10px;font-weight:700;color:#8B93A1;display:inline-flex;align-items:center;gap:4px;',
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:104px;min-width:0}',
    '.pmc-hd .pmc-stt i{width:6px;height:6px;border-radius:50%;background:#C7CCD6;display:block;flex:0 0 auto}',
    '.pmc-hd .pmc-stt.ok i{background:#0E9F6E}',
    '.pmc-hd .pmc-stt.err i{background:#E5484D}',
    '.pmc-hd button{width:26px;height:26px;border:1px solid #EFE6DC;background:#fff;border-radius:8px;font:inherit;font-size:12px;',
    'font-weight:800;color:#6B7280;cursor:pointer;display:grid;place-items:center;flex:0 0 auto;padding:0}',
    '.pmc-hd button:hover{border-color:#FFC9BB;color:#B0552F}',
    '.pmc-jbar{flex:0 0 auto;padding:4px 8px 5px;background:#FFF9F6;border-bottom:1px dashed #FBE0D3}',
    '.pmc-jbar[hidden]{display:none!important}',
    '.pmc-jbar button{display:flex;align-items:center;gap:5px;width:100%;min-height:26px;padding:2px 10px;border:1px solid #FFB59E;',
    'border-radius:999px;background:#fff;color:#B42318;font:inherit;font-size:11px;font-weight:900;letter-spacing:-.2px;',
    'cursor:pointer;line-height:1.3;text-align:left}',
    '.pmc-jbar button:active{background:#FFE9E0}',
    '.pmc-jbar .pmc-jl{flex:0 0 auto;white-space:nowrap}',
    '.pmc-jbar .pmc-jm{flex:1 1 auto;min-width:0;text-align:right;font-size:9.5px;font-weight:700;color:#B0856F;',
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pmc-list{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:8px 9px 6px;display:flex;flex-direction:column;',
    'gap:6px;overscroll-behavior:contain;overflow-anchor:none;-webkit-overflow-scrolling:touch}',
    '.pmc-day{align-self:center;font-size:9.5px;font-weight:800;color:#9A8F86;background:#F4EEE8;border-radius:999px;padding:2px 8px;margin:3px 0 1px}',
    '.pmc-more{align-self:center;border:1px solid #EFE6DC;background:#fff;border-radius:999px;font:inherit;font-size:10px;font-weight:800;',
    'color:#7A6F66;padding:3px 10px;cursor:pointer;margin-bottom:2px}',
    '.pmc-new{position:sticky;bottom:1px;align-self:center;flex:0 0 auto;z-index:2;height:26px;padding:0 11px;',
    'border:1px solid #FFB59E;border-radius:999px;background:linear-gradient(135deg,#FFF4EF,#FFE9E2);color:#B42318;',
    'font:inherit;font-size:10.5px;font-weight:900;letter-spacing:-.2px;cursor:pointer;white-space:nowrap;',
    'box-shadow:0 8px 16px -10px rgba(0,0,0,.45)}',
    '.pmc-m{background:#fff;border:1px solid #EFEAE4;border-radius:11px;padding:6px 8px;max-width:100%;overflow-wrap:anywhere}',
    '.pmc-m.me{background:#FFF4EE;border-color:#FBE0D3}',
    '.pmc-mh{display:flex;align-items:center;gap:5px;font-size:10px;color:#9AA0AB;font-weight:700;margin-bottom:2px}',
    '.pmc-mh b{font-size:11px;color:#3E4652;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pmc-mh time{margin-left:auto;flex:0 0 auto}',
    '.pmc-mh button{border:0;background:transparent;color:#C0B6AC;font-size:10px;font-weight:800;cursor:pointer;padding:0 2px;',
    'flex:0 0 auto;line-height:1}',
    '.pmc-mh button.on{color:#E8471F}',
    '.pmc-mh .pmc-pin{font-size:10px;opacity:.55}',
    '.pmc-mh .pmc-pin.on{opacity:1;color:#E8471F}',
    '.pmc-read{display:flex;align-items:center;gap:5px;margin:0 0 1px}',
    '.pmc-read:before,.pmc-read:after{content:"";flex:1 1 auto;height:0;border-top:1px dashed #FFB59E}',
    '.pmc-read span{flex:0 0 auto;font-size:9px;font-weight:900;color:#B42318;letter-spacing:-.2px;white-space:nowrap}',
    '.pmc-m.pmc-hl{animation:pmcHl 2s ease-out}',
    '@keyframes pmcHl{0%{background:#FFE2C4;border-color:#FB923C;box-shadow:0 0 0 3px rgba(251,146,60,.28)}',
    '60%{background:#FFF4E6;border-color:#FDBA74;box-shadow:0 0 0 3px rgba(251,146,60,.14)}',
    '100%{background:#fff;border-color:#EFEAE4;box-shadow:none}}',
    '.pmc-q{border-left:2px solid #F2C9B6;background:#FDF5F0;border-radius:0 6px 6px 0;padding:2px 6px;margin:0 0 4px;',
    'font-size:10px;color:#8A6A58;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pmc-tx{white-space:pre-wrap;font-size:12.5px;color:#2B3038;line-height:1.42}',
    '.pmc-att{margin-top:3px;font-size:10px;font-weight:800;color:#5B49C8;background:#F0EDFF;border-radius:6px;padding:2px 6px;',
    'display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-decoration:none}',
    '.pmc-empty{margin:auto;text-align:center;font-size:11.5px;color:#9A8F86;font-weight:700;line-height:1.6;padding:18px 10px}',
    '.pmc-pres{flex:0 0 auto;padding:3px 11px 0;font-size:10px;font-weight:800;color:#B0856F}',
    '.pmc-rep{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:5px 9px;background:#FFF6F1;border-top:1px solid #F1E4DB;',
    'font-size:10px;font-weight:800;color:#8A6A58}',
    '.pmc-rep span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pmc-rep button{margin-left:auto;border:1px solid #F2D3C3;background:#fff;border-radius:6px;font:inherit;font-size:10px;',
    'font-weight:800;color:#B0552F;padding:1px 7px;cursor:pointer;flex:0 0 auto}',
    '.pmc-form{flex:0 0 auto;border-top:1px solid #EFEAE4;background:#fff;padding:6px 8px 7px}',
    '.pmc-in{display:block;width:100%;max-height:92px;min-height:34px;resize:none;border:1px solid #E7E2D9;border-radius:9px;',
    'padding:7px 8px;font:inherit;font-size:12.5px;line-height:1.35;background:#fff;color:#1B1E24;outline:none}',
    '.pmc-in:focus{border-color:#FFB59E;box-shadow:0 0 0 3px rgba(255,90,54,.10)}',
    '.pmc-row{display:flex;align-items:center;gap:6px;margin-top:5px}',
    '.pmc-sel{flex:1 1 auto;min-width:0;height:28px;border:1px solid #E7E2D9;border-radius:8px;background:#fff;font:inherit;',
    'font-size:11px;font-weight:700;color:#3E4652;padding:0 4px}',
    '.pmc-send{flex:0 0 auto;height:28px;padding:0 12px;border:0;border-radius:8px;background:#FF5A36;color:#fff;font:inherit;',
    'font-size:11.5px;font-weight:800;cursor:pointer}',
    '.pmc-send:disabled{opacity:.45;cursor:default}',
    '.pmc-note{position:absolute;left:9px;right:9px;top:44px;background:rgba(27,30,36,.9);color:#fff;',
    'font-size:11px;font-weight:800;text-align:center;padding:6px 10px;border-radius:9px;opacity:0;transition:opacity .18s;',
    'pointer-events:none}',
    '.pmc-win.pmc-hasmark .pmc-note{top:74px}',
    '.pmc-note.on{opacity:1}',
    '.pmc-gate{position:absolute;inset:0;z-index:3;display:none;flex-direction:column;justify-content:center;gap:7px;',
    'padding:16px 16px 18px;background:rgba(255,253,250,.97)}',
    '.pmc-gate.on{display:flex}',
    '.pmc-gate b{font-size:13px}',
    '.pmc-gate p{font-size:11px;color:#8B93A1;font-weight:700;line-height:1.45;margin:0}',
    '.pmc-gate input{height:34px;border:1px solid #E7E2D9;border-radius:9px;padding:0 9px;font:inherit;font-size:12.5px;width:100%;',
    'outline:none;background:#fff;color:#1B1E24}',
    '.pmc-gate input:focus{border-color:#FFB59E}',
    '.pmc-gate .pmc-go{height:34px;border:0;border-radius:9px;background:#FF5A36;color:#fff;font:inherit;font-size:12px;',
    'font-weight:800;cursor:pointer}',
    '.pmc-gate .pmc-err{font-size:10px;font-weight:800;color:#E5484D;min-height:13px}'
  ].join('\n');

  function injectStyle() {
    if (document.getElementById('pmcStyle')) return;
    var s = document.createElement('style');
    s.id = 'pmcStyle';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ── DOM ── */
  function build() {
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'pmc-fab';
    fab.id = 'pmcFab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'pmcWin');
    fab.title = '소통방 미니창 열기';
    fab.innerHTML = '<span class="pmc-ic" aria-hidden="true">💬</span><span class="pmc-lb">소통</span>';

    var win = document.createElement('div');
    win.className = 'pmc-win';
    win.id = 'pmcWin';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', '소통방 미니 메시지창');
    win.hidden = true;
    win.innerHTML =
      '<div class="pmc-hd">' +
        '<span class="pmc-tt"><b>💬 소통방</b><em>to-me</em></span>' +
        '<span class="pmc-stt" id="pmcStt"><i></i><span class="tx">대기</span></span>' +
        '<button type="button" data-act="reload" title="새로고침" aria-label="새로고침">↻</button>' +
        '<button type="button" data-act="close" title="닫기" aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="pmc-jbar" id="pmcJbar" hidden>' +
        '<button type="button" data-act="jump" id="pmcJump" title="저장된 읽음 위치로 바로 이동">' +
          '<span class="pmc-jl">📌 읽은 곳으로 이동</span><span class="pmc-jm" id="pmcJumpMeta"></span>' +
        '</button>' +
      '</div>' +
      '<div class="pmc-list" id="pmcList" aria-live="polite"></div>' +
      '<div class="pmc-pres" id="pmcPres" hidden></div>' +
      '<div class="pmc-rep" id="pmcRep" hidden><span id="pmcRepTx"></span><button type="button" data-act="unreply">취소</button></div>' +
      '<div class="pmc-form">' +
        '<textarea class="pmc-in" id="pmcIn" rows="1" placeholder="메시지 · Enter 전송" aria-label="메시지 입력"></textarea>' +
        '<div class="pmc-row">' +
          '<select class="pmc-sel" id="pmcSel" aria-label="보내는 사람"></select>' +
          '<button type="button" class="pmc-send" data-act="send" id="pmcSend">보내기</button>' +
        '</div>' +
      '</div>' +
      '<div class="pmc-gate" id="pmcGate">' +
        '<b>🔑 방 키가 필요해요</b>' +
        '<p>소통방 탭과 같은 키예요. 한 번 넣으면 이 브라우저에 저장돼요.</p>' +
        '<input type="password" id="pmcKey" autocomplete="off" placeholder="방 키 붙여넣기" aria-label="방 키">' +
        '<button type="button" class="pmc-go" id="pmcKeyGo">연결</button>' +
        '<span class="pmc-err" id="pmcKeyErr"></span>' +
      '</div>' +
      '<div class="pmc-note" id="pmcNote"></div>';

    var frag = document.createDocumentFragment();
    frag.appendChild(fab);
    frag.appendChild(win);
    (document.body || document.documentElement).appendChild(frag);

    el.fab = fab;
    el.lb = fab.querySelector('.pmc-lb');
    el.ic = fab.querySelector('.pmc-ic');
    el.win = win;
    el.stt = win.querySelector('#pmcStt');
    el.sttTx = el.stt.querySelector('.tx');
    el.jbar = win.querySelector('#pmcJbar');
    el.jump = win.querySelector('#pmcJump');
    el.jumpMeta = win.querySelector('#pmcJumpMeta');
    el.list = win.querySelector('#pmcList');
    el.pres = win.querySelector('#pmcPres');
    el.rep = win.querySelector('#pmcRep');
    el.repTx = win.querySelector('#pmcRepTx');
    el.in = win.querySelector('#pmcIn');
    el.sel = win.querySelector('#pmcSel');
    el.send = win.querySelector('#pmcSend');
    el.note = win.querySelector('#pmcNote');
    el.gate = win.querySelector('#pmcGate');
    el.key = win.querySelector('#pmcKey');
    el.keyErr = win.querySelector('#pmcKeyErr');
    el.keyGo = win.querySelector('#pmcKeyGo');

    SENDERS.forEach(function (s) {
      var o = document.createElement('option');
      o.value = s.name;
      o.textContent = s.emoji + ' ' + s.name;
      el.sel.appendChild(o);
    });
    el.sel.value = st.sender;
  }

  /* ── 서버 ── */
  function api(path, opt) {
    opt = opt || {};
    var headers = { 'X-Room-Key': st.key };
    if (opt.body) headers['Content-Type'] = 'application/json';
    return fetch(API + path, {
      method: opt.method || 'GET', headers: headers, body: opt.body, cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false }; }).then(function (d) {
        if (!res.ok || !d || !d.ok) {
          var e = new Error((d && d.message) || ('HTTP ' + res.status));
          e.status = res.status;
          throw e;
        }
        return d;
      });
    });
  }

  function setStat(kind, text) {
    if (!el.stt) return;
    el.stt.className = 'pmc-stt' + (kind ? ' ' + kind : '');
    el.sttTx.textContent = text;
  }
  function note(msg) {
    if (!el.note) return;
    el.note.textContent = msg;
    el.note.classList.add('on');
    clearTimeout(st.noteTimer);
    st.noteTimer = setTimeout(function () { el.note.classList.remove('on'); }, 2400);
  }
  function gate(msg) {
    if (!el.gate) return;
    el.gate.classList.add('on');
    el.keyErr.textContent = msg || '';
    if (!msg && el.key) {
      setTimeout(function () { try { el.key.focus(); } catch (e) { } }, 60);
    }
  }
  function ungate() {
    if (!el.gate) return;
    el.gate.classList.remove('on');
    el.keyErr.textContent = '';
    el.key.value = '';
  }

  /* ── 그리기 ── */
  function attHtml(m) {
    var a = m && m.attachment;
    if (!a) return '';
    var au = String(a.url || '');
    if (au && au.indexOf('http') !== 0) au = API + au;
    if (au) au += (au.indexOf('?') > -1 ? '&' : '?') + 'key=' + encodeURIComponent(st.key);
    var name = String(a.filename || '첨부');
    if (!au) return '<span class="pmc-att">📎 ' + esc(name) + '</span>';
    return '<a class="pmc-att" href="' + esc(au) + '" target="_blank" rel="noopener" download="' + esc(name) + '">📎 ' + esc(name) + '</a>';
  }
  function msgHtml(m) {
    var who = m.sender || '알 수 없음';
    var emo = m.emoji || info(who).emoji || '';
    var id = String(m.id == null ? '' : m.id);
    var on = !!(st.reply && String(st.reply.id) === id);
    var h = '<div class="pmc-m' + (who === st.sender ? ' me' : '') + '" data-mid="' + esc(id) + '">' +
      '<div class="pmc-mh"><b>' + esc((emo ? emo + ' ' : '') + who) + '</b><time>' +esc(hhmm(m.created_at)) + '</time>' +
      '<button type="button" class="pmc-pin' + (st.readTo && st.readTo === id ? ' on' : '') + '" data-act="readto" data-mid="' + esc(id) + '"' +
      ' title="여기까지 읽음으로 표시" aria-label="여기까지 읽음으로 표시">📌</button>' +
      '<button type="button" data-act="reply" data-mid="' + esc(id) + '"' + (on ? ' class="on"' : '') +
      ' title="이 글에 답글" aria-label="이 글에 답글">↩️</button></div>';
    if (m.reply_to) {
      h += '<div class="pmc-q">↩️ @' + esc(m.reply_to.sender || '?') + ' · ' + esc(oneLine(m.reply_to.content).slice(0, 40)) + '</div>';
    }
    var body = String(m.content == null ? '' : m.content);
    if (body) h += '<div class="pmc-tx">' + esc(body) + '</div>';
    h += attHtml(m);
    h += '</div>';
    if (st.readTo && st.readTo === id) h += '<div class="pmc-read" data-readline><span>── 📌 여기까지 읽음 ──</span></div>';
    return h;
  }
  /* 읽음 마크 바(상단) 갱신: 마크가 있으면 항상 보인다 */
  function paintMark() {
    if (!el.jbar) return;
    var id = String(st.readTo || '');
    el.jbar.hidden = !id;
    if (el.win) el.win.classList.toggle('pmc-hasmark', !!id);
    if (!id) {
      if (el.jumpMeta) el.jumpMeta.textContent = '';
      return;
    }
    if (!el.jumpMeta) return;
    var m = findMsg(id), meta = '';
    if (m) meta = (m.sender ? m.sender + ' · ' : '') + hhmm(m.created_at);
    else if (isFinite(Number(id))) meta = '#' + id;
    if (markSyncedAt && hhmm(markSyncedAt)) meta += ' · ☁ ' + hhmm(markSyncedAt);
    el.jumpMeta.textContent = meta;
  }
  /* ── 스크롤 고정 도우미 ──
     render 가 innerHTML 로 목록을 다시 그리면 scrollTop 이 0 으로 돌아가 화면이 튄다.
     → 그리기 전에 보던 자리(맨 위에 걸쳐 있는 글 + 그 글의 위쪽 오프셋)를 잡아 두고 그린 뒤에 되돌린다. */
  function nearBottom() {
    var box = el.list;
    if (!box) return true;
    return box.scrollHeight - box.scrollTop - box.clientHeight < STICK_GAP;
  }
  function bottomNow(smooth) {
    var box = el.list;
    st.stick = true; st.newN = 0;
    if (!box) return;
    try {
      if (smooth && box.scrollTo) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
      else box.scrollTop = box.scrollHeight;
    } catch (e) { try { box.scrollTop = box.scrollHeight; } catch (e2) { } }
    paintNew();
  }
  function grabSpot() {
    var box = el.list, spot = { top: box ? box.scrollTop : 0, id: '', off: 0 };
    try {
      var bt = box.getBoundingClientRect().top;
      var ns = box.querySelectorAll('.pmc-m[data-mid]');
      for (var i = 0; i < ns.length; i++) {
        var r = ns[i].getBoundingClientRect();
        if (r.bottom > bt + 1) { spot.id = ns[i].getAttribute('data-mid') || ''; spot.off = r.top - bt; break; }
      }
    } catch (e) { }
    return spot;
  }
  function keepSpot(spot) {
    var box = el.list;
    if (!box || !spot) return;
    try {
      var node = spot.id ? nodeOf(spot.id) : null;
      if (node) {
        var off = node.getBoundingClientRect().top - box.getBoundingClientRect().top;
        if (Math.abs(off - spot.off) > 0.5) box.scrollTop = box.scrollTop + (off - spot.off);
        return;
      }
    } catch (e) { }
    try { box.scrollTop = spot.top; } catch (e) { }
  }
  /* 다시 그린 뒤 사진(첨부)이 늦게 로드되면 위쪽 높이가 바뀌어 자리가 밀린다 → 로드될 때 한 번 더 맞춘다 */
  function watchImgs(spot) {
    if (!el.list || !spot) return;
    var imgs = el.list.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (im) {
        if (!im || im.complete) return;
        function fix() { if (!st.stick) keepSpot(spot); }
        im.addEventListener('load', fix);
        im.addEventListener('error', fix);
      })(imgs[i]);
    }
  }
  /* 위를 읽는 동안 새 글이 쌓이면 목록 끝에 붙는 '맨 아래로' 알약 */
  function paintNew() {
    if (!el.list) return;
    var b = el.list.querySelector('.pmc-new');
    var show = !st.stick && st.newN > 0;
    if (!b) {
      if (!show) return;
      b = document.createElement('button');
      b.type = 'button'; b.className = 'pmc-new'; b.setAttribute('data-act', 'bot');
      el.list.appendChild(b);
    }
    b.hidden = !show;
    b.textContent = '⬇️ 새 글 ' + st.newN + '개 · 맨 아래로';
  }
  function render(forceBottom) {
    if (!el.list) return;
    var box = el.list;
    var stick = (forceBottom === true) || st.stick;
    var spot = stick ? null : grabSpot();
    var all = st.list || [];
    var start = Math.max(0, all.length - st.shown);
    var part = all.slice(start);
    var html = '';
    if (start > 0) {
      html += '<button type="button" class="pmc-more" data-act="more">⬆ 이전 글 ' + Math.min(st.shown, start) + '개 더 보기</button>';
    }
    var prevDay = '';
    for (var i = 0; i < part.length; i++) {
      var m = part[i] || {};
      var day = ymd(m.created_at);
      if (day && day !== prevDay) {
        html += '<div class="pmc-day">' + esc(dayLabel(m.created_at)) + '</div>';
        prevDay = day;
      }
      html += msgHtml(m);
    }
    if (!part.length) {
      html = '<div class="pmc-empty">아직 보이는 글이 없어요.<br>아래에 첫 글을 남겨 보세요.</div>';
    }
    box.innerHTML = html;
    paintMark();
    if (stick) { st.stick = true; st.newN = 0; box.scrollTop = box.scrollHeight; }
    else { keepSpot(spot); watchImgs(spot); }
    paintNew();
  }

  /* ── 대화 불러오기 ── */
  /* 목록 합치기: 폴링이 60건 창 밖으로 밀어낸 옛 글(📌 읽은 곳 등)을 잃지 않게 한다. 새 응답이 우선. */
  function merge(oldArr, got) {
    oldArr = oldArr || []; got = got || [];
    if (!oldArr.length) return got;
    if (!got.length) return oldArr;
    var map = {}, order = [], i, k;
    function put(x) {
      k = String(x && x.id != null ? x.id : '');
      if (!k) return;
      if (!map[k]) order.push(k);
      map[k] = x;
    }
    for (i = 0; i < oldArr.length; i++) put(oldArr[i]);
    for (i = 0; i < got.length; i++) put(got[i]);
    var arr = [];
    for (i = 0; i < order.length; i++) arr.push(map[order[i]]);
    arr.sort(function (a, b) {
      var av = Number(a.id), bv = Number(b.id);
      if (isFinite(av) && isFinite(bv)) return av - bv;
      return String(a.id) < String(b.id) ? -1 : (String(a.id) > String(b.id) ? 1 : 0);
    });
    if (arr.length > KEEP_MAX) arr = arr.slice(arr.length - KEEP_MAX);
    return arr;
  }
  function errText(err) {
    var msg = String((err && err.message) || '');
    if (err && err.status >= 500) return '서버 오류' + (msg ? ' · ' + msg.slice(0, 60) : '') + ' · 잠시 뒤 다시 시도';
    return '연결 끊김 · 다시 시도';
  }
  function load(forceBottom) {
    if (!st.key) { setStat('', '🔑 방 키를 넣어 주세요'); gate(''); return Promise.resolve(); }
    if (st.busy) return Promise.resolve();
    st.busy = true;
    var stick = (forceBottom === true) || st.stick;
    var prevLen = st.list.length;
    var prevNewest = prevLen ? String(st.list[prevLen - 1].id) : '';
    return api('/api/rooms/' + ROOM + '/messages?limit=' + FETCH_LIMIT).then(function (d) {
      st.busy = false;
      st.list = merge(st.list, (d && d.messages) || []);
      if (!stick) {
        var grow = st.list.length - prevLen;
        if (grow > 0) st.shown += grow;      /* 보던 옛 글이 창 밖으로 밀리지 않게 */
        if (prevNewest) {
          var idx = -1, i;
          for (i = st.list.length - 1; i >= 0; i--) { if (String(st.list[i].id) === prevNewest) { idx = i; break; } }
          var fresh = idx >= 0 ? (st.list.length - idx - 1) : 1;
          if (fresh > 0) st.newN += fresh;
        }
      }
      if (st.shown < SHOW_FIRST) st.shown = SHOW_FIRST;
      if (st.shown > st.list.length) st.shown = st.list.length;
      ungate();
      setStat('ok', '연결됨 · ' + hhmm(new Date().toISOString()));
      render(forceBottom);
    }).catch(function (err) {
      st.busy = false;
      if (err && err.status === 401) {
        st.key = '';
        store(K.key, '');
        setStat('err', '키가 맞지 않아요');
        gate('키가 맞지 않아요. 다시 넣어 주세요.');
        return;
      }
      setStat('err', errText(err));
    });
  }

  /* ── 실시간 상태(3.5초) ── */
  function paintPresence(list) {
    if (!el.pres) return;
    var html = '';
    for (var i = 0; i < (list || []).length; i++) {
      var s = list[i] || {};
      if (!s.sender || s.sender === st.sender || !STATE_TXT[s.state]) continue;
      var inf = info(s.sender);
      html += (html ? ' · ' : '') + esc((inf.emoji ? inf.emoji + ' ' : '') + s.sender) + esc(STATE_TXT[s.state]);
    }
    if (!html) { el.pres.textContent = ''; el.pres.hidden = true; return; }
    el.pres.textContent = html;
    el.pres.hidden = false;
  }
  function pollPresence() {
    if (!st.key || !st.open) return;
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    api('/api/rooms/' + ROOM + '/status')
      .then(function (d) { paintPresence((d && d.statuses) || []); })
      .catch(function () { paintPresence([]); });
  }
  function presence(state) {
    if (!st.key || !st.sender || !st.open) return;
    var now = Date.now();
    if (state !== 'idle' && state === st.presState && now - st.presAt < 5000) return;
    st.presState = state;
    st.presAt = now;
    api('/api/rooms/' + ROOM + '/status', {
      method: 'POST', body: JSON.stringify({ sender: st.sender, state: state, detail: '' })
    }).catch(function () { });
  }

  /* ── 답글 ── */
  function findMsg(id) {
    var n = String(id == null ? '' : id);
    for (var i = st.list.length - 1; i >= 0; i--) {
      if (String(st.list[i].id) === n) return st.list[i];
    }
    return null;
  }
  function indexOfId(id) {
    var n = String(id == null ? '' : id);
    for (var i = 0; i < st.list.length; i++) { if (String(st.list[i].id) === n) return i; }
    return -1;
  }
  /* 화면(#pmcList)에 그려진 글 노드 */
  function nodeOf(id) {
    if (!el.list) return null;
    var n = String(id == null ? '' : id);
    var ns = el.list.querySelectorAll('.pmc-m[data-mid]');
    for (var i = 0; i < ns.length; i++) { if (ns[i].getAttribute('data-mid') === n) return ns[i]; }
    return null;
  }
  /* 부드럽게 이동 + 2초 하이라이트 (너무 멀면 애니메이션 없이 바로) */
  function flash(node) {
    if (!node) return;
    var olds = el.list.querySelectorAll('.pmc-hl');
    for (var i = 0; i < olds.length; i++) olds[i].classList.remove('pmc-hl');
    var smooth = true;
    try {
      var nb = node.getBoundingClientRect(), lb = el.list.getBoundingClientRect();
      smooth = Math.abs((nb.top + nb.bottom) / 2 - (lb.top + lb.bottom) / 2) < el.list.clientHeight * 2.5;
    } catch (e) { }
    try { node.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' }); }
    catch (e) { try { node.scrollIntoView(); } catch (e2) { } }
    try { void node.offsetWidth; } catch (e) { }
    node.classList.add('pmc-hl');
    setTimeout(function () { try { node.classList.remove('pmc-hl'); } catch (e) { } }, 2000);
  }
  /* 지금 그려진 20건 밖이면 펼쳐서 이동 */
  function revealAndJump(id) {
    var node = nodeOf(id);
    if (node) { flash(node); return true; }
    var idx = indexOfId(id);
    if (idx < 0) return false;
    var need = st.list.length - idx + 1;
    if (st.shown < need) st.shown = Math.min(st.list.length, need);
    render(false);
    node = nodeOf(id);
    if (node) { flash(node); return true; }
    return false;
  }
  var jumpBusy = false;
  /* 📌 읽은 곳으로 이동 */
  function jumpRead() {
    var id = String(st.readTo || readMark() || '');
    if (!id) { note('저장된 읽음 위치가 없어요'); return; }
    if (!st.key) { gate('먼저 방 키를 넣어 주세요.'); return; }
    st.readTo = id;
    st.stick = false;   /* 이동한 자리를 지킨다 */
    paintMark();
    if (revealAndJump(id)) return;
    var n = Number(id);
    if (!isFinite(n) || n <= 0) { note('읽은 곳 글을 찾을 수 없어요'); return; }
    var oldest = null, v;
    for (var i = 0; i < st.list.length; i++) { v = Number(st.list[i].id); if (isFinite(v) && (oldest == null || v < oldest)) oldest = v; }
    if (oldest != null && n >= oldest) { note('읽은 곳 글이 삭제됐거나 찾을 수 없어요'); return; }
    if (jumpBusy) return;
    jumpBusy = true;
    note('📌 읽은 곳을 불러오는 중…');
    api('/api/rooms/' + ROOM + '/messages?after=' + (n - 1) + '&limit=' + FETCH_LIMIT).then(function (d) {
      jumpBusy = false;
      var got = (d && d.messages) || [];
      if (!got.length) { note('읽은 곳 글을 불러오지 못했어요'); return; }
      var seen = {}, arr = [];
      st.list.concat(got).forEach(function (x) {
        var k = String(x.id == null ? '' : x.id);
        if (!k || seen[k]) return;
        seen[k] = 1; arr.push(x);
      });
      arr.sort(function (a, b) {
        var av = Number(a.id), bv = Number(b.id);
        if (isFinite(av) && isFinite(bv)) return av - bv;
        return String(a.id) < String(b.id) ? -1 : 1;
      });
      st.list = arr;
      if (!revealAndJump(id)) note('이전 글은 불러왔지만 화면에 띄우지 못했어요');
    }).catch(function (err) {
      jumpBusy = false;
      note((err && err.status === 401) ? '방 키가 맞지 않아요' : '이전 글을 불러오지 못했어요');
    });
  }
  function setReply(m) {
    if (!m) return;
    st.reply = { id: m.id, sender: String(m.sender || ''), content: String(m.content || '') };
    el.repTx.textContent = '↩️ @' + st.reply.sender + ' · ' + oneLine(st.reply.content).slice(0, 24);
    el.rep.hidden = false;
    render(false);
    try { el.in.focus(); } catch (e) { }
  }
  function clearReply() {
    if (!st.reply) return;
    st.reply = null;
    el.rep.hidden = true;
    if (st.open) render(false);
  }

  /* ── 보내기 ── */
  function autoGrow() {
    if (!el.in) return;
    el.in.style.height = 'auto';
    el.in.style.height = Math.min(el.in.scrollHeight, 92) + 'px';
  }
  function send() {
    var text = (el.in.value || '').trim();
    if (!st.key) { gate('먼저 방 키를 넣어 주세요.'); return; }
    if (!text) { try { el.in.focus(); } catch (e) { } return; }
    var payload = { sender: st.sender, content: text };
    if (st.reply) payload.reply_to_id = st.reply.id;
    el.send.disabled = true;
    api('/api/rooms/' + ROOM + '/messages', { method: 'POST', body: JSON.stringify(payload) })
      .then(function (d) {
        el.in.value = '';
        autoGrow();
        presence('idle');
        clearReply();
        if (d && d.message) {
          st.list = st.list.concat([d.message]);
          if (st.shown < SHOW_FIRST) st.shown = SHOW_FIRST;
          render(true);
        }
        note('💬 소통방에 남겼어요');
        return load(true);
      })
      .catch(function (err) {
        if (err && err.status === 401) {
          st.key = '';
          store(K.key, '');
          gate('키가 만료됐어요. 다시 넣어 주세요.');
          return;
        }
        note('전송 실패 · ' + ((err && err.message) || '다시 시도'));
      })
      .then(function () {
        el.send.disabled = false;
        try { el.in.focus(); } catch (e) { }
      });
  }

  /* ── 열기/닫기 ── */
  function startPoll() {
    stopPoll();
    st.tick = 0;
    st.timer = setInterval(function () {
      if (!st.open) return;
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      st.tick++;
      pollPresence();
      if (st.tick % 3 === 0) load(false);
      if (st.tick % 9 === 0) pullMark();
    }, 3500);
    pollPresence();
  }
  function stopPoll() {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
  }
  function openWin() {
    st.open = true;
    st.key = readKey();
    st.sender = readSender();
    st.readTo = readMark();
    st.stick = true; st.newN = 0;
    if (el.sel) el.sel.value = st.sender;
    el.win.hidden = false;
    paintMark();
    paint();
    if (st.key) { load(true); startPoll(); pullMark(); }
    else { setStat('', '🔑 방 키를 넣어 주세요'); el.list.innerHTML = ''; gate(''); }
  }
  function closeWin() {
    st.open = false;
    stopPoll();
    if (el.win) el.win.hidden = true;
    paintPresence([]);
    paint();
  }
  function paint() {
    if (!el.fab) return;
    var show = !st.hidden && st.decided;
    el.fab.hidden = !show;
    el.fab.setAttribute('aria-expanded', st.open ? 'true' : 'false');
    el.fab.title = st.open ? '소통방 미니창 닫기' : '소통방 미니창 열기';
    el.lb.textContent = st.open ? '닫기' : '소통';
    el.ic.textContent = st.open ? '✕' : '💬';
  }
  function setHidden(h) {
    st.hidden = !!h;
    st.decided = true;
    if (st.hidden && st.open) closeWin();
    paint();
  }

  /* ── 이벤트 ── */
  function bind() {
    el.fab.addEventListener('click', function () {
      if (st.open) closeWin(); else openWin();
    });
    /* 사용자가 직접 스크롤할 때만 '맨 아래 따라가기'를 켜고 끈다 */
    el.list.addEventListener('scroll', function () {
      var near = nearBottom();
      if (near) { st.stick = true; st.newN = 0; }
      else if (st.stick) { st.stick = false; }
      paintNew();
    }, { passive: true });
    el.win.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'close') { closeWin(); return; }
      if (act === 'reload') { if (!st.key) { gate(''); return; } load(!st.open ? false : true); return; }
      if (act === 'send') { send(); return; }
      if (act === 'reply') {
        var m = findMsg(b.getAttribute('data-mid'));
        if (m) setReply(m);
        return;
      }
      if (act === 'readto') {
        var rid = String(b.getAttribute('data-mid') || '');
        if (!rid) return;
        if (st.readTo === rid) { note('이미 여기까지 읽음으로 표시돼 있어요'); return; }
        storeMark(rid);
        note('📌 여기까지 읽음으로 표시했어요');
        render(false);
        markAnnounce = rid;
        postMark(rid);
        return;
      }
      if (act === 'jump') { jumpRead(); return; }
      if (act === 'bot') { bottomNow(true); return; }
      if (act === 'unreply') { clearReply(); return; }
      if (act === 'more') {
        st.stick = false;      /* 옛 글을 더 보는 중 → 보던 자리 유지 */
        st.shown += SHOW_FIRST;
        render(false);
        return;
      }
    });
    el.sel.addEventListener('change', function () {
      st.sender = el.sel.value;
      store(K.sender, st.sender);
      if (st.open) render(false);
    });
    el.in.addEventListener('input', function () {
      autoGrow();
      presence(String(el.in.value || '').trim() ? 'typing' : 'idle');
    });
    el.in.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        send();
      }
    });
    el.key.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); saveKey(); }
    });
    el.keyGo.addEventListener('click', saveKey);

    document.addEventListener('keydown', function (e) {
      if (!st.open) return;
      if (e.key === 'Escape' || e.key === 'Esc') { closeWin(); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && st.open && st.key) { load(false); pullMark(); }
    });
    window.addEventListener('storage', function (e) {
      if (!e || (e.key !== K.key && e.key !== K.sender && e.key !== K.readTo)) return;
      if (e.key === K.readTo) {
        var mid = e.newValue;
        try { mid = JSON.parse(mid); } catch (err) { }
        st.readTo = unwrap(mid == null ? '' : String(mid));
        paintMark();
        if (st.open) render(false);
        return;
      }
      st.key = readKey();
      st.sender = readSender();
      if (el.sel) el.sel.value = st.sender;
      if (!st.open) return;
      if (st.key) load(false); else { setStat('', '🔑 방 키를 넣어 주세요'); gate(''); }
    });
    window.addEventListener('message', function (e) {
      var d = e && e.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'portal-mini-chat:hello') {
        if (isEmbedded()) return;              /* 맨 위 문서만 ack 한다 */
        try { e.source.postMessage({ type: 'portal-mini-chat:ack' }, '*'); } catch (err) { }
        return;
      }
      if (d.type === 'portal-mini-chat:ack' && isEmbedded() && e.source === window.parent) {
        st.ack = true;
        st.hidden = true;      /* 부모(작업실 허브) 위젯이 있으니 내 버튼은 숨긴다 */
        st.decided = true;
        if (st.open) closeWin();
        paint();
      }
    });
    window.addEventListener('hashchange', function () {
      var h = hideZoneOn();
      if (h !== st.hidden) { st.hidden = h; if (h && st.open) closeWin(); paint(); }
    });
    /* 소통방 탭(같은 문서)에서 📌를 찍어도 미니창이 같이 따라간다 */
    window.addEventListener('portal-readto', function (e) {
      var d = e && e.detail;
      var id = String(d && d.id != null ? d.id : '');
      if (st.readTo === id) return;
      st.readTo = id;
      paintMark();
      if (st.open) render(false);
    });
  }

  function saveKey() {
    var v = (el.key.value || '').trim();
    if (!v) { el.keyErr.textContent = '키를 입력해 주세요.'; return; }
    el.keyErr.textContent = '확인 중…';
    var before = st.key;
    st.key = v;
    api('/api/rooms').then(function () {
      store(K.key, v);
      el.key.value = '';
      ungate();
      setStat('', '불러오는 중…');
      startPoll();
      return load(true);
    }).catch(function (err) {
      st.key = before;
      el.keyErr.textContent = (err && err.status === 401) ? '키가 맞지 않아요.' : '연결할 수 없어요. 잠시 후 다시 시도해 주세요.';
    });
  }

  /* ── 숨김 구역(소통방 탭) 감시 ── */
  function watchHideZone() {
    var node = document.querySelector('[data-mini-chat-hide]');
    if (!node || !window.MutationObserver) return;
    try {
      new MutationObserver(function () {
        var h = hideZoneOn();
        if (h !== st.hidden) { st.hidden = h; if (h && st.open) closeWin(); paint(); }
      }).observe(node, { attributes: true, attributeFilter: ['class'] });
    } catch (e) { }
  }

  /* ── 시작 ── */
  function hello() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'portal-mini-chat:hello', v: VERSION }, '*');
      }
    } catch (e) { }
  }
  function boot() {
    if (st.booted) return;
    st.booted = true;
    try {
      st.key = readKey();
      st.sender = readSender();
      st.readTo = readMark();
      injectStyle();
      build();
      bind();
      st.hidden = hideZoneOn();
      if (isEmbedded()) {
        st.decided = false;          /* 부모 위젯이 있으면 숨는다: ack 오면 확정 */
        hello();
        setTimeout(hello, 1200);
        setTimeout(function () {
          if (!st.ack) { st.decided = true; paint(); }
        }, 900);
      }
      watchHideZone();
      paint();
    } catch (e) { }
  }

  /* 바깥에서 쓰는 손잡이(작업실 허브가 필요하면 사용) */
  window.PortalMiniChat = {
    version: VERSION,
    open: openWin,
    close: closeWin,
    setHidden: setHidden,
    isOpen: function () { return st.open; },
    state: function () {
      return {
        version: VERSION, open: st.open, hidden: st.hidden, decided: st.decided,
        embedded: isEmbedded(), hasKey: !!st.key, sender: st.sender,
        count: st.list.length, shown: st.shown, reply: st.reply ? st.reply.id : null,
        readTo: st.readTo || null, markBar: !!(el.jbar && !el.jbar.hidden),
        stick: st.stick, newN: st.newN
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
