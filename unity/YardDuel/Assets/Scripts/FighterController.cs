using System;
using UnityEngine;

namespace YardDuel
{
    /// <summary>招式定义，与网页版数值保持一致。</summary>
    [Serializable]
    public struct MoveDef
    {
        public int startup, active, recovery, damage, reach, stun, meter;
        public float knockback;
        public bool knockdown, guardBreak, advance, low, air;

        public int Total => startup + active + recovery;
    }

    /// <summary>
    /// 战士控制：本地玩家由键盘驱动，远端玩家由网络快照驱动。
    /// 逻辑以 60Hz 固定步进运行，与网页版规则一致。
    /// </summary>
    public sealed class FighterController : MonoBehaviour
    {
        public int slot;
        public bool local;
        public SpriteRenderer body;
        public SpriteAnimator animator;
        public FighterController opponent;

        [Header("平衡数值")]
        public int maxHp = 100;
        public float moveSpeed = 1.75f;
        public float jumpVelocity = 7.5f;
        public float gravity = 0.42f;
        public float specialCost = 50f;
        public float groundY = -2.3f;
        public float leftWall = -7.2f, rightWall = 7.2f;

        public int hp { get; private set; }
        public float meter { get; private set; }
        public bool grounded { get; private set; } = true;
        public bool blocking { get; private set; }
        public int facing { get; private set; } = 1;
        public bool stunned => stun > 0;
        public string currentMove => attackName;

        private float x, y, vx, vy;
        private int stun, knockdown, flash, comboCount, comboTimer;
        private string attackName;
        private MoveDef attackDef;
        private int attackFrame;
        private bool attackConnected;
        private int guardStart;
        private string buffer;
        private int bufferTimer;
        private readonly string[] chain = new string[3];
        private int chainCount, chainTimer;
        private const int Fps = 60;

        // 网络快照插值目标
        private float targetX, targetY;
        private string remoteMove;
        private int remoteFrame;
        private bool remoteBlocking;
        private float remoteMeter;
        private bool hasRemote;

        public static MoveDef GetMove(string name)
        {
            switch (name)
            {
                case "light": return new MoveDef { startup=5, active=4, recovery=9, damage=6, reach=32, stun=13, meter=7, knockback=1.0f };
                case "heavy": return new MoveDef { startup=10, active=5, recovery=18, damage=14, reach=38, stun=20, meter=10, knockback=2.6f };
                case "sweep": return new MoveDef { startup=8, active=4, recovery=16, damage=9, reach=36, stun=22, meter=8, knockback=2.2f, low=true, knockdown=true };
                case "dash": return new MoveDef { startup=9, active=6, recovery=20, damage=13, reach=45, stun=22, meter=10, knockback=3.5f, advance=true };
                case "combo3": return new MoveDef { startup=7, active=5, recovery=21, damage=20, reach=42, stun=26, meter=12, knockback=5.0f, knockdown=true };
                case "airLight": return new MoveDef { startup=4, active=6, recovery=12, damage=8, reach=30, stun=14, meter=7, knockback=1.2f, air=true };
                case "airHeavy": return new MoveDef { startup=7, active=6, recovery=16, damage=13, reach=35, stun=18, meter=10, knockback=2.6f, air=true };
                case "special": return new MoveDef { startup=8, active=9, recovery=24, damage=24, reach=58, stun=28, meter=0, knockback=6.0f, knockdown=true, guardBreak=true, advance=true };
                default: return new MoveDef();
            }
        }

        public void Reset(float spawnX)
        {
            x = spawnX; y = groundY; vx = vy = 0;
            hp = maxHp; meter = 0;
            grounded = true; blocking = false;
            facing = slot == 0 ? 1 : -1;
            stun = knockdown = flash = 0;
            attackName = null; buffer = null; bufferTimer = 0;
            comboCount = comboTimer = chainCount = chainTimer = 0;
            hasRemote = false;
            ApplyTransform();
        }

        public void SetHp(int value) { hp = Mathf.Clamp(value, 0, maxHp); }
        public void AddMeter(float value) { meter = Mathf.Clamp(meter + value, 0, 100); }
        public void MoveX(float delta) { x = Mathf.Clamp(x + delta, leftWall, rightWall); ApplyTransform(); }

        public void ApplyRemote(float rx, float ry, float rvx, float rvy, int rfacing, bool rgrounded,
            string rAttack, int rFrame, bool rBlocking, float rMeter, int rFlash, int rKnockdown)
        {
            targetX = rx; targetY = ry;
            facing = rfacing; grounded = rgrounded;
            remoteMove = rAttack; remoteFrame = rFrame;
            remoteBlocking = rBlocking; remoteMeter = rMeter;
            hasRemote = true;
            if (rFlash > 0) flash = rFlash;
            knockdown = rKnockdown;
            vx = rvx; vy = rvy;
        }

        public void SimulateLocal(InputFrame input, int frameCount)
        {
            if (!local || opponent == null) return;
            if (stun > 0) stun--;
            if (knockdown > 0) knockdown--;
            if (flash > 0) flash--;
            if (chainTimer > 0 && --chainTimer == 0) chainCount = 0;
            if (comboTimer > 0 && --comboTimer == 0) comboCount = 0;

            bool guardDown = input.guard;
            if (guardDown && !blocking) guardStart = frameCount;
            bool canAct = stun <= 0 && knockdown <= 0 && string.IsNullOrEmpty(attackName);
            blocking = guardDown && grounded && canAct;
            if (canAct) facing = opponent.X >= x ? 1 : -1;

            if (stun <= 0 && knockdown <= 0)
            {
                if (input.special) buffer = "special";
                else if (input.heavy) buffer = "heavy";
                else if (input.light) buffer = "light";
                if (buffer != null) bufferTimer = 16;
            }
            if (bufferTimer > 0 && --bufferTimer == 0) buffer = null;

            if (canAct)
            {
                if (buffer != null)
                {
                    string kind = buffer; buffer = null; bufferTimer = 0;
                    TryAttack(kind, input);
                }
                float move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
                vx = move * (blocking ? 0.45f : moveSpeed);
                if (input.jump && grounded && !blocking)
                {
                    vy = jumpVelocity; grounded = false;
                }
            }
            else if (!string.IsNullOrEmpty(attackName) && attackDef.advance && attackFrame < attackDef.startup + attackDef.active)
            {
                vx = facing * 3.3f;
            }
            else if (stun > 0 || knockdown > 0)
            {
                vx *= 0.86f;
            }

            x += vx;
            if (!grounded || vy < 0)
            {
                vy += gravity;
                y += vy;
                if (y >= groundY)
                {
                    y = groundY; vy = 0; grounded = true;
                    if (!string.IsNullOrEmpty(attackName) && attackName.StartsWith("air")) attackName = null;
                }
            }
            x = Mathf.Clamp(x, leftWall, rightWall);
            AdvanceAttack();
            meter = Mathf.Clamp(meter, 0, 100);
            ApplyTransform();
        }

        private void TryAttack(string kind, InputFrame input)
        {
            if (!string.IsNullOrEmpty(attackName) || stun > 0 || knockdown > 0) return;
            string name;
            if (kind == "special")
            {
                if (meter < specialCost) return;
                name = "special";
                meter -= specialCost;
            }
            else if (kind == "heavy")
            {
                bool forward = input.right || input.left;
                if (grounded && chainCount >= 2 && chain[chainCount - 1] == "L" && chain[chainCount - 2] == "L") name = "combo3";
                else if (grounded && forward) name = "dash";
                else name = grounded ? "heavy" : "airHeavy";
            }
            else
            {
                name = input.guard && grounded ? "sweep" : (grounded ? "light" : "airLight");
            }
            attackName = name;
            attackDef = GetMove(name);
            attackFrame = 0;
            attackConnected = false;
            blocking = false;
            if (name == "light" && grounded)
            {
                if (chainCount < 3) chain[chainCount++] = "L";
                chainTimer = 42;
            }
            if (name == "combo3" || name == "heavy") chainCount = 0;
        }

        private void AdvanceAttack()
        {
            if (string.IsNullOrEmpty(attackName)) return;
            attackFrame++;
            if (attackFrame >= attackDef.startup && attackFrame < attackDef.startup + attackDef.active && !attackConnected)
            {
                if (CanConnect())
                {
                    attackConnected = true;
                    // 本地模式自行结算伤害；联机模式由服务端权威结算（GameManager.ApplyDamage）。
                    if (local && opponent != null && IsNetFight() == false)
                        ResolveLocalHit();
                }
            }
            if (attackFrame >= attackDef.Total) attackName = null;
        }

        private static bool IsNetFight()
        {
            return GameManager.Instance != null && GameManager.Instance.IsNetworked;
        }

        /// <summary>本地双人对战命中结算：防御削血、气槽、硬直、击倒、连击。</summary>
        private void ResolveLocalHit()
        {
            string move = attackName;
            MoveDef def = attackDef;
            bool facingEachOther = opponent.facing == -facing;
            bool blocked = opponent.blocking && facingEachOther && !def.guardBreak;
            int dmg = def.damage + (move == "combo3" ? 3 : 0);
            if (blocked) dmg = Mathf.Max(1, Mathf.FloorToInt(def.damage * 0.12f));
            else if (def.guardBreak && opponent.blocking) dmg = Mathf.FloorToInt(dmg * 0.65f);

            opponent.SetHp(Mathf.Max(0, opponent.hp - dmg));
            meter = Mathf.Clamp(meter + def.meter, 0, 100);

            if (blocked)
            {
                opponent.AddMeter(4);
                opponent.flash = 3;
                vx -= facing * 0.4f;
                return;
            }

            opponent.stun = def.stun;
            opponent.flash = 8;
            opponent.vx = facing * def.knockback;
            if (def.knockdown) { opponent.knockdown = 30; opponent.grounded = false; opponent.vy = 4.2f; }
            opponent.AddMeter(def.meter * 0.55f);
            opponent.comboCount = opponent.comboTimer > 0 ? opponent.comboCount + 1 : 1;
            opponent.comboTimer = 72;
        }

        private bool CanConnect()
        {
            float dx = (opponent.X - x) * facing;
            if (dx < 5 || dx > attackDef.reach) return false;
            if (attackDef.low && opponent.Grounded) return false;
            if (attackDef.air && opponent.Grounded) return true;
            return true;
        }

        public void ApplyHitFrom(int fromSlot, string move, int damage, bool blocked, bool perfect, int resultHp)
        {
            SetHp(resultHp);
            var def = GetMove(move);
            if (blocked) { flash = 3; return; }
            stun = def.stun; flash = 8;
            vx = facing * -def.knockback;
            if (def.knockdown) { knockdown = 30; grounded = false; vy = 4.2f; }
            AddMeter(def.meter * 0.55f);
            comboCount = comboTimer > 0 ? comboCount + 1 : 1;
            comboTimer = 72;
        }

        public void InterpolateRemote()
        {
            if (!local || !hasRemote) return;
            x += (targetX - x) * 0.42f;
            y += (targetY - y) * 0.42f;
            blocking = remoteBlocking;
            meter = remoteMeter;
            if (!string.IsNullOrEmpty(remoteMove) && GetMove(remoteMove).Total > 0)
            {
                if (attackName != remoteMove)
                {
                    attackName = remoteMove; attackDef = GetMove(remoteMove);
                }
                attackFrame = remoteFrame;
            }
            else attackName = null;
            ApplyTransform();
        }

        private void ApplyTransform()
        {
            transform.position = new Vector3(x, y, slot == 0 ? -0.1f : 0.1f);
            if (body != null) body.flipX = slot == 0 ? facing < 0 : facing > 0;
            if (animator != null)
                animator.SetPose(local ? LocalPose() : (string.IsNullOrEmpty(attackName) ? (blocking ? "guard" : (grounded ? "idle" : "jump")) : PoseOf(attackName)));
        }

        private string LocalPose()
        {
            if (flash > 0 || stun > 0 || knockdown > 0) return "hurt";
            if (!string.IsNullOrEmpty(attackName)) return PoseOf(attackName);
            if (blocking) return "guard";
            if (!grounded) return "jump";
            if (Mathf.Abs(vx) > 0.2f) return "walk";
            return "idle";
        }

        private string PoseOf(string move)
        {
            if (move == "special") return "special";
            if (move == "heavy" || move == "dash" || move == "combo3" || move == "airHeavy") return "heavy";
            return "light";
        }

        public float X => x;
        public float Y => y;
        public bool Grounded => grounded;
        public float Meter => meter;
        public bool Blocking => blocking;
        public int Facing => facing;
        public int Flash => flash;
        public int Knockdown => knockdown;
    }

    public struct InputFrame
    {
        public bool left, right, jump, guard, light, heavy, special;
    }
}
