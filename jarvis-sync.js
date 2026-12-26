(() => {
  const FEED_URL = 'https://coarfamily-cyber.github.io/jarvis-luna/data/stylebook/live_feed.json';
  const DASHBOARD_URL = 'https://coarfamily-cyber.github.io/jarvis-luna/';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Map My style book. wizard steps (1~9) to matching JARVIS LUNA v3.1 domain tabs
  const STEP_TO_DOMAIN = {
    1: 'fashion_global_trends',
    2: 'foundation_base',
    3: 'foundation_base',
    4: 'fashion_design',
    5: 'hair_design',
    6: '__weather__',
    7: 'lipstick',
    8: 'accessories_bags_shoes',
    9: 'beauty_global_trends',
  };

  function getActiveStep() {
    const active = document.querySelector('.wiz-step.active');
    const n = active ? Number(active.getAttribute('data-step')) : 1;
    return Number.isFinite(n) && n >= 1 && n <= 9 ? n : 1;
  }

  function fmtKst(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? ts : d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', hour12: false });
  }

  function injectStyles() {
    if (document.getElementById('jarvis-sync-style')) return;
    const style = document.createElement('style');
    style.id = 'jarvis-sync-style';
    style.textContent = `
      .jl-btn {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 5px 10px; border-radius: 999px;
        border: 1px solid #d9d9d2; background: #fff; color: #111;
        font-size: 11.5px; font-weight: 700; cursor: pointer;
        white-space: nowrap;
      }
      .jl-dot { width: 7px; height: 7px; border-radius: 50%; background: #9a9a94; display: inline-block; }
      .jl-dot.ok { background: #1e7a46; }
      .jl-dot.err { background: #b43428; }
      .jl-modal-bg {
        position: fixed; inset: 0; z-index: 95; background: rgba(17,17,17,0.48);
        display: none; align-items: flex-end; justify-content: center; padding: 12px;
      }
      .jl-modal-bg.open { display: flex; }
      .jl-sheet {
        width: 100%; max-width: 660px; max-height: 86vh; overflow-y: auto;
        background: #fff; border-radius: 20px; border: 1px solid #e6e6e1;
        padding: 18px 18px 22px; box-shadow: 0 18px 48px rgba(0,0,0,0.22);
      }
      .jl-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
      .jl-title { font-size: 15px; font-weight: 800; letter-spacing: -0.02em; }
      .jl-close { border: 1px solid #e6e6e1; background: #f6f6f3; border-radius: 999px; padding: 5px 11px; font-size: 12px; font-weight: 700; cursor: pointer; }
      .jl-sec { margin-top: 14px; }
      .jl-sec h3 { margin: 0 0 8px; font-size: 12px; color: #666660; font-weight: 700; }
      .jl-tabs { display: flex; flex-wrap: wrap; gap: 5px; margin: 12px 0 10px; }
      .jl-tab {
        border: 1px solid #e6e6e1; background: #f6f6f3; color: #555550;
        border-radius: 999px; padding: 5px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .jl-tab.active { background: #111; color: #fff; border-color: #111; }
      .jl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 8px; }
      .jl-card { background: #f6f6f3; border: 1px solid #e6e6e1; border-radius: 12px; padding: 10px 12px; font-size: 12px; }
      .jl-brands { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
      .jl-brand { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: #fff; border: 1px solid #e6e6e1; }
      .jl-link-list { display: flex; flex-direction: column; gap: 6px; }
      .jl-link-item { display: block; padding: 9px 11px; border-radius: 10px; border: 1px solid #e6e6e1; background: #fcfcfb; color: #111; text-decoration: none; font-size: 12.5px; line-height: 1.4; }
      .jl-link-item small { display: block; color: #6c6c67; font-size: 11px; margin-top: 3px; }
    `;
    document.head.appendChild(style);
  }

  let feedCache = null;
  let activeTab = '__weather__';

  function renderPanel(bodyEl) {
    if (!feedCache) {
      bodyEl.innerHTML = '<div class="jl-card">JARVIS LUNA v3.1 (14개 팀) 실시간 피드를 불러오는 중입니다...</div>';
      return;
    }
    if (feedCache.__error) {
      bodyEl.innerHTML = `<div class="jl-card">실시간 피드 연결 대기 중 (${esc(feedCache.__error)}). 오프라인에서도 My style book. 9단계 기능은 정상 동작합니다.</div>`;
      return;
    }

    const sum = feedCache.summary || {};
    const domains = feedCache.domains || {};
    const domainKeys = Object.keys(domains);
    const cities = Object.values(feedCache.weather_by_city || {});
    const bs = feedCache.brand_sources || {};
    const yt = feedCache.youtube_trends || { status: 'idle', count: 0, items: [] };
    const rs = feedCache.render_spec || {};
    const poster = rs.poster || {};
    const curStep = getActiveStep();

    if (activeTab !== '__weather__' && activeTab !== '__youtube__' && activeTab !== '__brands__' && !domains[activeTab]) {
      activeTab = domainKeys[0] || '__weather__';
    }

    const tabsHtml = [
      `<button type="button" class="jl-tab ${activeTab === '__weather__' ? 'active' : ''}" data-jltab="__weather__">날씨 5도시 (${cities.length})</button>`,
      ...domainKeys.map((k) => {
        const d = domains[k];
        return `<button type="button" class="jl-tab ${activeTab === k ? 'active' : ''}" data-jltab="${esc(k)}">${esc(d.name || k)} (${esc(d.count ?? 0)})</button>`;
      }),
      `<button type="button" class="jl-tab ${activeTab === '__brands__' ? 'active' : ''}" data-jltab="__brands__">브랜드 (${(bs.beauty_brands || []).length + (bs.fashion_brands || []).length})</button>`,
      `<button type="button" class="jl-tab ${activeTab === '__youtube__' ? 'active' : ''}" data-jltab="__youtube__">YouTube (${esc(yt.count ?? 0)})</button>`,
    ].join('');

    let contentHtml = '';
    if (activeTab === '__weather__') {
      contentHtml = `
        <div class="jl-grid">
          ${cities.map((c) => `
            <div class="jl-card">
              <div style="display:flex;justify-content:space-between;font-weight:700"><span>${esc(c.city_name)}</span><span>${esc(c.temperature_c)}°C</span></div>
              <div style="color:#666660;font-size:11px;margin:2px 0 5px">${esc(c.style_rule?.condition_ko || '')} · 습도 ${esc(c.humidity_pct ?? '-')}%</div>
              <div><strong>아우터</strong> ${esc(c.style_rule?.outerwear || '-')}</div>
              <div><strong>신발</strong> ${esc(c.style_rule?.shoe_recommendation || '-')}</div>
              <div><strong>화장</strong> ${esc(c.style_rule?.makeup_finish || '-')}</div>
            </div>
          `).join('') || '<div class="jl-card">수집된 기상 룰이 없습니다.</div>'}
        </div>`;
    } else if (activeTab === '__brands__') {
      const bList = bs.beauty_brands || [];
      const fList = bs.fashion_brands || [];
      contentHtml = `
        <div class="jl-card">
          <strong>뷰티 브랜드 RSS (${bList.length})</strong>
          <div class="jl-brands">${bList.map((b) => `<span class="jl-brand">${esc(b)}</span>`).join('')}</div>
          <div style="margin-top:10px"><strong>패션·편집숍 RSS (${fList.length})</strong></div>
          <div class="jl-brands">${fList.map((b) => `<span class="jl-brand">${esc(b)}</span>`).join('')}</div>
        </div>`;
    } else if (activeTab === '__youtube__') {
      const items = yt.items || [];
      contentHtml = items.length
        ? `<div class="jl-link-list">${items.map((v) => `<a class="jl-link-item" href="${esc(v.source_url)}" target="_blank" rel="noopener">${esc(v.title)}<small>${esc(v.channel_name || 'YouTube')} · ${esc(fmtKst(v.collected_at))}</small></a>`).join('')}</div>`
        : `<div class="jl-card">YouTube 공식 채널 RSS (${esc(yt.status || 'idle')}): 검증된 공식 채널 ID(UC...) 등록 시 자동 연동됩니다.</div>`;
    } else {
      const dom = domains[activeTab] || { items: [] };
      const items = dom.items || [];
      contentHtml = items.length
        ? `<div class="jl-link-list">${items.map((it) => `<a class="jl-link-item" href="${esc(it.source_url)}" target="_blank" rel="noopener">${esc(it.title)}<small>${esc(it.publisher || (it.authors || []).join(', ') || dom.name)} · ${esc(fmtKst(it.collected_at))}</small></a>`).join('')}</div>`
        : '<div class="jl-card">이 도메인에 수집된 항목이 없습니다.</div>';
    }

    bodyEl.innerHTML = `
      <div class="jl-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <strong>JARVIS LUNA v3.1 · 14개 팀 실시간 연동 (현재 Step ${curStep})</strong>
          <div style="color:#666660;font-size:11.5px;margin-top:2px">
            고유 실데이터 ${esc(sum.total_collected_items ?? 0)}건 · 팀 ${esc(sum.teams_ok ?? 0)}/${esc(sum.teams_total ?? 14)} 정상 · 렌더 ${esc(poster.width || 900)}×${esc(poster.height || 1200)} ${rs.passed ? 'PASS' : ''} · ${esc(fmtKst(feedCache.generated_at))}
          </div>
        </div>
        <a href="${DASHBOARD_URL}" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;color:#111;text-decoration:underline">14팀 관제 대시보드 ↗</a>
      </div>
      <div class="jl-tabs" id="jl-tabs">${tabsHtml}</div>
      <div id="jl-panel-content">${contentHtml}</div>
    `;
  }

  function mount() {
    injectStyles();
    if (document.getElementById('btn-jarvis-sync')) return;
    const sbBtn = document.getElementById('btn-open-sb');
    const topbarIn = document.querySelector('.topbar-in');
    if (!sbBtn && !topbarIn) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btn-jarvis-sync';
    btn.className = 'jl-btn';
    btn.innerHTML = '<span class="jl-dot" id="jl-sync-dot"></span><span id="jl-btn-label">JARVIS 15팀</span>';
    if (sbBtn && sbBtn.parentElement) {
      sbBtn.parentElement.insertBefore(btn, sbBtn);
    } else {
      topbarIn.appendChild(btn);
    }

    const modal = document.createElement('div');
    modal.id = 'jl-modal';
    modal.className = 'jl-modal-bg';
    modal.innerHTML = `
      <div class="jl-sheet" role="dialog" aria-label="JARVIS LUNA v3.1 실시간 피드">
        <div class="jl-head">
          <span class="jl-title">JARVIS LUNA v3.1 · 14개 팀 스타일 엔진</span>
          <button type="button" class="jl-close" id="jl-close">닫기</button>
        </div>
        <div id="jl-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const bodyEl = modal.querySelector('#jl-body');
    btn.addEventListener('click', () => {
      const step = getActiveStep();
      activeTab = STEP_TO_DOMAIN[step] || '__weather__';
      renderPanel(bodyEl);
      modal.classList.add('open');
    });
    bodyEl.addEventListener('click', (e) => {
      const t = e.target.closest('button[data-jltab]');
      if (!t) return;
      activeTab = t.getAttribute('data-jltab');
      renderPanel(bodyEl);
    });
    modal.querySelector('#jl-close').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

    fetch(FEED_URL, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        feedCache = data;
        window.JARVIS_STYLEBOOK_FEED = data;
        const dot = document.getElementById('jl-sync-dot');
        if (dot) dot.className = 'jl-dot ' + (data.truth_passed ? 'ok' : 'err');
        const lbl = document.getElementById('jl-btn-label');
        const total = data.summary?.teams_total ?? 14;
        const ok = data.summary?.teams_ok ?? total;
        if (lbl) lbl.textContent = `JARVIS ${ok}/${total}`;
      })
      .catch((err) => {
        feedCache = { __error: err.message };
        const dot = document.getElementById('jl-sync-dot');
        if (dot) dot.className = 'jl-dot err';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
