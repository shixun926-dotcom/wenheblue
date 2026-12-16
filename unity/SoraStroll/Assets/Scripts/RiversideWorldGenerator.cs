using System.Collections.Generic;
using UnityEngine;

namespace SoraStroll
{
    public class RiversideWorldGenerator : MonoBehaviour
    {
        public SkyCycleController skyController;
        public FirstPersonStrollController playerController;

        private Material _foliageMat;
        private Material _shrubMat;
        private Material _warmWinMat;
        private Material _coolWinMat;
        private Material _waterMat;

        private static readonly Dictionary<PrimitiveType, Mesh> MeshCache = new Dictionary<PrimitiveType, Mesh>();

        private static Mesh GetBuiltinMesh(PrimitiveType type)
        {
            if (MeshCache.TryGetValue(type, out var m) && m != null) return m;
            string res = type switch
            {
                PrimitiveType.Cube => "Cube.fbx",
                PrimitiveType.Cylinder => "Cylinder.fbx",
                PrimitiveType.Sphere => "Sphere.fbx",
                PrimitiveType.Quad => "Quad.fbx",
                PrimitiveType.Capsule => "Capsule.fbx",
                _ => "Cube.fbx"
            };
            m = Resources.GetBuiltinResource<Mesh>(res);
            MeshCache[type] = m;
            return m;
        }

        // Pure mesh helper — never touches stripped Physics colliders (ZERO console errors!)
        public static GameObject MakeMesh(PrimitiveType type, string name, Material mat, Transform parent = null)
        {
            var go = new GameObject(name);
            if (parent != null) go.transform.SetParent(parent, false);
            var mf = go.AddComponent<MeshFilter>();
            mf.sharedMesh = GetBuiltinMesh(type);
            var mr = go.AddComponent<MeshRenderer>();
            mr.sharedMaterial = mat;
            return go;
        }

        private void Awake()
        {
            BuildAll();
        }

        public void BuildAll()
        {
            var skyShader = Shader.Find("SoraStroll/AnimeSky");
            if (skyShader != null)
            {
                var skyMat = new Material(skyShader);
                RenderSettings.skybox = skyMat;
                if (skyController != null) skyController.skyboxMat = skyMat;
            }

            var leafTex = Resources.Load<Texture2D>("Textures/foliage_cluster");
            _foliageMat = new Material(Shader.Find("SoraStroll/StylizedFoliage"));
            if (leafTex != null) _foliageMat.mainTexture = leafTex;
            _foliageMat.SetColor("_Color", new Color(0.36f, 0.44f, 0.18f));
            _foliageMat.SetColor("_ShadowColor", new Color(0.05f, 0.09f, 0.04f));
            if (skyController != null) skyController.foliageMat = _foliageMat;

            _shrubMat = new Material(Shader.Find("SoraStroll/StylizedFoliage"));
            if (leafTex != null) _shrubMat.mainTexture = leafTex;
            _shrubMat.SetColor("_Color", new Color(0.24f, 0.34f, 0.14f));
            _shrubMat.SetColor("_ShadowColor", new Color(0.04f, 0.07f, 0.03f));
            _shrubMat.SetFloat("_WindAmp", 0.03f);

            _waterMat = new Material(Shader.Find("SoraStroll/RiverWater"));
            if (skyController != null) skyController.waterMat = _waterMat;

            _warmWinMat = MakeStandardMat(new Color(1.0f, 0.90f, 0.72f), 0.12f);
            _warmWinMat.EnableKeyword("_EMISSION");
            _warmWinMat.SetColor("_EmissionColor", new Color(1.0f, 0.78f, 0.44f));

            _coolWinMat = MakeStandardMat(new Color(0.80f, 0.92f, 1.0f), 0.12f);
            _coolWinMat.EnableKeyword("_EMISSION");
            _coolWinMat.SetColor("_EmissionColor", new Color(0.58f, 0.84f, 1.0f));

            if (skyController != null)
            {
                skyController.warmWindowMat = _warmWinMat;
                skyController.coolWindowMat = _coolWinMat;
            }

            BuildGroundAndRiver();
            BuildLeftNeighborhood();
            BuildRightPromenade();
            BuildUtilityPolesAndWires();
            BuildTransmissionTower();
            BuildFarBankApartments();
            BuildDistantMountains();
            BuildFallingLeavesParticles();

            if (skyController != null) skyController.ApplySky(skyController.currentHour);
        }

        private Material MakeStandardMat(Color col, float smoothness = 0.22f, Texture2D tex = null, Vector2? tiling = null)
        {
            var m = new Material(Shader.Find("Standard")) { color = col };
            m.SetFloat("_Glossiness", smoothness);
            if (tex != null)
            {
                m.mainTexture = tex;
                if (tiling.HasValue) m.mainTextureScale = tiling.Value;
            }
            return m;
        }

        private void BuildGroundAndRiver()
        {
            // Dark weathered charcoal asphalt with dappled pink sunset sky reflections (reference match!)
            var roadTex = GenerateAsphaltTexture(256);
            var roadMat = MakeStandardMat(Color.white, 0.35f, roadTex, new Vector2(1f, 22f));
            var road = MakeMesh(PrimitiveType.Cube, "AsphaltRoad", roadMat);
            road.transform.position = new Vector3(0f, -0.05f, 62f);
            road.transform.localScale = new Vector3(8.6f, 0.1f, 185f);

            // Manhole covers
            var ironMat = MakeStandardMat(new Color(0.12f, 0.12f, 0.15f), 0.42f);
            foreach (float mz in new[] { 7f, 29f, 54f, 82f, 108f })
            {
                var mh = MakeMesh(PrimitiveType.Cylinder, "Manhole", ironMat);
                mh.transform.position = new Vector3(-1.1f, 0.008f, mz);
                mh.transform.localScale = new Vector3(0.88f, 0.012f, 0.88f);
            }

            // Crisp light-grey curbstone along right promenade
            var curbMat = MakeStandardMat(new Color(0.58f, 0.57f, 0.61f), 0.18f);
            var curb = MakeMesh(PrimitiveType.Cube, "PromenadeCurb", curbMat);
            curb.transform.position = new Vector3(4.15f, 0.10f, 62f);
            curb.transform.localScale = new Vector3(0.24f, 0.20f, 185f);

            // Tiled promenade sidewalks
            var swTex = GenerateSidewalkTexture(256);
            var swMat = MakeStandardMat(Color.white, 0.20f, swTex, new Vector2(2.4f, 52f));

            var leftSw = MakeMesh(PrimitiveType.Cube, "LeftSidewalk", swMat);
            leftSw.transform.position = new Vector3(-5.3f, 0.06f, 62f);
            leftSw.transform.localScale = new Vector3(2.2f, 0.12f, 185f);

            var rightSw = MakeMesh(PrimitiveType.Cube, "RightPromenade", swMat);
            rightSw.transform.position = new Vector3(6.8f, 0.09f, 62f);
            rightSw.transform.localScale = new Vector3(5.1f, 0.18f, 185f);

            // Riverbank retaining wall
            var wallMat = MakeStandardMat(new Color(0.36f, 0.35f, 0.40f), 0.14f);
            var riverWall = MakeMesh(PrimitiveType.Cube, "RiverWall", wallMat);
            riverWall.transform.position = new Vector3(9.4f, -0.95f, 62f);
            riverWall.transform.localScale = new Vector3(0.5f, 2.2f, 185f);

            // Animated Reflective River
            var river = MakeMesh(PrimitiveType.Quad, "RiverWater", _waterMat);
            river.transform.position = new Vector3(26f, -1.25f, 70f);
            river.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            river.transform.localScale = new Vector3(36f, 240f, 1f);
        }

        private void BuildLeftNeighborhood()
        {
            var plasterTex = GeneratePlasterTexture(256);
            var wallMat = MakeStandardMat(Color.white, 0.10f, plasterTex, new Vector2(2f, 1f));
            var roofMat = MakeStandardMat(new Color(0.14f, 0.15f, 0.19f), 0.16f);
            var darkGlassMat = MakeStandardMat(new Color(0.10f, 0.11f, 0.15f), 0.55f);
            var barMat = MakeStandardMat(new Color(0.08f, 0.09f, 0.11f), 0.35f);

            float[] zs = { 3.5f, 18.5f, 34f, 49.5f, 65f, 82f, 98f, 114f };
            float[] lens = { 10.5f, 11.2f, 12.0f, 10.4f, 12.5f, 11.0f, 12.0f, 11.5f };
            float[] hs = { 3.3f, 3.1f, 3.6f, 3.2f, 3.7f, 3.4f, 3.5f, 3.4f };

            for (int i = 0; i < zs.Length; i++)
            {
                float z = zs[i], len = lens[i], h = hs[i], d = 6.2f;
                var house = new GameObject("House_" + i).transform;

                var body = MakeMesh(PrimitiveType.Cube, "Wall", wallMat, house);
                body.transform.position = new Vector3(-9.0f, h * 0.5f, z);
                body.transform.localScale = new Vector3(d, h, len);

                // Sloped pitched roof with crisp dark eave overhang
                var eave = MakeMesh(PrimitiveType.Cube, "RoofEave", roofMat, house);
                eave.transform.position = new Vector3(-8.85f, h + 0.16f, z);
                eave.transform.rotation = Quaternion.Euler(0f, 0f, -11f);
                eave.transform.localScale = new Vector3(d + 1.0f, 0.24f, len + 0.65f);

                var backSlope = MakeMesh(PrimitiveType.Cube, "RoofBack", roofMat, house);
                backSlope.transform.position = new Vector3(-10.2f, h + 0.55f, z);
                backSlope.transform.rotation = Quaternion.Euler(0f, 0f, 14f);
                backSlope.transform.localScale = new Vector3(d * 0.65f, 0.26f, len + 0.55f);

                // Two street-facing windows: unlit dark barred glass + bright glowing barred window (matches reference!)
                for (int w = 0; w < 2; w++)
                {
                    float wz = z - len * 0.23f + w * (len * 0.46f);
                    bool lit = w == 1;
                    Material wMat = !lit ? darkGlassMat : ((i == 1 || i == 4) ? _coolWinMat : _warmWinMat);

                    // Window frame border
                    var frame = MakeMesh(PrimitiveType.Cube, "WinFrame", barMat, house);
                    frame.transform.position = new Vector3(-9.0f + d * 0.5f + 0.01f, 1.72f, wz);
                    frame.transform.localScale = new Vector3(0.06f, 1.38f, 1.78f);

                    var win = MakeMesh(PrimitiveType.Quad, "WinGlass", wMat, house);
                    win.transform.position = new Vector3(-9.0f + d * 0.5f + 0.05f, 1.72f, wz);
                    win.transform.rotation = Quaternion.Euler(0f, -90f, 0f);
                    win.transform.localScale = new Vector3(1.62f, 1.22f, 1f);

                    // Black vertical iron security bars
                    for (int b = -4; b <= 4; b++)
                    {
                        var bar = MakeMesh(PrimitiveType.Cube, "Bar", barMat, house);
                        bar.transform.position = new Vector3(-9.0f + d * 0.5f + 0.08f, 1.72f, wz + b * 0.19f);
                        bar.transform.localScale = new Vector3(0.025f, 1.24f, 0.025f);
                    }
                }
            }

            // Crisp blue street sign "晚风路" (with real Chinese texture!)
            CreateTextStreetSign(-4.4f, 14.0f, "Textures/sign_wanfeng", 0f);

            // Stylized branching trees with white-painted lower trunks along left sidewalk
            foreach (float tz in new[] { 5.8f, 23f, 43f, 67f, 91f, 115f })
            {
                BuildStylizedTree(-4.5f, tz, 1.08f, false);
            }
        }

        private void BuildRightPromenade()
        {
            var railMat = MakeStandardMat(new Color(0.66f, 0.67f, 0.72f), 0.18f);
            var topRail = MakeMesh(PrimitiveType.Cube, "TopRail", railMat);
            topRail.transform.position = new Vector3(9.2f, 1.15f, 62f);
            topRail.transform.localScale = new Vector3(0.18f, 0.14f, 185f);

            var midRail = MakeMesh(PrimitiveType.Cube, "MidRail", railMat);
            midRail.transform.position = new Vector3(9.2f, 0.66f, 62f);
            midRail.transform.localScale = new Vector3(0.10f, 0.08f, 185f);

            for (float z = -12f; z <= 136f; z += 2.4f)
            {
                var post = MakeMesh(PrimitiveType.Cube, "RailPost", railMat);
                post.transform.position = new Vector3(9.2f, 0.60f, z);
                post.transform.localScale = new Vector3(0.16f, 1.02f, 0.16f);
            }

            // Crisp green street sign "沿江路" (with real Chinese texture!)
            CreateTextStreetSign(8.85f, 11.5f, "Textures/sign_yanjiang", -14f);

            // Concrete planters + lush dark shrubs + large branching riverside trees
            var concreteMat = MakeStandardMat(new Color(0.46f, 0.45f, 0.49f), 0.15f);
            foreach (float pz in new[] { 3.2f, 21f, 41f, 63f, 87f, 111f })
            {
                var planter = MakeMesh(PrimitiveType.Cube, "Planter", concreteMat);
                planter.transform.position = new Vector3(5.7f, 0.36f, pz);
                planter.transform.localScale = new Vector3(1.85f, 0.42f, 3.6f);

                // Lush dark leafy shrubs spilling over planter box!
                BuildPlanterShrubs(5.7f, pz);
                BuildStylizedTree(5.7f, pz, 1.24f, true);
            }

            // Detailed wooden riverside park benches (press E to sit!)
            var woodMat = MakeStandardMat(new Color(0.58f, 0.32f, 0.17f), 0.26f);
            var ironMat = MakeStandardMat(new Color(0.12f, 0.13f, 0.16f), 0.45f);
            foreach (float bz in new[] { 1.4f, 14.5f, 33f, 55f, 79f, 103f })
            {
                var bench = new GameObject("Bench_" + bz).transform;
                bench.position = new Vector3(7.9f, 0.18f, bz);

                var seat = MakeMesh(PrimitiveType.Cube, "Seat", woodMat, bench);
                seat.transform.localPosition = new Vector3(0f, 0.46f, 0f);
                seat.transform.localScale = new Vector3(0.60f, 0.08f, 1.90f);

                var back = MakeMesh(PrimitiveType.Cube, "Back", woodMat, bench);
                back.transform.localPosition = new Vector3(-0.26f, 0.78f, 0f);
                back.transform.localRotation = Quaternion.Euler(0f, 0f, -12f);
                back.transform.localScale = new Vector3(0.08f, 0.44f, 1.90f);

                foreach (float lz in new[] { -0.78f, 0.78f })
                {
                    var leg = MakeMesh(PrimitiveType.Cube, "Leg", ironMat, bench);
                    leg.transform.localPosition = new Vector3(0f, 0.24f, lz);
                    leg.transform.localScale = new Vector3(0.56f, 0.48f, 0.08f);
                }

                if (playerController != null)
                    playerController.benchPositions.Add(new Vector3(7.9f, 0.18f, bz));
            }

            // Warm Glowing Streetlamps
            var poleMat = MakeStandardMat(new Color(0.20f, 0.21f, 0.26f), 0.38f);
            var bulbMat = MakeStandardMat(new Color(1f, 0.94f, 0.80f), 0.1f);
            bulbMat.EnableKeyword("_EMISSION");
            bulbMat.SetColor("_EmissionColor", new Color(1f, 0.86f, 0.58f) * 2.2f);

            for (float z = -2f; z <= 124f; z += 16f)
            {
                var pole = MakeMesh(PrimitiveType.Cylinder, "LampPole", poleMat);
                pole.transform.position = new Vector3(4.55f, 2.65f, z);
                pole.transform.localScale = new Vector3(0.13f, 2.65f, 0.13f);

                var arm = MakeMesh(PrimitiveType.Cube, "LampArm", poleMat);
                arm.transform.position = new Vector3(4.05f, 5.15f, z);
                arm.transform.localScale = new Vector3(1.15f, 0.07f, 0.07f);

                var bulb = MakeMesh(PrimitiveType.Sphere, "LampBulb", bulbMat);
                bulb.transform.position = new Vector3(3.55f, 5.05f, z);
                bulb.transform.localScale = Vector3.one * 0.24f;
                if (skyController != null) skyController.lampGlowRenderers.Add(bulb.GetComponent<Renderer>());

                if (z >= -2f && z <= 70f && Mathf.Abs(z % 32f) < 6f)
                {
                    var lightGo = new GameObject("StreetLampLight");
                    lightGo.transform.position = new Vector3(3.5f, 4.7f, z);
                    var pl = lightGo.AddComponent<Light>();
                    pl.type = LightType.Point;
                    pl.color = new Color(1.0f, 0.78f, 0.48f);
                    pl.range = 18f;
                    pl.intensity = 3.2f;
                    if (skyController != null) skyController.lampLights.Add(pl);
                }
            }
        }

        private void BuildPlanterShrubs(float x, float z)
        {
            var go = new GameObject("PlanterShrubs");
            go.transform.position = new Vector3(x, 0.78f, z);
            var mf = go.AddComponent<MeshFilter>();
            var mr = go.AddComponent<MeshRenderer>();
            mf.sharedMesh = BuildFoliageCardClusterMesh(0.68f, (int)(z * 31) + 9, 26, new Vector3(1.4f, 0.55f, 2.2f));
            mr.sharedMaterial = _shrubMat;
        }

        private void BuildStylizedTree(float x, float z, float scale, bool inPlanter)
        {
            var tree = new GameObject("StylizedTree").transform;
            tree.position = new Vector3(x, inPlanter ? 0.52f : 0.08f, z);

            var whiteMat = MakeStandardMat(new Color(0.84f, 0.85f, 0.88f), 0.12f);
            var barkMat = MakeStandardMat(new Color(0.20f, 0.15f, 0.12f), 0.12f);

            // White-painted lower trunk (经典刷白树干)
            var lower = MakeMesh(PrimitiveType.Cylinder, "LowerTrunk", whiteMat, tree);
            lower.transform.localPosition = new Vector3(0f, 0.72f * scale, 0f);
            lower.transform.localScale = new Vector3(0.40f * scale, 0.72f * scale, 0.40f * scale);

            // Dark brown upper trunk
            var upper = MakeMesh(PrimitiveType.Cylinder, "UpperTrunk", barkMat, tree);
            upper.transform.localPosition = new Vector3(0f, 2.05f * scale, 0f);
            upper.transform.localScale = new Vector3(0.30f * scale, 0.78f * scale, 0.30f * scale);

            // Visible spreading dark brown branches reaching into the canopy (matches reference!)
            Vector3[] branchRots = {
                new Vector3(26f, 20f, 30f),
                new Vector3(-24f, 110f, -28f),
                new Vector3(22f, 230f, 26f)
            };
            for (int b = 0; b < branchRots.Length; b++)
            {
                var br = MakeMesh(PrimitiveType.Cylinder, "Branch_" + b, barkMat, tree);
                br.transform.localPosition = new Vector3(0f, 2.75f * scale, 0f);
                br.transform.localRotation = Quaternion.Euler(branchRots[b]);
                br.transform.localScale = new Vector3(0.15f * scale, 0.95f * scale, 0.15f * scale);
            }

            // Rich, deep dark-olive layered foliage-card canopy
            var canopyGo = new GameObject("FoliageCanopy");
            canopyGo.transform.SetParent(tree, false);
            canopyGo.transform.localPosition = new Vector3(0f, 3.85f * scale, 0f);
            var mf = canopyGo.AddComponent<MeshFilter>();
            var mr = canopyGo.AddComponent<MeshRenderer>();
            mf.sharedMesh = BuildFoliageCardClusterMesh(scale, (int)(Mathf.Abs(x * 13 + z * 29)), 56, new Vector3(1.38f, 0.96f, 1.38f));
            mr.sharedMaterial = _foliageMat;
        }

        private Mesh BuildFoliageCardClusterMesh(float scale, int seed, int cardCount, Vector3 radiiScale)
        {
            var rng = new System.Random(seed);
            var verts = new List<Vector3>(cardCount * 4);
            var norms = new List<Vector3>(cardCount * 4);
            var uvs = new List<Vector2>(cardCount * 4);
            var cols = new List<Color>(cardCount * 4);
            var tris = new List<int>(cardCount * 6);

            for (int i = 0; i < cardCount; i++)
            {
                float u = (float)rng.NextDouble();
                float v = (float)rng.NextDouble();
                float theta = u * Mathf.PI * 2f;
                float phi = Mathf.Acos(2f * v - 1f);
                float rad = (0.45f + (float)rng.NextDouble() * 1.15f) * scale;

                Vector3 center = new Vector3(
                    Mathf.Sin(phi) * Mathf.Cos(theta) * rad * radiiScale.x,
                    Mathf.Cos(phi) * rad * radiiScale.y,
                    Mathf.Sin(phi) * Mathf.Sin(theta) * rad * radiiScale.z
                );

                Vector3 outwardNormal = (center + Vector3.up * 0.65f).normalized;
                float cardSize = (1.10f + (float)rng.NextDouble() * 0.72f) * scale;
                Quaternion rot = Quaternion.Euler(
                    (float)(rng.NextDouble() * 80.0 - 40.0),
                    (float)(rng.NextDouble() * 360.0),
                    (float)(rng.NextDouble() * 60.0 - 30.0)
                );

                // Deep dark undersides, olive sunlit tops (high-contrast anime foliage!)
                float ao = Mathf.Clamp01(0.18f + (center.y / (1.85f * scale)) * 0.58f + (rad / (1.8f * scale)) * 0.24f);
                Color vc = new Color(ao, ao, ao, 1f);

                int baseIdx = verts.Count;
                Vector3[] corners = {
                    new Vector3(-0.5f, -0.5f, 0f) * cardSize,
                    new Vector3( 0.5f, -0.5f, 0f) * cardSize,
                    new Vector3( 0.5f,  0.5f, 0f) * cardSize,
                    new Vector3(-0.5f,  0.5f, 0f) * cardSize
                };
                Vector2[] cuv = {
                    new Vector2(0f, 0f), new Vector2(1f, 0f),
                    new Vector2(1f, 1f), new Vector2(0f, 1f)
                };

                for (int c = 0; c < 4; c++)
                {
                    verts.Add(center + rot * corners[c]);
                    norms.Add(outwardNormal);
                    uvs.Add(cuv[c]);
                    cols.Add(vc);
                }

                tris.Add(baseIdx + 0); tris.Add(baseIdx + 2); tris.Add(baseIdx + 1);
                tris.Add(baseIdx + 0); tris.Add(baseIdx + 3); tris.Add(baseIdx + 2);
            }

            var mesh = new Mesh();
            mesh.SetVertices(verts);
            mesh.SetNormals(norms);
            mesh.SetUVs(0, uvs);
            mesh.SetColors(cols);
            mesh.SetTriangles(tris, 0);
            mesh.RecalculateBounds();
            return mesh;
        }

        private void CreateTextStreetSign(float x, float z, string resPath, float rotY)
        {
            var poleMat = MakeStandardMat(new Color(0.58f, 0.60f, 0.65f), 0.38f);
            // Pole stops cleanly underneath the sign board so it never cuts across the text!
            var pole = MakeMesh(PrimitiveType.Cylinder, "SignPole", poleMat);
            pole.transform.position = new Vector3(x, 1.12f, z);
            pole.transform.localScale = new Vector3(0.08f, 1.12f, 0.08f);

            var signTex = Resources.Load<Texture2D>(resPath);
            var signMat = new Material(Shader.Find("Unlit/Texture"));
            if (signTex != null) signMat.mainTexture = signTex;

            var board = MakeMesh(PrimitiveType.Cube, "SignBoard", poleMat);
            board.transform.position = new Vector3(x, 2.45f, z);
            board.transform.rotation = Quaternion.Euler(0f, rotY, 0f);
            board.transform.localScale = new Vector3(1.26f, 0.40f, 0.04f);

            // Crisp readable sign face facing the player (-Z)
            var face = MakeMesh(PrimitiveType.Quad, "SignFace", signMat, board.transform);
            face.transform.localPosition = new Vector3(0f, 0f, -0.62f);
            face.transform.localScale = Vector3.one;
        }

        private void BuildUtilityPolesAndWires()
        {
            var poleMat = MakeStandardMat(new Color(0.50f, 0.51f, 0.56f), 0.16f);
            var hazardTex = GenerateHazardTexture(64);
            var hazardMat = MakeStandardMat(Color.white, 0.25f, hazardTex);
            var wireMat = new Material(Shader.Find("Unlit/Color")) { color = new Color(0.11f, 0.10f, 0.15f) };

            float[] poleZs = { -10f, 10f, 32f, 54f, 76f, 98f, 120f };
            float poleX = -4.25f;

            foreach (float pz in poleZs)
            {
                var pole = MakeMesh(PrimitiveType.Cylinder, "UtilityPole", poleMat);
                pole.transform.position = new Vector3(poleX, 4.3f, pz);
                pole.transform.localScale = new Vector3(0.24f, 4.3f, 0.24f);

                var wrap = MakeMesh(PrimitiveType.Cylinder, "HazardWrap", hazardMat);
                wrap.transform.position = new Vector3(poleX, 0.72f, pz);
                wrap.transform.localScale = new Vector3(0.28f, 0.62f, 0.28f);

                foreach (float cy in new[] { 7.9f, 7.25f })
                {
                    var arm = MakeMesh(PrimitiveType.Cube, "CrossArm", poleMat);
                    arm.transform.position = new Vector3(poleX, cy, pz);
                    arm.transform.localScale = new Vector3(1.9f, 0.1f, 0.1f);
                }
            }

            Vector2[] offsets = {
                new Vector2(-0.82f, 7.95f), new Vector2(-0.35f, 7.95f),
                new Vector2( 0.35f, 7.95f), new Vector2( 0.82f, 7.95f),
                new Vector2(-0.65f, 7.30f), new Vector2( 0.65f, 7.30f)
            };

            for (int i = 0; i < poleZs.Length - 1; i++)
            {
                float z0 = poleZs[i], z1 = poleZs[i + 1];
                foreach (var o in offsets)
                {
                    var wireGo = new GameObject("PowerWire");
                    var lr = wireGo.AddComponent<LineRenderer>();
                    lr.sharedMaterial = wireMat;
                    lr.startWidth = 0.024f;
                    lr.endWidth = 0.024f;
                    int steps = 12;
                    lr.positionCount = steps + 1;
                    for (int s = 0; s <= steps; s++)
                    {
                        float t = (float)s / steps;
                        float sag = Mathf.Sin(t * Mathf.PI) * 0.56f;
                        lr.SetPosition(s, new Vector3(poleX + o.x, o.y - sag, Mathf.Lerp(z0, z1, t)));
                    }
                }
            }
        }

        private void BuildTransmissionTower()
        {
            // Closer & grander steel lattice pylon framed dramatically against the pink clouds!
            var towerGo = new GameObject("HighVoltagePylon");
            towerGo.transform.position = new Vector3(-2.0f, 0f, 96f);
            var steelMat = new Material(Shader.Find("Unlit/Color")) { color = new Color(0.22f, 0.19f, 0.26f) };

            Vector2[] levels = {
                new Vector2(0f, 6.2f), new Vector2(11f, 4.4f), new Vector2(22f, 2.9f),
                new Vector2(33f, 1.8f), new Vector2(43f, 1.1f), new Vector2(51f, 0.25f)
            };

            void AddStrut(Vector3 a, Vector3 b, float w = 0.14f)
            {
                var go = new GameObject("Strut");
                go.transform.SetParent(towerGo.transform, false);
                var lr = go.AddComponent<LineRenderer>();
                lr.useWorldSpace = false;
                lr.sharedMaterial = steelMat;
                lr.startWidth = w;
                lr.endWidth = w;
                lr.positionCount = 2;
                lr.SetPosition(0, a);
                lr.SetPosition(1, b);
            }

            for (int i = 0; i < levels.Length - 1; i++)
            {
                float yA = levels[i].x, wA = levels[i].y;
                float yB = levels[i + 1].x, wB = levels[i + 1].y;
                Vector3[] cA = { new Vector3(-wA, yA, -wA), new Vector3(wA, yA, -wA), new Vector3(wA, yA, wA), new Vector3(-wA, yA, wA) };
                Vector3[] cB = { new Vector3(-wB, yB, -wB), new Vector3(wB, yB, -wB), new Vector3(wB, yB, wB), new Vector3(-wB, yB, wB) };

                for (int c = 0; c < 4; c++)
                {
                    int n = (c + 1) % 4;
                    AddStrut(cA[c], cB[c], 0.17f);
                    AddStrut(cB[c], cB[n], 0.11f);
                    AddStrut(cA[c], cB[n], 0.09f);
                    AddStrut(cA[n], cB[c], 0.09f);
                }
            }

            Vector3[] arms = { new Vector3(29f, 8.8f, 2.1f), new Vector3(37.5f, 10.6f, 1.5f), new Vector3(45f, 6.8f, 0.9f) };
            foreach (var a in arms)
            {
                for (int side = -1; side <= 1; side += 2)
                {
                    Vector3 tip = new Vector3(side * a.y, a.x, 0f);
                    AddStrut(new Vector3(side * a.z, a.x + 1.6f, -a.z), tip, 0.13f);
                    AddStrut(new Vector3(side * a.z, a.x + 1.6f,  a.z), tip, 0.13f);
                    AddStrut(new Vector3(side * a.z, a.x - 1.3f, -a.z), tip, 0.11f);
                    AddStrut(new Vector3(side * a.z, a.x - 1.3f,  a.z), tip, 0.11f);
                }
            }
        }

        private void BuildFarBankApartments()
        {
            var facadeMat = MakeStandardMat(new Color(0.32f, 0.30f, 0.36f), 0.10f);
            var ledgeMat = MakeStandardMat(new Color(0.24f, 0.22f, 0.28f), 0.12f);
            float[] zs = { 4f, 26f, 50f, 72f, 98f, 122f };
            float[] ws = { 18f, 20f, 17f, 22f, 19f, 21f };
            float[] hs = { 17f, 21f, 16f, 20f, 18f, 15f };

            for (int i = 0; i < zs.Length; i++)
            {
                var b = MakeMesh(PrimitiveType.Cube, "Apartment_" + i, facadeMat);
                b.transform.position = new Vector3(44f, hs[i] * 0.5f - 1f, zs[i]);
                b.transform.localScale = new Vector3(10f, hs[i], ws[i]);

                int floors = Mathf.FloorToInt(hs[i] / 2.8f);
                int cols = Mathf.FloorToInt(ws[i] / 3.0f);
                for (int f = 0; f < floors; f++)
                {
                    // Horizontal balcony/floor ledge for crisp architectural detail!
                    var ledge = MakeMesh(PrimitiveType.Cube, "Ledge", ledgeMat);
                    ledge.transform.position = new Vector3(38.85f, 0.9f + f * 2.75f, zs[i]);
                    ledge.transform.localScale = new Vector3(0.45f, 0.16f, ws[i] + 0.1f);

                    for (int c = 0; c < cols; c++)
                    {
                        float hash = Mathf.Sin((zs[i] + f * 17f + c * 31f) * 12.9898f) * 43758.5453f;
                        float frac = hash - Mathf.Floor(hash);
                        if (frac < 0.44f) continue;

                        var win = MakeMesh(PrimitiveType.Quad, "AptWin", frac > 0.86f ? _coolWinMat : _warmWinMat);
                        win.transform.position = new Vector3(38.94f, 1.8f + f * 2.75f, zs[i] - ws[i] * 0.5f + 1.8f + c * 2.95f);
                        win.transform.rotation = Quaternion.Euler(0f, 90f, 0f);
                        win.transform.localScale = new Vector3(1.55f, 1.05f, 1f);
                    }
                }
            }
        }

        private void BuildDistantMountains()
        {
            // Keep mountains far behind the pylon & far-bank apartments so they frame the horizon cleanly!
            var mMat = MakeStandardMat(new Color(0.28f, 0.24f, 0.36f), 0.05f);
            Vector4[] peaks = {
                new Vector4(-55f, 235f, 75f, 26f),
                new Vector4(  8f, 250f, 82f, 28f),
                new Vector4( 78f, 225f, 72f, 24f),
                new Vector4(125f, 145f, 68f, 22f),
                new Vector4(128f,  60f, 70f, 22f),
                new Vector4(-95f, 185f, 70f, 24f)
            };
            foreach (var p in peaks)
            {
                var m = MakeMesh(PrimitiveType.Sphere, "Mountain", mMat);
                m.transform.position = new Vector3(p.x, -4f, p.y);
                m.transform.localScale = new Vector3(p.z, p.w * 1.8f, p.z);
            }
        }

        private void BuildFallingLeavesParticles()
        {
            var go = new GameObject("FallingLeaves");
            go.transform.position = new Vector3(1f, 6.5f, 40f);
            var ps = go.AddComponent<ParticleSystem>();
            var main = ps.main;
            main.startLifetime = 9f;
            main.startSpeed = 0.35f;
            main.startSize = 0.22f;
            main.startRotation3D = false;
            main.startRotation = new ParticleSystem.MinMaxCurve(0f, 6.28f);
            main.startColor = Color.white;
            main.gravityModifier = 0.04f;
            main.maxParticles = 65;

            var shape = ps.shape;
            shape.shapeType = ParticleSystemShapeType.Box;
            shape.scale = new Vector3(16f, 2f, 95f);

            var vel = ps.velocityOverLifetime;
            vel.enabled = true;
            vel.x = 0.32f;
            vel.y = -0.30f;

            // Use graceful leaf-shaped alpha-cutout texture (eliminates square particle blocks!)
            var leafSprite = Resources.Load<Texture2D>("Textures/falling_leaf");
            var leafMat = new Material(Shader.Find("Unlit/Transparent"));
            if (leafSprite != null) leafMat.mainTexture = leafSprite;
            var rend = go.GetComponent<ParticleSystemRenderer>();
            rend.sharedMaterial = leafMat;
        }

        // ---- Procedural Textures ----
        private Texture2D GenerateAsphaltTexture(int size)
        {
            var tex = new Texture2D(size, size, TextureFormat.RGB24, true);
            var rng = new System.Random(77);
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float n = (float)rng.NextDouble() * 0.05f;
                    // Cool dark charcoal asphalt with crisp dappled pink sunset sky reflection patches!
                    float p1 = Mathf.PerlinNoise(x * 0.045f, y * 0.045f);
                    float p2 = Mathf.PerlinNoise(x * 0.11f + 19f, y * 0.11f + 7f);
                    float patch = Mathf.SmoothStep(0.58f, 0.78f, p1 * 0.7f + p2 * 0.3f);
                    float r = 0.17f + n + patch * 0.38f;
                    float g = 0.16f + n + patch * 0.20f;
                    float b = 0.20f + n + patch * 0.25f;
                    pixels[y * size + x] = new Color(r, g, b);
                }
            }
            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }

        private Texture2D GenerateSidewalkTexture(int size)
        {
            var tex = new Texture2D(size, size, TextureFormat.RGB24, true);
            var pixels = new Color[size * size];
            int step = size / 8;
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool grout = (x % step == 0) || (y % step == 0);
                    float v = grout ? 0.26f : 0.44f + ((x / step + y / step) % 3) * 0.025f;
                    pixels[y * size + x] = new Color(v, v * 0.98f, v * 1.02f);
                }
            }
            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }

        private Texture2D GeneratePlasterTexture(int size)
        {
            var tex = new Texture2D(size, size, TextureFormat.RGB24, true);
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                float grad = Mathf.Lerp(0.32f, 0.50f, y / (float)size);
                for (int x = 0; x < size; x++)
                {
                    float streak = Mathf.PerlinNoise(x * 0.14f, y * 0.025f) * 0.10f;
                    float v = grad + streak - 0.04f;
                    pixels[y * size + x] = new Color(v * 0.96f, v * 0.98f, v * 1.06f);
                }
            }
            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }

        private Texture2D GenerateHazardTexture(int size)
        {
            var tex = new Texture2D(size, size, TextureFormat.RGB24, true);
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool stripe = ((x + y) / 10) % 2 == 0;
                    pixels[y * size + x] = stripe ? new Color(0.88f, 0.72f, 0.18f) : new Color(0.10f, 0.11f, 0.14f);
                }
            }
            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }
    }
}
