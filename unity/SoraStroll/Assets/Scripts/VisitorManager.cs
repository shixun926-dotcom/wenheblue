using System.Collections.Generic;
using UnityEngine;

namespace SoraStroll
{
    /// <summary>
    /// 10人同时在线漫步访客管理器（Demo 内置 2 位 AI 同游访客，预留 WebSocket 同步接口）
    /// </summary>
    public class VisitorManager : MonoBehaviour
    {
        public const int MaxVisitors = 10;
        public bool demoMode = true;

        private class Stroller
        {
            public Transform root;
            public float targetZ;
            public float speed;
            public float pauseTimer;
            public float walkCycle;
            public float baseY;
        }

        private readonly List<Stroller> _demoStrollers = new List<Stroller>();

        private void Start()
        {
            SpawnDemoStroller("星野", 6.7f, 18f, 44f, 1.15f, new Color(0.48f, 0.56f, 0.66f), new Color(0.95f, 0.87f, 0.75f));
            SpawnDemoStroller("青葉", -2.3f, 34f, 10f, 0.95f, new Color(0.85f, 0.82f, 0.77f), new Color(0.79f, 0.41f, 0.43f));
        }

        public void SetDemoVisitorsFromJS(string enabledStr)
        {
            demoMode = enabledStr == "1" || enabledStr.ToLowerInvariant() == "true";
            foreach (var s in _demoStrollers)
            {
                if (s.root != null) s.root.gameObject.SetActive(demoMode);
            }
        }

        private void SpawnDemoStroller(string label, float x, float startZ, float targetZ, float speed, Color coat, Color scarf)
        {
            var root = new GameObject("Visitor_" + label).transform;
            float baseY = x > 4.2f ? 0.18f : 0f;
            root.position = new Vector3(x, baseY, startZ);

            var coatMat = new Material(Shader.Find("Standard")) { color = coat };
            coatMat.SetFloat("_Glossiness", 0.2f);
            var scarfMat = new Material(Shader.Find("Standard")) { color = scarf };
            var skinMat = new Material(Shader.Find("Standard")) { color = new Color(0.96f, 0.86f, 0.78f) };
            var hairMat = new Material(Shader.Find("Standard")) { color = new Color(0.16f, 0.17f, 0.22f) };

            var body = RiversideWorldGenerator.MakeMesh(PrimitiveType.Capsule, "Body", coatMat, root);
            body.transform.localPosition = new Vector3(0, 0.85f, 0);
            body.transform.localScale = new Vector3(0.44f, 0.58f, 0.44f);

            var neck = RiversideWorldGenerator.MakeMesh(PrimitiveType.Cylinder, "Scarf", scarfMat, root);
            neck.transform.localPosition = new Vector3(0, 1.38f, 0);
            neck.transform.localScale = new Vector3(0.32f, 0.08f, 0.32f);

            var head = RiversideWorldGenerator.MakeMesh(PrimitiveType.Sphere, "Head", skinMat, root);
            head.transform.localPosition = new Vector3(0, 1.60f, 0);
            head.transform.localScale = Vector3.one * 0.34f;

            var hair = RiversideWorldGenerator.MakeMesh(PrimitiveType.Sphere, "Hair", hairMat, root);
            hair.transform.localPosition = new Vector3(0, 1.64f, -0.02f);
            hair.transform.localScale = new Vector3(0.36f, 0.32f, 0.36f);

            _demoStrollers.Add(new Stroller
            {
                root = root,
                targetZ = targetZ,
                speed = speed,
                pauseTimer = Random.Range(0f, 3f),
                walkCycle = Random.Range(0f, 6f),
                baseY = baseY
            });
        }

        private void Update()
        {
            if (!demoMode) return;
            foreach (var s in _demoStrollers)
            {
                if (s.pauseTimer > 0f)
                {
                    s.pauseTimer -= Time.deltaTime;
                    continue;
                }
                float dz = s.targetZ - s.root.position.z;
                if (Mathf.Abs(dz) < 0.8f)
                {
                    s.pauseTimer = Random.Range(4f, 8f);
                    s.targetZ = Random.Range(6f, 88f);
                }
                else
                {
                    float dir = Mathf.Sign(dz);
                    s.walkCycle += Time.deltaTime * 5.2f;
                    var p = s.root.position;
                    p.z += dir * s.speed * Time.deltaTime;
                    p.y = s.baseY + Mathf.Abs(Mathf.Sin(s.walkCycle)) * 0.045f;
                    s.root.position = p;
                    s.root.rotation = Quaternion.Euler(0f, dir > 0f ? 0f : 180f, 0f);
                }
            }
        }
    }
}
