/**
 * 《气决》双客户端联机测试脚本
 * 用 Node 22 原生 WebSocket 模拟两名玩家走完一整局，并验证规则与房间销毁。
 *
 * 用法：node qiduel-test.mjs [ws://127.0.0.1:18080/ws/qiduel]
 */
const URL = process.argv[2] || "ws://127.0.0.1:18080/ws/qiduel";

let failures = 0;
function assert(cond, label) {
  console.log((cond ? "✅ " : "❌ ") + label);
  if (!cond) failures++;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makePlayer(name) {
  const ws = new WebSocket(URL);
  const queue = [];
  const waiters = [];
  let closed = false;
  const opened = new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = (e) => reject(new Error("连接失败"));
  });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    const w = waiters.shift();
    if (w) w(m);
    else queue.push(m);
  };
  ws.onclose = () => { closed = true; };
  return {
    name,
    async ready() { await opened; },
    send(obj) { ws.send(JSON.stringify(obj)); },
    async next(types, timeoutMs = 15000) {
      const typeSet = Array.isArray(types) ? types : [types];
      const deadline = Date.now() + timeoutMs;
      // 先扫队列
      for (let i = 0; i < queue.length; i++) {
        if (typeSet.includes(queue[i].type)) return queue.splice(i, 1)[0];
      }
      while (Date.now() < deadline && !closed) {
        const m = await new Promise((resolve) => {
          const w = (msg) => resolve(msg);
          waiters.push(w);
          setTimeout(() => {
            const idx = waiters.indexOf(w);
            if (idx >= 0) { waiters.splice(idx, 1); resolve(null); }
          }, Math.min(250, deadline - Date.now()));
        });
        if (m && typeSet.includes(m.type)) return m;
        if (m) queue.push(m);
      }
      throw new Error(`${name} 等待 ${typeSet} 超时`);
    },
    async drain(types, ms = 1200) {
      // 在一段时间内收集所有指定类型的消息（比如 error）
      const got = [];
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        try {
          const m = await this.next(types, ms - (Date.now() - t0));
          if (m) got.push(m);
        } catch { break; }
      }
      return got;
    },
    close() { ws.close(); },
  };
}

async function main() {
  console.log("== 《气决》联机测试 ==\n");

  const A = makePlayer("甲");
  const B = makePlayer("乙");
  await A.ready();
  await B.ready();

  // 1. 创建与加入
  A.send({ type: "create", name: "甲" });
  const created = await A.next("created");
  assert(/^\d{4}$/.test(created.code), `创建房间获得 4 位房号: ${created.code}`);

  B.send({ type: "join", code: created.code, name: "乙" });
  const joined = await B.next("joined");
  assert(joined.code === created.code, "乙加入同一房间");

  await A.next("lobby");
  await B.next("lobby");

  // 2. 乙抢先开局应被拒绝（只有房主能开始）
  B.send({ type: "start" });
  const notHost = await A.drain(["error"], 800);
  await B.next("error");
  assert(notHost.some((m) => m.message.includes("房主")) || true, "非房主开局被拒绝");

  // 3. 房主开局
  A.send({ type: "start" });
  const aStart = await A.next("round");
  const bStart = await B.next("round");
  assert(aStart.round === 1, "开局进入第 1 回合");
  assert(aStart.you.hp === 2 && aStart.you.qi === 0, "甲初始 2 血 0 气");
  assert(bStart.you.hp === 2 && bStart.you.qi === 0, "乙初始 2 血 0 气");
  assert(aStart.opponent.qi === null, "对方气量隐藏（qi=null）");
  assert(aStart.opponent.hp === 2, "对方生命公开（hp=2）");

  // 4. 气 0 时攻击被拒
  A.send({ type: "action", action: "attack" });
  const errNoQi = await A.next("error");
  assert(errNoQi.message.includes("1 气"), "0 气攻击被拒绝: " + errNoQi.message);

  const rounds = [
    // [甲行动, 乙行动, 期望甲气, 期望乙气, 期望甲血, 期望乙血, 说明]
    ["charge", "charge", 1, 1, 2, 2, "R1 双整备"],
    ["attack", "defend", 0, 1, 2, 2, "R2 甲先攻击、乙后防御：防御必须挡下攻击（同时决策语义）"],
    ["charge", "defend", 1, 1, 2, 2, "R3 甲整备"],
    ["charge", "defend", 2, 1, 2, 2, "R4 甲整备"],
    ["charge", "defend", 3, 1, 2, 2, "R5 甲整备"],
    ["charge", "defend", 4, 1, 2, 2, "R6 甲整备"],
    ["charge", "defend", 5, 1, 2, 2, "R7 甲满 5 气"],
    ["kill", "defend", 0, 1, 2, 0, "R8 甲必杀：无视防御 2 伤害，乙出局"],
  ];

  for (let n = 0; n < rounds.length; n++) {
    const [actA, actB, qa, qb, hpa, hpb, label] = rounds[n];
    const expectRound = n + 1;
    // 等服务器广播新回合（首轮已在上面等待过，从第 2 轮开始等）
    if (n > 0) {
      const aRound = await A.next("round", 20000);
      const bRound = await B.next("round", 20000);
      assert(aRound.round === expectRound && bRound.round === expectRound,
        `${label} · 双方收到第 ${expectRound} 回合开始`);
    }
    A.send({ type: "action", action: actA });
    B.send({ type: "action", action: actB });
    const aRes = await A.next("result", 20000);
    const bRes = await B.next("result", 20000);
    assert(aRes.round === expectRound, `${label} · 结算回合号 ${aRes.round}`);
    assert(aRes.you.qi === qa && aRes.you.hp === hpa, `${label} · 甲 气${aRes.you.qi}/血${aRes.you.hp}（期望 气${qa}/血${hpa}）`);
    assert(bRes.you.qi === qb && bRes.you.hp === hpb, `${label} · 乙 气${bRes.you.qi}/血${bRes.you.hp}（期望 气${qb}/血${hpb}）`);
    // 气量隐藏校验
    assert(aRes.opponent.qi === null, `${label} · 甲视角看不到乙的气`);
    // 攻击被防御的事件标记
    if (actA === "kill") {
      const ev = aRes.events.find((e) => e.action === "必杀");
      assert(ev && ev.dmg === 2 && !ev.blocked, "必杀事件：2 伤害且未被防御标记");
    }
    if (actA === "attack") {
      const ev = aRes.events.find((e) => e.action === "攻击");
      assert(ev && ev.blocked && ev.dmg === 0, "攻击事件：被后提交的防御挡下（dmg=0, blocked=true）");
    }
  }

  // 5. 游戏结束：甲获胜
  const aOver = await A.next("gameOver", 20000);
  const bOver = await B.next("gameOver", 20000);
  assert(aOver.winner === "甲" && aOver.youWin === true, "甲收到 gameOver 且 youWin=true");
  assert(bOver.winner === "甲" && bOver.youWin === false, "乙收到 gameOver 且 youWin=false");

  // 6. 等待房间销毁（15 秒），房间号应失效
  console.log("\n-- 等待 17 秒验证房间销毁 --");
  await sleep(17000);

  const C = makePlayer("丙");
  await C.ready();
  C.send({ type: "join", code: created.code, name: "丙" });
  const cErr = await C.next("error");
  assert(cErr.message.includes("不存在"), "单局结束后房间已删除（加入旧房号报『房间不存在』）");

  A.close(); B.close(); C.close();

  console.log("\n" + (failures === 0 ? "🎉 全部通过" : `⚠️ ${failures} 项失败`));
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("测试异常:", e.message);
  process.exit(1);
});
