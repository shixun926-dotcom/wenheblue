using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace YardDuel
{
    /// <summary>
    /// 游戏总控：输入采样、固定 60Hz 逻辑步、联机消息分发、回合流程。
    /// 场景放置：创建空物体挂本脚本，并绑定两名 FighterController 与 HUD 文本。
    /// </summary>
    public sealed class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }
        /// <summary>当前是否处于联机对战（伤害由服务端权威结算，本地不重复扣血）。</summary>
        public bool IsNetworked => netReady && mySlot >= 0;

        public FighterController p1;
        public FighterController p2;
        public UnityEngine.UI.Text hpText1, hpText2, meterText1, meterText2, timerText, roundText, statusText;

        private int mySlot = -1;
        private bool netReady;
        private int round = 1;
        private int[] wins = { 0, 0 };
        private long deadline;
        private int frameCount;
        private float accumulator;
        private const float Step = 1f / 60f;
        private readonly Dictionary<string, KeyCode> keys = new Dictionary<string, KeyCode>
        {
            ["p1Left"] = KeyCode.A, ["p1Right"] = KeyCode.D, ["p1Jump"] = KeyCode.W,
            ["p1Guard"] = KeyCode.S, ["p1Light"] = KeyCode.F, ["p1Heavy"] = KeyCode.G, ["p1Special"] = KeyCode.H,
            ["p2Left"] = KeyCode.LeftArrow, ["p2Right"] = KeyCode.RightArrow, ["p2Jump"] = KeyCode.UpArrow,
            ["p2Guard"] = KeyCode.DownArrow, ["p2Light"] = KeyCode.J, ["p2Heavy"] = KeyCode.K, ["p2Special"] = KeyCode.L
        };

        private InputFrame p1Input, p2Input;
        private bool inFight;
        private int stateTick;

        private void Awake()
        {
            Instance = this;
            p1.local = true; p2.local = true; // 本地双人时双方均由键盘控制
        }

        private void Start()
        {
            NetClient.Instance.OnMessage += OnNetMessage;
            NetClient.Instance.OnConnected += () => SetStatus("已连接服务器");
            NetClient.Instance.OnDisconnected += () => SetStatus("连接已断开");
            ResetLocalMatch();
        }

        private void OnDestroy()
        {
            if (NetClient.Instance != null) NetClient.Instance.OnMessage -= OnNetMessage;
        }

        private void Update()
        {
            SampleInput();
            accumulator += Mathf.Min(Time.deltaTime, 0.2f);
            int steps = 0;
            while (accumulator >= Step && steps < 5)
            {
                Tick();
                accumulator -= Step;
                steps++;
            }
            if (steps == 5) accumulator = 0;
            UpdateHud();

            if (Input.GetKeyDown(KeyCode.Escape)) Application.Quit();
        }

        private void SampleInput()
        {
            p1Input = new InputFrame
            {
                left = Input.GetKey(keys["p1Left"]), right = Input.GetKey(keys["p1Right"]),
                jump = Input.GetKeyDown(keys["p1Jump"]), guard = Input.GetKey(keys["p1Guard"]),
                light = Input.GetKeyDown(keys["p1Light"]), heavy = Input.GetKeyDown(keys["p1Heavy"]),
                special = Input.GetKeyDown(keys["p1Special"])
            };
            p2Input = new InputFrame
            {
                left = Input.GetKey(keys["p2Left"]), right = Input.GetKey(keys["p2Right"]),
                jump = Input.GetKeyDown(keys["p2Jump"]), guard = Input.GetKey(keys["p2Guard"]),
                light = Input.GetKeyDown(keys["p2Light"]), heavy = Input.GetKeyDown(keys["p2Heavy"]),
                special = Input.GetKeyDown(keys["p2Special"])
            };
        }

        private void Tick()
        {
            frameCount++;
            if (!inFight) return;

            if (netReady && mySlot >= 0)
            {
                // 联机：本地只模拟自己，对手由网络快照驱动
                FighterController mine = mySlot == 0 ? p1 : p2;
                FighterController theirs = mySlot == 0 ? p2 : p1;
                InputFrame input = mySlot == 0 ? p1Input : p2Input;
                mine.SimulateLocal(input, frameCount);
                theirs.InterpolateRemote();
                Separate();
                if (++stateTick % 2 == 0) SendState(mine);
            }
            else
            {
                p1.SimulateLocal(p1Input, frameCount);
                p2.SimulateLocal(p2Input, frameCount);
                Separate();
            }
        }

        private void Separate()
        {
            float dx = p2.X - p1.X;
            float d = Mathf.Abs(dx);
            if (d < 1.2f && d > 0.001f)
            {
                float push = (1.2f - d) / 2f;
                float dir = dx > 0 ? 1 : -1;
                p1.MoveX(-dir * push);
                p2.MoveX(dir * push);
            }
        }

        private void SendState(FighterController f)
        {
            NetClient.Instance.Send(new StateMsg
            {
                x = f.X, y = f.Y, vx = 0, vy = 0,
                facing = f.Facing, grounded = f.Grounded,
                attack = f.currentMove, frame = 0,
                blocking = f.Blocking, meter = f.Meter,
                flash = f.Flash, knockdown = f.Knockdown
            });
        }

        private void OnNetMessage(string json)
        {
            ServerMessage m;
            try { m = JsonUtility.FromJson<ServerMessage>(json); }
            catch (Exception e) { Debug.LogWarning($"[YardDuel] bad json: {e.Message}"); return; }
            if (m == null || string.IsNullOrEmpty(m.type)) return;

            switch (m.type)
            {
                case "created":
                    mySlot = 0; SetStatus($"房间 {m.code} · 等待对手"); break;
                case "joined":
                    mySlot = 1; SetStatus($"房间 {m.code} · 等待房主开始"); break;
                case "lobby":
                    SetStatus($"房间 {m.code} · {(mySlot == 0 ? "房主" : "已加入")}"); break;
                case "gameStart":
                case "round":
                    BeginRound(m); break;
                case "state":
                    ApplyRemote(m); break;
                case "damage":
                    ApplyDamage(m); break;
                case "roundEnd":
                    EndRound(m); break;
                case "gameOver":
                    MatchOver(m); break;
                case "error":
                    SetStatus($"错误：{m.message}"); break;
            }
        }

        private void BeginRound(ServerMessage m)
        {
            round = m.round; wins = m.wins ?? new[] { 0, 0 };
            deadline = m.deadline;
            netReady = true; inFight = true;
            ApplyMode();
            p1.Reset(-4.5f); p2.Reset(4.5f);
            if (mySlot == 1) { p1.Reset(4.5f); p2.Reset(-4.5f); }
            SetStatus(m.type == "gameStart" ? "对战开始！" : $"ROUND {round}");
        }

        private void ApplyMode()
        {
            if (netReady && mySlot >= 0)
            {
                p1.local = mySlot == 0;
                p2.local = mySlot == 1;
            }
            else { p1.local = true; p2.local = true; }
        }

        private void ApplyRemote(ServerMessage m)
        {
            if (mySlot < 0 || m.slot == mySlot) return;
            FighterController remote = m.slot == 0 ? p1 : p2;
            remote.ApplyRemote(m.x, m.y, m.vx, m.vy, m.facing, m.grounded,
                m.attack, m.frame, m.blocking, m.meter, m.flash, m.knockdown);
        }

        private void ApplyDamage(ServerMessage m)
        {
            if (m.hp == null || m.hp.Length < 2) return;
            p1.SetHp(m.hp[0]); p2.SetHp(m.hp[1]);
            FighterController target = m.target == 0 ? p1 : p2;
            target.ApplyHitFrom(m.from, m.move, m.dmg, m.blocked, m.perfect, m.hp[m.target]);
        }

        private void EndRound(ServerMessage m)
        {
            inFight = false;
            wins = m.wins ?? wins;
            string who = m.winner < 0 ? "平局" : (m.winner == mySlot ? "你拿下本回合" : "对手拿下本回合");
            SetStatus($"ROUND {round} 结束 · {who}");
        }

        private void MatchOver(ServerMessage m)
        {
            inFight = false; netReady = false; ApplyMode();
            string result = m.winner < 0 ? "平局" : (m.youWin ? "你获胜！" : "你落败");
            SetStatus($"对战结束 · {result} · {wins[0]}:{wins[1]}");
        }

        public void ResetLocalMatch()
        {
            netReady = false; netModeLocal();
            p1.Reset(-4.5f); p2.Reset(4.5f);
            inFight = true; round = 1; wins = new[] { 0, 0 };
            SetStatus("本地双人对战 · 开始！");
        }

        private void netModeLocal()
        {
            mySlot = -1; ApplyMode();
        }

        private void UpdateHud()
        {
            if (hpText1 != null) hpText1.text = $"{p1.hp}%";
            if (hpText2 != null) hpText2.text = $"{p2.hp}%";
            if (meterText1 != null) meterText1.text = $"{Mathf.FloorToInt(p1.Meter)}%";
            if (meterText2 != null) meterText2.text = $"{Mathf.FloorToInt(p2.Meter)}%";
            if (roundText != null) roundText.text = $"ROUND {round}  {wins[0]}:{wins[1]}";
            if (timerText != null)
            {
                long secs = deadline > 0 ? Math.Max(0, (deadline - DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()) / 1000) : 60;
                timerText.text = secs.ToString("00");
            }
        }

        private void SetStatus(string s) { if (statusText != null) statusText.text = s; }
    }
}
