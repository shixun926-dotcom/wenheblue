using System.Collections.Generic;
using UnityEngine;

namespace YardDuel
{
    /// <summary>
    /// 逐帧精灵动画：8 个姿态（idle/walk/jump/light/heavy/guard/special/hurt）。
    /// 将 AI 生成的透明 PNG 帧导入 Unity 后，按 "iron-idle" / "bronze-guard" 命名，
    /// 在面板中绑定到对应槽位即可。walk 姿态用双帧摆动模拟行走。
    /// </summary>
    public sealed class SpriteAnimator : MonoBehaviour
    {
        public SpriteRenderer target;
        public Sprite idle, walk, jump, heavy, guard, special, hurt;
        public new Sprite light;
        [Range(1f, 30f)] public float pixelsPerUnit = 26f;
        public float walkFps = 8f;

        private string pose = "idle";
        private float tick;

        public void SetPose(string next)
        {
            if (pose == next) return;
            pose = next;
            tick = 0;
            Apply();
        }

        private void Update()
        {
            tick += Time.deltaTime;
            if (pose == "walk" && walk != null && idle != null)
            {
                // 每 1/walkFps 秒在 idle/walk 间切换，制造迈步感
                target.sprite = Mathf.FloorToInt(tick * walkFps) % 2 == 0 ? idle : walk;
            }
        }

        private void Apply()
        {
            if (target == null) return;
            Sprite s = null;
            switch (pose)
            {
                case "walk": s = walk != null ? walk : idle; break;
                case "jump": s = jump; break;
                case "light": s = light; break;
                case "heavy": s = heavy; break;
                case "guard": s = guard; break;
                case "special": s = special; break;
                case "hurt": s = hurt; break;
                default: s = idle; break;
            }
            if (s != null) target.sprite = s;
        }

        /// <summary>按命名约定自动从 Resources/Sprites 加载全套帧，减少手动绑定。</summary>
        public void AutoLoad(string tag)
        {
            idle = Load(tag, "idle"); walk = Load(tag, "walk"); jump = Load(tag, "jump");
            light = Load(tag, "light"); heavy = Load(tag, "heavy"); guard = Load(tag, "guard");
            special = Load(tag, "special"); hurt = Load(tag, "hurt");
            Apply();
        }

        private static Sprite Load(string tag, string poseName)
        {
            return Resources.Load<Sprite>($"Sprites/{tag}-{poseName}");
        }
    }
}
