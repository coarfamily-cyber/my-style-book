(() => {
  const FEED_URL = 'https://coarfamily-cyber.github.io/jarvis-luna/data/stylebook/live_feed.json';
  const DASHBOARD_URL = 'https://coarfamily-cyber.github.io/jarvis-luna/';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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
      }
      .jl-dot { width: 7px; height: 7px; border-radius: 50%; background: #9a9a94; display: inline-block; }
      .jl-dot.ok { background: #1e7a46; }
      .jl-dot.err { background: #b43428; }
      .jl-modal-bg {
        position: fixed; inset: 0; z-index: 90; background: rgba(17,17,17,0.46);
        display: none; align-items: flex-end; justify-content: center; padding: 14px;
      }
      .jl-modal-bg.open { display: flex; }
      .jl-sheet {
        width: 100%; max-width: 620px; max-height: 84vh; overflow-y: auto;
        background: #fff; border-radius: 20px; border: 1px solid #e6e6e1;
        padding: 18px 18px 22px; box-shadow: 0 18px 48px rgba(0,0,0,0.2);
      }
      .jl-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
      .jl-title { font-size: 15px; font-weight: 800; letter-spacing: -0.02em; }
      .jl-close { border: 1px solid #e6e6e1; background: #f6f6f3; border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
      .jl-sec { margin-top: 14px; }
      .jl-sec h3 { margin: 0 0 8px; font-size: 12.5px; color: #666660; font-weight: 700; }
      .jl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; }
      .jl-card { background: #f6f6f3; border: 1px solid #e6e6e1; border-radius: 12px; padding: 10px 12px; font-size: 12px; }
      .jl-link-list { display: flex; flex-direction: column; gap: 6px; }
      .jl-link-item { display: block; padding: 9px 11px; border-radius: 10px; border: 1px solid #e6e6e1; background: #fcfcfb; color: #111; text-decoration: none; font-size: 12.5px; }
      .jl-link-item small { display: block; color: #6c6c67; font-size: 11px; margin-top: 3px; }
    `;
    document.head.appendChild(style);
  }

  let feedCache = null;

  function renderModal(bodyEl) {
    if (!feedCache) {
      bodyEl.innerHTML = '<div class="jl-card">JARVIS LUNA 실시간 피드를 불러오는 중입니다...</div>';
      return;
    }
    if (feedCache.__error) {
      bodyEl.innerHTML = `<div class="jl-card">실시간 피드 연결 대기 중 (${esc(feedCache.__error)}). 오프라인에서도 My style book. 9단계 기능은 정상 동작합니다.</div>`;
      return;
    }
    const sum = feedCache.summary || {};
    const cities = Object.values(feedCache.weather_by_city || {});
    const beauty = (feedCache.beauty_trends || []).slice(0, 4);
    const fashion = (feedCache.fashion_trends || []).slice(0, 4);

    bodyEl.innerHTML = `
      <div class="jl-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <strong>JARVIS LUNA · 11개 스타일북 팀 연동</strong>
          <div style="color:#666660;font-size:11.5px;margin-top:2px">검증 실데이터 ${esc(sum.total_collected_items ?? 0)}건 · 팀 ${esc(sum.teams_ok ?? 0)}/${esc(sum.teams_total ?? 11)} 정상 · 갱신 ${esc(fmtKst(feedCache.generated_at))}</div>
        </div>
        <a href="${DASHBOARD_URL}" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;color:#111;text-decoration:underline">관제 대시보드 ↗</a>
      </div>
      <div class="jl-sec">
        <h3>한국 주요 도시 실시간 스타일 룰</h3>
        <div class="jl-grid">
          ${cities.map((c) => `
            <div class="jl-card">
              <div style="display:flex;justify-content:space-between;font-weight:700"><span>${esc(c.city_name)}</span><span>${esc(c.temperature_c)}°C</span></div>
              <div style="color:#666660;font-size:11px;margin:2px 0 5px">${esc(c.style_rule?.condition_ko || '')}</div>
              <div><strong>아우터</strong> ${esc(c.style_rule?.outerwear || '-')}</div>
              <div><strong>신발</strong> ${esc(c.style_rule?.shoe_recommendation || '-')}</div>
              <div><strong>화장</strong> ${esc(c.style_rule?.makeup_finish || '-')}</div>
            </div>
          `).join('') || '<div class="jl-card">기상 룰 없음</div>'}
        </div>
      </div>
      <div class="jl-sec">
        <h3>최신 K-뷰티 · 호수 트렌드 (출처 검증)</h3>
        <div class="jl-link-list">
          ${beauty.map((b) => `<a class="jl-link-item" href="${esc(b.source_url)}" target="_blank" rel="noopener">${esc(b.title)}<small>${esc(b.publisher || '')} · ${esc(fmtKst(b.collected_at))}</small></a>`).join('') || '<div class="jl-card">수집된 뷰티 항목 없음</div>'}
        </div>
      </div>
      <div class="jl-sec">
        <h3>최신 패션 · 코디 · 악세사리 트렌드 (출처 검증)</h3>
        <div class="jl-link-list">
          ${fashion.map((f) => `<a class="jl-link-item" href="${esc(f.source_url)}" target="_blank" rel="noopener">${esc(f.title)}<small>${esc(f.publisher || '')} · ${esc(fmtKst(f.collected_at))}</small></a>`).join('') || '<div class="jl-card">수집된 패션 항목 없음</div>'}
        </div>
      </div>
    `;
  }

  function mount() {
    injectStyles();
    const sbBtn = document.getElementById('btn-open-sb');
    if (!sbBtn || document.getElementById('btn-jarvis-sync')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btn-jarvis-sync';
    btn.className = 'jl-btn';
    btn.innerHTML = '<span class="jl-dot" id="jl-sync-dot"></span><span>JARVIS</span>';
    sbBtn.parentElement.insertBefore(btn, sbBtn);

    const modal = document.createElement('div');
    modal.id = 'jl-modal';
    modal.className = 'jl-modal-bg';
    modal.innerHTML = `
      <div class="jl-sheet" role="dialog" aria-label="JARVIS LUNA 실시간 피드">
        <div class="jl-head">
          <span class="jl-title">JARVIS LUNA 실시간 스타일 엔진</span>
          <button type="button" class="jl-close" id="jl-close">닫기</button>
        </div>
        <div id="jl-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const bodyEl = modal.querySelector('#jl-body');
    btn.addEventListener('click', () => {
      renderModal(bodyEl);
      modal.classList.add('open');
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
