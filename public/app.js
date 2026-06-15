const app = document.querySelector("#app");
const state = {
  participant: JSON.parse(localStorage.getItem("participant") || "null")
};

function api(path, options = {}) {
  return fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  }).then(async (response) => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "请求失败");
    return data;
  });
}

function route() {
  const [_, page, activityId] = location.pathname.split("/");
  if (page === "screen") return renderScreen(activityId || "demo");
  if (page === "mobile") return renderMobile(activityId || "demo");
  if (page === "admin") return renderAdmin();
  return renderHome();
}

function html(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ""), "");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderHome() {
  app.innerHTML = html`
    <main class="shell">
      <div class="topbar">
        <div class="brand">弹幕抽奖系统 MVP</div>
        <nav class="nav">
          <a href="/admin">管理后台</a>
          <a href="/screen/demo">Demo 大屏</a>
          <a href="/mobile/demo">Demo 手机端</a>
        </nav>
      </div>
      <section class="grid">
        <div class="card">
          <h2>核心闭环</h2>
          <p class="muted">活动创建、扫码报名、发送弹幕、大屏实时展示、自动抽奖。</p>
        </div>
        <div class="card">
          <h2>抽奖规则</h2>
          <p class="muted">同一活动中，每个用户最多只能中奖一次。后端抽奖池会自动排除已中奖用户。</p>
        </div>
      </section>
    </main>
  `;
}

async function renderMobile(activityId) {
  const { activity } = await api(`/api/activities/${activityId}`);
  const current = state.participant?.activityId === activityId ? state.participant : null;
  app.innerHTML = html`
    <main class="mobile">
      <section class="card">
        <h2>${escapeHtml(activity.name)}</h2>
        <p class="muted">填写信息后发送弹幕并参与抽奖。</p>
        <form id="joinForm" class="form">
          <input name="nickname" placeholder="昵称" value="${escapeHtml(current?.nickname || "")}" required />
          <input name="phone" placeholder="手机号，作为唯一中奖身份" value="${escapeHtml(current?.phone || "")}" required />
          <button>保存参与信息</button>
        </form>
      </section>
      <section class="card" style="margin-top:16px">
        <h3>发送弹幕</h3>
        <form id="barrageForm" class="form">
          <input name="content" maxlength="50" placeholder="输入你想上墙的话" required />
          <button ${current ? "" : "disabled"}>发送</button>
        </form>
        <p id="mobileTip" class="muted">${current ? `当前身份：${escapeHtml(current.nickname)}` : "请先保存参与信息"}</p>
      </section>
    </main>
  `;

  document.querySelector("#joinForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await api(`/api/activities/${activityId}/participants`, {
        method: "POST",
        body: JSON.stringify({
          nickname: form.get("nickname"),
          phone: form.get("phone")
        })
      });
      state.participant = data.participant;
      localStorage.setItem("participant", JSON.stringify(data.participant));
      renderMobile(activityId);
    } catch (error) {
      alert(error.message);
    }
  });

  document.querySelector("#barrageForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.participant) return;
    const form = new FormData(event.currentTarget);
    try {
      await api(`/api/activities/${activityId}/barrages`, {
        method: "POST",
        body: JSON.stringify({
          participantId: state.participant.id,
          content: form.get("content")
        })
      });
      event.currentTarget.reset();
      document.querySelector("#mobileTip").textContent = "发送成功，等待上墙";
    } catch (error) {
      alert(error.message);
    }
  });
}

async function renderScreen(activityId) {
  const data = await api(`/api/activities/${activityId}/screen`);
  app.innerHTML = html`
    <main class="screen">
      <header class="screen-header">
        <div>
          <div class="screen-title">${escapeHtml(data.activity.name)}</div>
          <div class="screen-meta">
            <span class="pill" id="participantCount">参与 ${data.participantCount}</span>
            <span class="pill" id="barrageCount">弹幕 ${data.barrageCount}</span>
          </div>
        </div>
        <div class="qr">
          <div>
            <strong>扫码参与</strong>
            <div class="muted">${location.origin}/mobile/${activityId}</div>
          </div>
        </div>
      </header>
      <div class="barrage-layer" id="barrageLayer"></div>
      <section class="winner-panel" id="winnerPanel">
        <strong>中奖结果</strong>
        <div class="winner-grid" id="winnerGrid">
          ${data.winners.map((winner) => `<div class="winner">${escapeHtml(winner.prizeName)}：${escapeHtml(winner.nickname)}<br>${escapeHtml(winner.maskedPhone)}</div>`).join("") || '<span class="muted">等待抽奖</span>'}
        </div>
      </section>
    </main>
  `;

  let barrageCount = data.barrageCount;
  const source = new EventSource(`/api/activities/${activityId}/events`);
  source.addEventListener("barrage:new", (event) => {
    const barrage = JSON.parse(event.data);
    barrageCount += 1;
    document.querySelector("#barrageCount").textContent = `弹幕 ${barrageCount}`;
    addBarrage(barrage);
  });
  source.addEventListener("participant:count", (event) => {
    const payload = JSON.parse(event.data);
    document.querySelector("#participantCount").textContent = `参与 ${payload.count}`;
  });
  source.addEventListener("lottery:result", (event) => {
    const payload = JSON.parse(event.data);
    const grid = document.querySelector("#winnerGrid");
    grid.innerHTML = payload.winners
      .map((winner) => `<div class="winner">${escapeHtml(payload.prize.name)}：${escapeHtml(winner.nickname)}<br>${escapeHtml(winner.maskedPhone)}</div>`)
      .join("");
  });
}

function addBarrage(barrage) {
  const layer = document.querySelector("#barrageLayer");
  const el = document.createElement("div");
  const tracks = Math.max(1, Math.floor(layer.clientHeight / 54));
  const track = Math.floor(Math.random() * tracks);
  const colors = ["#ffffff", "#9fe8ff", "#ffd166", "#a7f3d0", "#fecdd3"];
  el.className = "barrage";
  el.style.top = `${track * 54}px`;
  el.style.color = colors[Math.floor(Math.random() * colors.length)];
  el.style.animationDuration = `${9 + Math.random() * 5}s`;
  el.textContent = `${barrage.nickname}：${barrage.content}`;
  layer.appendChild(el);
  el.addEventListener("animationend", () => el.remove());
}

async function renderAdmin() {
  const { activities } = await api("/api/admin/activities");
  const activeId = new URLSearchParams(location.search).get("activity") || activities[0]?.id || "demo";
  const screen = await api(`/api/activities/${activeId}/screen`);
  const winners = await api(`/api/admin/activities/${activeId}/winners`);

  app.innerHTML = html`
    <main class="shell">
      <div class="topbar">
        <div class="brand">管理后台</div>
        <nav class="nav">
          <a href="/screen/${activeId}" target="_blank">打开大屏</a>
          <a href="/mobile/${activeId}" target="_blank">打开手机端</a>
        </nav>
      </div>
      <section class="grid">
        <div class="card">
          <h2>创建活动</h2>
          <form id="activityForm" class="form">
            <input name="name" placeholder="活动名称" required />
            <button>创建</button>
          </form>
          <div class="list" style="margin-top:14px">
            ${activities.map((activity) => `<a class="item" href="/admin?activity=${activity.id}">${escapeHtml(activity.name)}<br><span class="muted">${activity.id}</span></a>`).join("")}
          </div>
        </div>
        <div class="card">
          <h2>奖品配置</h2>
          <form id="prizeForm" class="form">
            <input name="name" placeholder="奖品名称" required />
            <input name="winnerCount" type="number" min="1" value="1" required />
            <button>添加奖品</button>
          </form>
          <div class="list" style="margin-top:14px">
            ${screen.prizes.map((prize) => `<div class="item">${escapeHtml(prize.name)}：${prize.drawnCount}/${prize.winnerCount}</div>`).join("") || '<p class="muted">暂无奖品</p>'}
          </div>
        </div>
        <div class="card">
          <h2>抽奖控制</h2>
          <form id="drawForm" class="form">
            <select name="prizeId">
              ${screen.prizes.map((prize) => `<option value="${prize.id}">${escapeHtml(prize.name)}，剩余 ${prize.winnerCount - prize.drawnCount}</option>`).join("")}
            </select>
            <button ${screen.prizes.length ? "" : "disabled"}>开始抽奖</button>
          </form>
          <p class="muted">抽奖池会自动排除当前活动已中奖用户。</p>
        </div>
      </section>
      <section class="card" style="margin-top:16px">
        <h2>中奖名单</h2>
        <table class="admin-table">
          <thead><tr><th>奖项</th><th>昵称</th><th>手机号</th><th>时间</th></tr></thead>
          <tbody>
            ${winners.winners.map((winner) => `<tr><td>${escapeHtml(winner.prizeName)}</td><td>${escapeHtml(winner.nickname)}</td><td>${escapeHtml(winner.maskedPhone)}</td><td>${escapeHtml(winner.drawTime)}</td></tr>`).join("")}
          </tbody>
        </table>
      </section>
    </main>
  `;

  document.querySelector("#activityForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await api("/api/admin/activities", {
        method: "POST",
        body: JSON.stringify({ name: form.get("name") })
      });
      location.href = `/admin?activity=${data.activity.id}`;
    } catch (error) {
      alert(error.message);
    }
  });

  document.querySelector("#prizeForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api(`/api/admin/activities/${activeId}/prizes`, {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          winnerCount: Number(form.get("winnerCount"))
        })
      });
      renderAdmin();
    } catch (error) {
      alert(error.message);
    }
  });

  document.querySelector("#drawForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api(`/api/admin/activities/${activeId}/lottery/draw`, {
        method: "POST",
        body: JSON.stringify({ prizeId: form.get("prizeId") })
      });
      alert(`中奖：${result.winners.map((winner) => winner.nickname).join("、")}`);
      renderAdmin();
    } catch (error) {
      alert(error.message);
    }
  });
}

route();
