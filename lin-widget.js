/*! 林教授客服式聊天視窗（《證券大亨》）｜零相依、單一檔案
 * 用法：<script src="lin-widget.js"></script>
 *       <script>LinWidget.init({ endpoint:'https://script.google.com/macros/s/XXXX/exec', cache:'qa_export.json',
 *                                onOpen(){ game.pause() }, onClose(){ game.resume() } });</script>
 * 連線方式：POST text/plain（避免瀏覽器跨網域預檢）。失敗時自動改播放預存回答（cache）。 */
(function () {
  const CSS = `
  .lw-root{--lw-bg:#14202e;--lw-panel:#1b2b3d;--lw-line:#2c4157;--lw-text:#e8eef5;--lw-dim:#9fb2c6;--lw-gold:#e0a93b;--lw-red:#8a1c1c;--lw-ok:#3fb27f;
    position:fixed;right:18px;bottom:16px;z-index:99999;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:var(--lw-text)}
  .lw-root *{box-sizing:border-box}
  .lw-fab{display:flex;align-items:flex-end;gap:0;cursor:pointer;border:0;background:none;padding:0}
  .lw-bubble{background:#fff;color:#243447;border-radius:14px;padding:10px 16px;margin:0 -10px 34px 0;font-size:14px;line-height:1.5;box-shadow:0 4px 18px rgba(0,0,0,.28);text-align:center;position:relative;animation:lw-pop .5s ease both}
  .lw-bubble b{color:var(--lw-red)}
  .lw-avatar{width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#34506b,#1b2b3d);border:3px solid var(--lw-gold);box-shadow:0 6px 18px rgba(0,0,0,.4);overflow:hidden;flex:none;transition:transform .2s}
  .lw-fab:hover .lw-avatar{transform:scale(1.06)}
  .lw-badge{position:absolute;right:2px;top:-4px;background:var(--lw-gold);color:#222;font-size:11px;font-weight:700;border-radius:10px;padding:1px 7px}
  .lw-panel{display:none;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 32px));background:var(--lw-bg);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.5);overflow:hidden;flex-direction:column;border:1px solid var(--lw-line)}
  .lw-root.open .lw-panel{display:flex}.lw-root.open .lw-fab{display:none}
  .lw-head{background:var(--lw-red);display:flex;align-items:center;gap:10px;padding:10px 14px}
  .lw-head .lw-avatar{width:40px;height:40px;border-width:2px;box-shadow:none}
  .lw-title{flex:1;line-height:1.25}.lw-title b{font-size:17px;letter-spacing:.05em}.lw-title small{display:block;font-size:11px;opacity:.85}
  .lw-x{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;padding:2px 6px;line-height:1}
  .lw-mode{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--lw-panel);border-bottom:1px solid var(--lw-line);font-size:12.5px}
  .lw-switch{position:relative;width:42px;height:24px;flex:none}
  .lw-switch input{opacity:0;width:0;height:0}
  .lw-slider{position:absolute;inset:0;background:#55667a;border-radius:24px;cursor:pointer;transition:.2s}
  .lw-slider:before{content:"";position:absolute;width:18px;height:18px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}
  .lw-switch input:checked+.lw-slider{background:var(--lw-ok)}.lw-switch input:checked+.lw-slider:before{transform:translateX(18px)}
  .lw-mode .lw-mtxt{flex:1;line-height:1.35}.lw-mode .lw-mtxt b{font-size:13.5px}.lw-mode .lw-mtxt>span{color:var(--lw-dim);display:block;font-size:11.5px}
  .lw-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth}
  .lw-m{max-width:92%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word}
  .lw-m.bot{background:var(--lw-panel);border:1px solid var(--lw-line);align-self:flex-start;border-top-left-radius:3px}
  .lw-m.me{background:#2e6aa3;align-self:flex-end;border-top-right-radius:3px}
  .lw-m.sys{background:none;color:var(--lw-dim);font-size:12px;align-self:center;text-align:center;padding:2px}
  .lw-tag{display:inline-block;font-size:11px;border-radius:9px;padding:1px 8px;margin-bottom:6px;font-weight:600}
  .lw-tag.rag{background:rgba(63,178,127,.18);color:#6fe0ae}.lw-tag.no{background:rgba(224,169,59,.18);color:#f0c46a}.lw-tag.cache{background:rgba(159,178,198,.2);color:var(--lw-dim);margin-left:4px}
  .lw-cid{display:inline-block;background:rgba(224,169,59,.2);color:#f0c46a;border-radius:5px;padding:0 5px;font-size:12px;cursor:pointer;margin:0 1px}
  .lw-cards{margin-top:8px;border-top:1px dashed var(--lw-line);padding-top:6px;white-space:normal}
  .lw-cards summary{cursor:pointer;font-size:12.5px;color:var(--lw-gold);user-select:none}
  .lw-card{background:var(--lw-bg);border:1px solid var(--lw-line);border-radius:8px;padding:8px 10px;margin-top:6px;font-size:12.5px;line-height:1.55}
  .lw-card.hl{border-color:var(--lw-gold)}
  .lw-card h4{margin:0 0 3px;font-size:13px}.lw-card h4 em{font-style:normal;color:var(--lw-gold);margin-right:4px}
  .lw-card .meta{color:var(--lw-dim);font-size:11.5px;margin-bottom:3px}
  .lw-card .st-conflict{color:#ff9f6b}.lw-card .st-verified{color:#6fe0ae}.lw-card .st-user_supplied{color:#f0c46a}
  .lw-card a{color:#7fb7ff;word-break:break-all}.lw-card .txt{max-height:4.65em;overflow:hidden;cursor:pointer;color:#cfdbe8;margin-bottom:4px}.lw-card .txt.full{max-height:none}
  .lw-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}
  .lw-chip{background:var(--lw-panel);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:14px;padding:4px 10px;font-size:12.5px;cursor:pointer}.lw-chip:hover{border-color:var(--lw-gold)}
  .lw-sugg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px;align-items:center}.lw-sugg i{font-style:normal;font-size:12px;opacity:.75;width:100%}.lw-sugg .lw-chip{text-align:left}
  .lw-in{display:flex;align-items:flex-end;gap:8px;padding:10px 12px;border-top:1px solid var(--lw-line);background:var(--lw-panel)}
  .lw-in textarea{flex:1;resize:none;height:40px;max-height:96px;border:1px solid var(--lw-line);background:var(--lw-bg);color:var(--lw-text);border-radius:10px;padding:9px 10px;font:inherit;font-size:14px;outline:none}
  .lw-in textarea:focus{border-color:var(--lw-gold)}
  .lw-send{width:40px;height:40px;border:0;border-radius:10px;background:var(--lw-gold);color:#222;font-size:18px;cursor:pointer;flex:none}.lw-send:disabled{opacity:.5;cursor:wait}
  .lw-foot{font-size:11px;color:var(--lw-dim);text-align:center;padding:4px 10px 8px;background:var(--lw-panel)}
  .lw-dots span{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:var(--lw-dim);animation:lw-b 1s infinite}.lw-dots span:nth-child(2){animation-delay:.15s}.lw-dots span:nth-child(3){animation-delay:.3s}
  @keyframes lw-b{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
  @keyframes lw-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .lw-hbtn{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:2px 6px;line-height:1;opacity:.9}
  .lw-menu{display:none;position:absolute;right:10px;top:52px;z-index:3;background:var(--lw-panel);border:1px solid var(--lw-line);border-radius:10px;padding:10px;width:210px;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:13px}
  .lw-menu.show{display:block}.lw-menu label{display:block;color:var(--lw-dim);font-size:12px;margin-bottom:3px}
  .lw-menu input{width:100%;background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:7px;padding:6px 8px;font:inherit;font-size:13px;margin-bottom:8px}
  .lw-menu button{display:block;width:100%;text-align:left;background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:7px;padding:7px 9px;margin-top:6px;font:inherit;font-size:13px;cursor:pointer}.lw-menu button:hover{border-color:var(--lw-gold)}
  .lw-menu .cnt{color:var(--lw-dim);font-size:11.5px;margin-top:6px}
  .lw-cmp{display:flex;align-items:center;gap:6px;padding:6px 14px;background:var(--lw-panel);border-bottom:1px solid var(--lw-line);font-size:12.5px;color:var(--lw-dim)}
  .lw-cmp input{accent-color:var(--lw-gold);width:15px;height:15px}.lw-cmp b{color:var(--lw-text)}
  .lw-switch.dis{opacity:.4;pointer-events:none}
  .lw-rate{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:7px;border-top:1px dashed var(--lw-line);white-space:normal;align-items:center}
  .lw-rate i{font-style:normal;font-size:11.5px;color:var(--lw-dim);margin-right:2px}
  .lw-rate button{background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:12px;padding:2px 9px;font:inherit;font-size:12px;cursor:pointer}
  .lw-rate button.on{background:var(--lw-gold);color:#222;border-color:var(--lw-gold);font-weight:700}
  .lw-q{font-size:12px;color:var(--lw-dim);align-self:center;text-align:center}
  @media(max-width:520px){.lw-bubble{display:none}}`;

  // 林教授頭像（原創：圓框眼鏡、灰髮、蝴蝶結）
  const AVATAR = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="100" height="100" fill="none"/><path d="M14 100c2-20 18-28 36-28s34 8 36 28z" fill="#2d3e50"/>
    <path d="M40 72l10 9 10-9-4-4h-12z" fill="#f4f1ea"/><path d="M42 80l8-4 8 4-8 5z" fill="#b3262b"/><circle cx="50" cy="80.5" r="2.3" fill="#7d1418"/>
    <ellipse cx="50" cy="46" rx="22" ry="25" fill="#f2c9a5"/><path d="M27 44c-3-22 12-31 23-31s26 9 23 31c-2-9-6-14-12-17-10 4-24 4-34 0-0 3-0 11 0 17z" fill="#cfd5dc"/>
    <path d="M28 44c-5 2-6 10-2 14 1-6 3-10 4-12z" fill="#cfd5dc"/><path d="M72 44c5 2 6 10 2 14-1-6-3-10-4-12z" fill="#cfd5dc"/>
    <path d="M33 38q8-6 16-1M51 37q8-5 16 1" stroke="#aab2bb" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="47" r="7.6" fill="#fff" fill-opacity=".55" stroke="#3b3b3b" stroke-width="2"/><circle cx="60" cy="47" r="7.6" fill="#fff" fill-opacity=".55" stroke="#3b3b3b" stroke-width="2"/>
    <path d="M47.6 46.5q2.4-2 4.8 0" stroke="#3b3b3b" stroke-width="2" fill="none"/><circle cx="40" cy="47.5" r="2.3" fill="#2a2a2a"/><circle cx="60" cy="47.5" r="2.3" fill="#2a2a2a"/>
    <path d="M50 52v6" stroke="#d9a888" stroke-width="2.2" stroke-linecap="round"/><path d="M42 63q8 7 16 0" stroke="#8a4a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M38 60q12 9 24 0q-4 4-12 4t-12-4z" fill="#dfe3e8" opacity=".9"/></svg>`;

  const EXAMPLES = ['證所稅風暴時，台股連續幾個營業日幾近無量下跌？', '國泰金（當年的國泰）股價最高漲到多少？', '融資最多可以借幾成？自備款要幾成？', '遊戲裡融資追繳的期限跟現實一樣嗎？'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bigrams = s => { s = String(s).replace(/[\s，。？！、,.?!]/g, ''); const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.substr(i, 2)); return o; };

  const W = {
    opt: {}, rag: true, cmp: false, busy: false, history: [], asked: [], cache: null, opened: false, log: [], tester: '',
    init(opt) {
      this.opt = Object.assign({ endpoint: '', cache: null, title: '林教授', subtitle: '台股歷史顧問', timeoutMs: 45000, greeting:
        '你好，我是林教授。台股的歷史、制度和名詞，都可以問我。\n右上方的開關可以決定我要不要「先查史料再回答」。\n（我只談歷史與制度，不預測股價、不推薦個股。）' }, opt || {});
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const root = this.root = document.createElement('div'); root.className = 'lw-root';
      root.innerHTML = `
        <button class="lw-fab" aria-label="請教林教授"><div class="lw-bubble">我是 <b>林教授</b><br>想問台股歷史嗎？</div><div class="lw-avatar">${AVATAR}</div></button>
        <div class="lw-panel" role="dialog" aria-label="林教授">
          <div class="lw-head"><div class="lw-avatar">${AVATAR}</div><div class="lw-title"><b>${esc(this.opt.title)}</b><small>${esc(this.opt.subtitle)}</small></div><button class="lw-hbtn lw-mbtn" aria-label="測試選單" title="測試選單">⋯</button><button class="lw-x" aria-label="關閉">×</button></div>
          <div class="lw-menu"><label>測試者名稱（寫進匯出檔）</label><input class="lw-tester" maxlength="20" placeholder="例如：翔鈞"><button class="lw-exp">⬇ 匯出測試紀錄（CSV）</button><button class="lw-clr">🗑 清除紀錄</button><div class="cnt"></div></div>
          <div class="lw-mode"><label class="lw-switch"><input type="checkbox" checked><span class="lw-slider"></span></label>
            <div class="lw-mtxt"><b>史料檢索（RAG）：<span class="lw-state">開</span></b><span class="lw-desc"></span></div></div>
          <div class="lw-cmp"><label><input type="checkbox" class="lw-cmpb"> <b>並排對比</b>：同一題同時問「無 RAG」與「有 RAG」</label></div>
          <div class="lw-msgs"></div><div class="lw-chips"></div>
          <div class="lw-in"><textarea rows="1" maxlength="200" placeholder="輸入您的問題…"></textarea><button class="lw-send" aria-label="送出">➤</button></div>
          <div class="lw-foot">AI 生成內容，僅供學習，不構成投資建議。</div>
        </div>`;
      document.body.appendChild(root);
      const $ = s => root.querySelector(s);
      this.$msgs = $('.lw-msgs'); this.$ta = $('textarea'); this.$send = $('.lw-send'); this.$chips = $('.lw-chips');
      this.$sw = $('.lw-switch input');
      $('.lw-fab').onclick = () => this.open(); $('.lw-x').onclick = () => this.close();
      this.$sw.onchange = () => { this.rag = this.$sw.checked; this.syncMode(); this.sys(this.rag ? '已開啟史料檢索：回答會附上史料與出處。' : '已關閉史料檢索：模型憑記憶回答，沒有史料可核對。'); };
      this.$send.onclick = () => this.send();
      this.$ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.send(); } });
      ['keyup', 'keypress'].forEach(t => this.$ta.addEventListener(t, e => e.stopPropagation()));
      this.$cmp = $('.lw-cmpb'); this.$menu = $('.lw-menu'); this.$cnt = $('.lw-menu .cnt'); this.$tester = $('.lw-tester');
      try { this.log = JSON.parse(localStorage.getItem('lw_log') || '[]'); this.tester = localStorage.getItem('lw_tester') || ''; } catch (e) { }
      this.$tester.value = this.tester; this.$tester.oninput = () => { this.tester = this.$tester.value; this.save(); };
      ['keydown', 'keyup', 'keypress'].forEach(t => this.$tester.addEventListener(t, e => e.stopPropagation()));
      $('.lw-mbtn').onclick = () => { this.$menu.classList.toggle('show'); this.cnt(); };
      $('.lw-exp').onclick = () => this.exportCsv();
      $('.lw-clr').onclick = () => { if (this.log.length && confirm('確定清除全部 ' + this.log.length + ' 筆測試紀錄？')) { this.log = []; this.save(); this.cnt(); } };
      this.$cmp.onchange = () => { this.cmp = this.$cmp.checked; this.root.querySelector('.lw-switch').classList.toggle('dis', this.cmp);
        this.sys(this.cmp ? '並排對比已開啟：每個問題會同時問兩種模式（不帶前文），請替回答評分。' : '並排對比已關閉。'); };
      this.syncMode(); this.bot(this.opt.greeting);
      EXAMPLES.forEach(q => { const c = document.createElement('button'); c.className = 'lw-chip'; c.textContent = q; c.onclick = () => this.send(q); this.$chips.appendChild(c); });
      if (this.opt.cache) fetch(this.opt.cache).then(r => r.json()).then(j => this.cache = j).catch(() => {});
      if (this.opt.endpoint) fetch(this.opt.endpoint).catch(() => {});   // 喚醒後端（冷啟動）
      return this;
    },
    syncMode() {
      this.root.querySelector('.lw-state').textContent = this.rag ? '開' : '關';
      this.root.querySelector('.lw-desc').textContent = this.rag ? '先查史料庫，只依史料回答並標註出處' : '不查史料，模型憑記憶回答（可能出錯）';
    },
    open() { this.root.classList.add('open'); this.opened = true; this.$ta.focus(); this.opt.onOpen && this.opt.onOpen(); },
    close() { this.root.classList.remove('open'); this.opt.onClose && this.opt.onClose(); },
    scroll() { this.$msgs.scrollTop = this.$msgs.scrollHeight; },
    add(cls, html) { const d = document.createElement('div'); d.className = 'lw-m ' + cls; d.innerHTML = html; this.$msgs.appendChild(d); this.scroll(); return d; },
    sys(t) { return this.add('sys', esc(t)); }, bot(t) { return this.add('bot', esc(t)); },
    async getAns(q, rag, hist) {
      try { const r = await this.ask(q, rag, hist); return r.code === 'rate' ? { r, rate: true } : { r, cached: false }; }
      catch (e) {
        const r = this.fromCache(q, rag);
        return r ? { r, cached: true } : { r: { ok: false, error: '現在連不到史料室（' + (e.message || e) + '）。可以點下方範例題，播放預先錄好的回答。' }, cached: true, fail: true };
      }
    },
    async send(q) {
      q = (q || this.$ta.value).trim(); if (!q || this.busy) return;
      this.$ta.value = ''; this.$chips.style.display = 'none'; this.asked.push(q); this.$msgs.querySelectorAll('.lw-sugg').forEach(e => e.remove()); this.add('me', esc(q));
      this.busy = true; this.$send.disabled = true;
      const wait = this.add('bot', '<span class="lw-dots"><span></span><span></span><span></span></span>');
      if (this.cmp) {
        const [a, b] = await Promise.all([this.getAns(q, false, []), this.getAns(q, true, [])]);
        wait.remove(); this.busy = false; this.$send.disabled = false;
        if (a.rate || b.rate) this.busyNote(); else for (const x of [a, b]) this.show(q, x);
        if (a.fail || b.fail || a.rate || b.rate) this.$chips.style.display = '';
      } else {
        const x = await this.getAns(q, this.rag, this.history);
        wait.remove(); this.busy = false; this.$send.disabled = false;
        if (x.rate) this.busyNote(); else this.show(q, x);
        if (x.fail || x.rate) this.$chips.style.display = ''; else if (x.cached) this.$chips.style.display = '';
        if (x.r.ok) { this.history.push({ role: 'user', content: q }, { role: 'assistant', content: x.r.answer }); this.history = this.history.slice(-8); }
      }
      this.$ta.focus();
    },
    async ask(q, rag, hist) {
      if (!this.opt.endpoint) throw new Error('未設定 endpoint');
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), this.opt.timeoutMs);
      try {
        const res = await fetch(this.opt.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ctl.signal,
          body: JSON.stringify({ question: q, use_rag: rag, history: hist }) });
        const j = await res.json();
        if (!j.ok && j.code !== 'rate') throw new Error(j.error || '伺服器錯誤');
        return j;
      } finally { clearTimeout(tm); }
    },
    fromCache(q, rag) {   // 預存回答（Colab 實驗的真實輸出）：找最相近的題目
      if (!this.cache) return null;
      const qs = bigrams(q); let best = null, bs = 0;
      for (const [id, v] of Object.entries(this.cache)) {
        const t = bigrams(v.question); let n = 0; qs.forEach(g => { if (t.has(g)) n++; });
        const s = n / Math.max(1, Math.min(qs.size, t.size)); if (s > bs) { bs = s; best = v; }
      }
      if (!best || bs < 0.6) return null;
      const ans = rag ? best.rag : best.no_rag; if (!ans) return null;
      return { ok: true, mode: rag ? 'rag' : 'no_rag', answer: ans, cards: rag ? (best.cards || []) : [], model: best.model || 'cached' };
    },
    busyNote() {   // 限速（自家每分鐘上限或 Groq 429）：用林教授的口吻請玩家稍等，並把範例題叫出來
      this.add('bot', '林教授忙不過來，請稍等一分鐘再問 🙏<br><span style="opacity:.75;font-size:12.5px">這段時間可以先點下方的範例題，看看預先錄好的回答。</span>');
      const ph = this._ph = this._ph || this.$ta.placeholder; let s = 60;
      clearInterval(this._cd); this._cd = setInterval(() => { s--; this.$ta.placeholder = s > 0 ? `林教授喝口茶中…約 ${s} 秒後可以再問` : ph; if (s <= 0) clearInterval(this._cd); }, 1000);
    },
    show(q, x) {
      const r = x.r;
      if (!r.ok) { this.add('bot', esc(r.error || '發生錯誤')); return; }
      const el = this.render(r, x.cached);
      const entry = { t: new Date().toISOString(), tester: this.tester, q, mode: r.mode, answer: r.answer, cards: (r.cards || []).map(c => c.id).join(' '), model: r.model || '', cached: !!x.cached, rating: '' };
      this.log.push(entry); this.save(); this.cnt();
      const rt = document.createElement('div'); rt.className = 'lw-rate'; rt.innerHTML = '<i>評分：</i>' + ['正確', '部分正確', '錯誤／編造', '正確拒答'].map(t => `<button>${t}</button>`).join('');
      rt.querySelectorAll('button').forEach(bn => bn.onclick = () => { const on = bn.classList.contains('on'); rt.querySelectorAll('button').forEach(o => o.classList.remove('on')); if (!on) bn.classList.add('on'); entry.rating = on ? '' : bn.textContent; this.save(); });
      el.appendChild(rt);
      if (!this.cmp || r.mode === 'rag') this.suggest(el, q, r);
      this.scroll();
    },
    suggest(el, q, r) {   // 建議下一題：優先找和這次史料卡重疊的題目（都是題庫裡確認史料能回答的問題）
      const seen = this.asked.map(bigrams), same = t => seen.some(a => { let n = 0; a.forEach(g => { if (t.has(g)) n++; }); return n / Math.max(1, Math.min(a.size, t.size)) >= 0.6; });
      const pool = this.cache ? Object.values(this.cache).filter(v => v.level !== '超出範圍') : EXAMPLES.map(question => ({ question, cards: [] }));
      const ids = (r.cards || []).map(c => c.id), qb = bigrams(q);
      const scored = pool.filter(v => !same(bigrams(v.question))).map(v => {
        const cs = (v.cards || []).map(c => c.id); let s = 0;
        cs.forEach((c, i) => { const j = ids.indexOf(c); if (j >= 0) s += (4 - i) * (4 - j); });
        if (!ids.length) { const t = bigrams(v.question); qb.forEach(g => { if (t.has(g)) s += 1; }); }
        return { q: v.question, s: s + Math.random() * 0.5 };
      }).sort((a, b) => b.s - a.s).slice(0, 3);
      if (!scored.length) return;
      const box = document.createElement('div'); box.className = 'lw-sugg'; box.innerHTML = '<i>可以接著問：</i>';
      scored.forEach(x => { const b = document.createElement('button'); b.className = 'lw-chip'; b.textContent = x.q; b.onclick = () => this.send(x.q); box.appendChild(b); });
      el.appendChild(box);
    },
    render(r, cached) {
      const rag = r.mode === 'rag', ids = new Set((r.cards || []).map(c => c.id));
      let html = `<span class="lw-tag ${rag ? 'rag' : 'no'}">${rag ? '史料檢索 RAG' : '無 RAG（憑記憶）'}</span>` + (cached ? '<span class="lw-tag cache">預存回答</span>' : '') + '<br>';
      html += esc(r.answer).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/【([A-D]\d+b?)】/g, (m, id) => ids.has(id) ? `<span class="lw-cid" data-id="${id}">【${id}】</span>` : m);
      if (rag && r.cards && r.cards.length) {
        html += `<details class="lw-cards"><summary>查看史料卡（${r.cards.length}）</summary>` + r.cards.map(c => {
          const srcs = (c.sources || []).slice(0, 3).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('、');
          const full = c.text || '';
          return `<div class="lw-card" data-id="${c.id}"><h4><em>【${c.id}】</em>${esc(c.title)}</h4><div class="meta">${esc(c.year)}・<span class="st-${c.status}">${esc(c.status_label || '')}</span></div>` +
            (full ? `<div class="txt" title="點一下展開／收合">${esc(full)}</div>` : '') + (srcs ? `<div class="meta">出處：${srcs}</div>` : '') + '</div>';
        }).join('') + '</details>';
      } else if (rag) html += '<div class="lw-cards"><span style="color:var(--lw-dim);font-size:12px">這次沒有檢索到相關史料。</span></div>';
      const el = this.add('bot', html);
      el.querySelectorAll('.lw-cid').forEach(b => b.onclick = () => { const d = el.querySelector('details'); if (d) d.open = true;
        el.querySelectorAll('.lw-card').forEach(c => c.classList.toggle('hl', c.dataset.id === b.dataset.id)); const t = el.querySelector(`.lw-card[data-id="${b.dataset.id}"]`); t && t.scrollIntoView({ block: 'nearest' }); });
      el.querySelectorAll('.lw-card .txt').forEach(t => t.onclick = () => t.classList.toggle('full'));
      return el;
    },
    save() { try { localStorage.setItem('lw_log', JSON.stringify(this.log)); localStorage.setItem('lw_tester', this.tester); } catch (e) { } },
    cnt() { this.$cnt.textContent = '已記錄 ' + this.log.length + ' 筆；已評分 ' + this.log.filter(x => x.rating).length + ' 筆'; },
    exportCsv() {
      const cols = [['t', '時間'], ['tester', '測試者'], ['q', '問題'], ['mode', '模式'], ['answer', '回答'], ['cards', '檢索史料'], ['model', '模型'], ['cached', '預存回答'], ['rating', '評分']];
      const q = v => '"' + String(v).replace(/"/g, '""') + '"';
      const rows = [cols.map(c => c[1]).join(',')].concat(this.log.map(e => cols.map(c => q(c[0] === 'mode' ? (e.mode === 'rag' ? '有RAG' : '無RAG') : c[0] === 'cached' ? (e.cached ? '是' : '否') : e[c[0]])).join(',')));
      const blob = new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lin_professor_test_log.csv'; document.body.appendChild(a); a.click(); a.remove();
    }
  };
  window.LinWidget = W;
})();
