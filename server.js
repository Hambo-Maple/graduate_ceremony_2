const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

const clients = new Map();
const locks = new Set();

const initialStore = {
  activities: [
    {
      id: "demo",
      name: "弹幕抽奖 Demo 活动",
      status: "active",
      theme: "#1677ff",
      createdAt: new Date().toISOString()
    }
  ],
  participants: [],
  barrages: [],
  prizes: [
    {
      id: "prize_demo_1",
      activityId: "demo",
      name: "一等奖",
      winnerCount: 1,
      drawnCount: 0,
      sortOrder: 1,
      status: "active"
    },
    {
      id: "prize_demo_2",
      activityId: "demo",
      name: "二等奖",
      winnerCount: 3,
      drawnCount: 0,
      sortOrder: 2,
      status: "active"
    }
  ],
  winners: [],
  logs: []
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialStore, null, 2));
  }
}

function readStore() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeStore(store) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

function id(prefix) {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function maskedPhone(phone) {
  const value = normalizePhone(phone);
  if (value.length < 7) return value;
  return `${value.slice(0, 3)}****${value.slice(-4)}`;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("请求体过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("JSON 格式错误"));
      }
    });
    req.on("error", reject);
  });
}

function routePattern(pattern, pathname) {
  const names = [];
  const regex = new RegExp(
    `^${pattern.replace(/:[^/]+/g, (part) => {
      names.push(part.slice(1));
      return "([^/]+)";
    })}$`
  );
  const match = pathname.match(regex);
  if (!match) return null;
  return Object.fromEntries(names.map((name, index) => [name, decodeURIComponent(match[index + 1])]));
}

function publicActivity(activity) {
  return {
    ...activity,
    mobileUrl: `/mobile/${activity.id}`,
    screenUrl: `/screen/${activity.id}`
  };
}

function addClient(activityId, res) {
  if (!clients.has(activityId)) clients.set(activityId, new Set());
  clients.get(activityId).add(res);
  res.write(`event: connected\ndata: ${JSON.stringify({ activityId })}\n\n`);
  res.on("close", () => {
    clients.get(activityId)?.delete(res);
  });
}

function broadcast(activityId, event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients.get(activityId) || []) {
    res.write(payload);
  }
}

function getCandidateParticipants(store, activityId) {
  const winnerIds = new Set(
    store.winners
      .filter((winner) => winner.activityId === activityId && winner.recordStatus === "valid")
      .map((winner) => winner.participantId)
  );

  return store.participants.filter(
    (participant) =>
      participant.activityId === activityId && !participant.isBlocked && !winnerIds.has(participant.id)
  );
}

function secureShuffle(items) {
  return items
    .map((item) => ({ item, sort: crypto.randomInt(0, 1_000_000_000) }))
    .sort((a, b) => a.sort - b.sort)
    .map((entry) => entry.item);
}

async function handleApi(req, res, pathname) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  const store = readStore();

  if (req.method === "GET" && pathname === "/api/admin/activities") {
    return sendJson(res, 200, { activities: store.activities.map(publicActivity) });
  }

  if (req.method === "POST" && pathname === "/api/admin/activities") {
    const body = await readBody(req);
    const activity = {
      id: id("act"),
      name: String(body.name || "未命名活动").trim(),
      status: "active",
      theme: body.theme || "#1677ff",
      createdAt: new Date().toISOString()
    };
    store.activities.unshift(activity);
    writeStore(store);
    return sendJson(res, 201, { activity: publicActivity(activity) });
  }

  let params = routePattern("/api/activities/:activityId", pathname);
  if (req.method === "GET" && params) {
    const activity = store.activities.find((item) => item.id === params.activityId);
    if (!activity) return sendJson(res, 404, { message: "活动不存在" });
    return sendJson(res, 200, { activity: publicActivity(activity) });
  }

  params = routePattern("/api/activities/:activityId/screen", pathname);
  if (req.method === "GET" && params) {
    const activity = store.activities.find((item) => item.id === params.activityId);
    if (!activity) return sendJson(res, 404, { message: "活动不存在" });
    return sendJson(res, 200, {
      activity: publicActivity(activity),
      participantCount: store.participants.filter((item) => item.activityId === activity.id).length,
      barrageCount: store.barrages.filter((item) => item.activityId === activity.id).length,
      prizes: store.prizes.filter((item) => item.activityId === activity.id),
      winners: store.winners.filter((item) => item.activityId === activity.id && item.recordStatus === "valid")
    });
  }

  params = routePattern("/api/activities/:activityId/participants", pathname);
  if (req.method === "POST" && params) {
    const body = await readBody(req);
    const activity = store.activities.find((item) => item.id === params.activityId);
    if (!activity) return sendJson(res, 404, { message: "活动不存在" });

    const nickname = String(body.nickname || "").trim();
    const phone = normalizePhone(body.phone);
    if (!nickname) return sendJson(res, 400, { message: "请输入昵称" });
    if (phone.length < 7) return sendJson(res, 400, { message: "请输入有效手机号" });

    let participant = store.participants.find(
      (item) => item.activityId === activity.id && item.uniqueKey === phone
    );
    if (!participant) {
      participant = {
        id: id("user"),
        activityId: activity.id,
        nickname,
        phone,
        uniqueKey: phone,
        isBlocked: false,
        joinedAt: new Date().toISOString()
      };
      store.participants.push(participant);
    } else {
      participant.nickname = nickname;
      participant.phone = phone;
    }

    writeStore(store);
    broadcast(activity.id, "participant:count", {
      count: store.participants.filter((item) => item.activityId === activity.id).length
    });
    return sendJson(res, 200, { participant: { ...participant, maskedPhone: maskedPhone(participant.phone) } });
  }

  params = routePattern("/api/activities/:activityId/barrages", pathname);
  if (req.method === "POST" && params) {
    const body = await readBody(req);
    const content = String(body.content || "").trim();
    if (content.length < 1 || content.length > 50) return sendJson(res, 400, { message: "弹幕长度需为 1-50 字" });
    if (/(<script|<\/script|赌博|诈骗)/i.test(content)) return sendJson(res, 400, { message: "内容不符合规范" });

    const participant = store.participants.find(
      (item) => item.activityId === params.activityId && item.id === body.participantId
    );
    if (!participant) return sendJson(res, 404, { message: "请先报名参与活动" });

    const recent = store.barrages.find(
      (item) =>
        item.participantId === participant.id &&
        Date.now() - new Date(item.createdAt).getTime() < 3000
    );
    if (recent) return sendJson(res, 429, { message: "发送太快了，请稍后再试" });

    const barrage = {
      id: id("bar"),
      activityId: params.activityId,
      participantId: participant.id,
      nickname: participant.nickname,
      content,
      status: "approved",
      createdAt: new Date().toISOString()
    };
    store.barrages.push(barrage);
    writeStore(store);
    broadcast(params.activityId, "barrage:new", barrage);
    return sendJson(res, 201, { barrage });
  }

  params = routePattern("/api/admin/activities/:activityId/prizes", pathname);
  if (req.method === "GET" && params) {
    return sendJson(res, 200, { prizes: store.prizes.filter((item) => item.activityId === params.activityId) });
  }
  if (req.method === "POST" && params) {
    const body = await readBody(req);
    const prize = {
      id: id("prize"),
      activityId: params.activityId,
      name: String(body.name || "未命名奖品").trim(),
      winnerCount: Number(body.winnerCount || 1),
      drawnCount: 0,
      sortOrder: Number(body.sortOrder || store.prizes.length + 1),
      status: "active"
    };
    store.prizes.push(prize);
    writeStore(store);
    return sendJson(res, 201, { prize });
  }

  params = routePattern("/api/admin/activities/:activityId/lottery/draw", pathname);
  if (req.method === "POST" && params) {
    const body = await readBody(req);
    const lockKey = `${params.activityId}:${body.prizeId}`;
    if (locks.has(lockKey)) return sendJson(res, 409, { message: "当前奖项正在抽奖，请稍后" });
    locks.add(lockKey);
    try {
      const latest = readStore();
      const prize = latest.prizes.find((item) => item.activityId === params.activityId && item.id === body.prizeId);
      if (!prize) return sendJson(res, 404, { message: "奖品不存在" });

      const remaining = Math.max(0, prize.winnerCount - prize.drawnCount);
      if (remaining <= 0) return sendJson(res, 400, { message: "该奖项已抽完" });

      const candidates = getCandidateParticipants(latest, params.activityId);
      if (candidates.length < remaining) {
        return sendJson(res, 400, { message: `可抽奖人数不足，当前仅 ${candidates.length} 人` });
      }

      const selected = secureShuffle(candidates).slice(0, remaining);
      const now = new Date().toISOString();
      const winnerRecords = [];

      for (const participant of selected) {
        const hasValidWinner = latest.winners.some(
          (winner) =>
            winner.activityId === params.activityId &&
            winner.participantId === participant.id &&
            winner.recordStatus === "valid"
        );
        if (hasValidWinner) continue;

        winnerRecords.push({
          id: id("win"),
          activityId: params.activityId,
          prizeId: prize.id,
          prizeName: prize.name,
          participantId: participant.id,
          nickname: participant.nickname,
          maskedPhone: maskedPhone(participant.phone),
          drawTime: now,
          claimStatus: "unclaimed",
          recordStatus: "valid"
        });
      }

      if (winnerRecords.length !== remaining) {
        return sendJson(res, 409, { message: "抽奖冲突，请重试" });
      }

      latest.winners.push(...winnerRecords);
      prize.drawnCount += winnerRecords.length;
      latest.logs.push({ id: id("log"), type: "lottery.draw", activityId: params.activityId, prizeId: prize.id, createdAt: now });
      writeStore(latest);

      const result = { prize, winners: winnerRecords };
      broadcast(params.activityId, "lottery:result", result);
      return sendJson(res, 200, result);
    } finally {
      locks.delete(lockKey);
    }
  }

  params = routePattern("/api/admin/activities/:activityId/winners", pathname);
  if (req.method === "GET" && params) {
    return sendJson(res, 200, {
      winners: store.winners.filter((item) => item.activityId === params.activityId)
    });
  }

  sendJson(res, 404, { message: "接口不存在" });
}

function serveStatic(req, res, pathname) {
  let filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { message: "Forbidden" });
    return;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, "index.html");
  }

  const ext = path.extname(filePath);
  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8"
  };
  res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    const sseParams = routePattern("/api/activities/:activityId/events", url.pathname);
    if (req.method === "GET" && sseParams) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*"
      });
      addClient(sseParams.activityId, res);
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url.pathname);
      return;
    }

    serveStatic(req, res, url.pathname);
  } catch (error) {
    sendJson(res, 500, { message: error.message || "服务异常" });
  }
});

server.listen(PORT, () => {
  ensureDataFile();
  console.log(`Barrage lottery MVP running at http://localhost:${PORT}`);
});
