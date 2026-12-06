using System;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using YardDuel;

/// <summary>
/// 一键构建入口：自动生成战斗场景（无需在编辑器里手动绑定），并导出 WebGL。
/// 用法：Unity 打开工程后，菜单 YardDuel > Build WebGL，或命令行：
/// Unity.exe -batchmode -quit -projectPath &lt;工程&gt; -executeMethod YardDuelBuild.BuildWebGL
/// </summary>
public static class YardDuelBuild
{
    private const string ScenePath = "Assets/Scenes/Main.unity";
    private const string OutputDir = "../../frontend/public/games/yard-duel-webgl";

    [MenuItem("YardDuel/Build WebGL")]
    public static void BuildWebGL()
    {
        EnsureFolder("Assets/Scenes");
        ConfigureSpriteImports();
        BuildScene();

        var options = new BuildPlayerOptions
        {
            scenes = new[] { ScenePath },
            locationPathName = OutputDir,
            target = BuildTarget.WebGL,
            options = BuildOptions.None
        };
        BuildReport report = BuildPipeline.BuildPlayer(options);
        var summary = report.summary;
        Debug.Log($"[YardDuel] WebGL build: {summary.result}, size={summary.totalSize}, errors={summary.totalErrors}");
        if (summary.result != BuildResult.Succeeded)
            throw new Exception("WebGL build failed: " + summary.result);
    }

    /// <summary>把 Resources/Sprites 下的 PNG 强制设为 Sprite 类型，否则 Resources.Load&lt;Sprite&gt; 返回 null。</summary>
    private static void ConfigureSpriteImports()
    {
        string[] guids = AssetDatabase.FindAssets("t:Texture2D", new[] { "Assets/Resources/Sprites" });
        foreach (var guid in guids)
        {
            string path = AssetDatabase.GUIDToAssetPath(guid);
            var importer = AssetImporter.GetAtPath(path) as TextureImporter;
            if (importer == null) continue;
            if (importer.textureType == TextureImporterType.Sprite && importer.spriteImportMode == SpriteImportMode.Single) continue;
            importer.textureType = TextureImporterType.Sprite;
            importer.spriteImportMode = SpriteImportMode.Single;
            importer.alphaIsTransparency = true;
            importer.mipmapEnabled = false;
            importer.filterMode = FilterMode.Point;
            importer.textureCompression = TextureImporterCompression.Uncompressed;
            importer.SaveAndReimport();
        }
        Debug.Log($"[YardDuel] sprites configured: {guids.Length}");
    }

    private static void EnsureFolder(string path)
    {
        if (AssetDatabase.IsValidFolder(path)) return;
        var parts = path.Split('/');
        var cur = parts[0];
        for (int i = 1; i < parts.Length; i++)
        {
            var next = cur + "/" + parts[i];
            if (!AssetDatabase.IsValidFolder(next)) AssetDatabase.CreateFolder(cur, parts[i]);
            cur = next;
        }
    }

    private static void BuildScene()
    {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

        // 相机：正交，正对 2D 战场
        var camGo = new GameObject("Main Camera");
        camGo.tag = "MainCamera";
        var cam = camGo.AddComponent<Camera>();
        cam.orthographic = true;
        cam.orthographicSize = 5f;
        cam.backgroundColor = new Color(0.13f, 0.11f, 0.10f);
        cam.clearFlags = CameraClearFlags.SolidColor;
        camGo.transform.position = new Vector3(0, 0, -10);
        camGo.AddComponent<AudioListener>();

        // 背景：纯色地面带，营造庭院沙地
        var ground = GameObject.CreatePrimitive(PrimitiveType.Quad);
        ground.name = "Ground";
        UnityEngine.Object.DestroyImmediate(ground.GetComponent<Collider>());
        ground.transform.position = new Vector3(0, -3.1f, 1);
        ground.transform.localScale = new Vector3(20, 1.6f, 1);
        var groundMat = new Material(Shader.Find("Sprites/Default"));
        groundMat.color = new Color(0.55f, 0.44f, 0.30f);
        ground.GetComponent<Renderer>().sharedMaterial = groundMat;

        // 网络客户端（跨场景常驻）
        var netGo = new GameObject("NetClient");
        netGo.AddComponent<NetClient>();

        // 主线程分发器
        var dispatchGo = new GameObject("MainThreadDispatcher");
        dispatchGo.AddComponent<UnityMainThreadDispatcher>();

        // 两名角色
        var p1 = CreateFighter("P1_Iron", 0, "iron", -4.5f, new Color(0.42f, 0.52f, 0.40f));
        var p2 = CreateFighter("P2_Bronze", 1, "bronze", 4.5f, new Color(0.72f, 0.48f, 0.26f));
        p1.opponent = p2;
        p2.opponent = p1;

        // UI：血条 / 气槽 / 计时 / 回合 / 状态
        var ui = CreateHud();

        // 总控
        var gmGo = new GameObject("GameManager");
        var gm = gmGo.AddComponent<GameManager>();
        gm.p1 = p1;
        gm.p2 = p2;
        gm.hpText1 = ui.hp1; gm.hpText2 = ui.hp2;
        gm.meterText1 = ui.meter1; gm.meterText2 = ui.meter2;
        gm.timerText = ui.timer; gm.roundText = ui.round; gm.statusText = ui.status;

        // 大厅控制器
        var lobbyGo = new GameObject("LobbyUI");
        var lobby = lobbyGo.AddComponent<LobbyUI>();
        lobby.nameInput = ui.nameInput; lobby.codeInput = ui.codeInput; lobby.statusText = ui.status;

        EditorSceneManager.SaveScene(scene, ScenePath);
        AssetDatabase.SaveAssets();
        Debug.Log("[YardDuel] scene generated: " + ScenePath);
    }

    private static FighterController CreateFighter(string name, int slot, string tag, float x, Color tint)
    {
        var go = new GameObject(name);
        go.transform.position = new Vector3(x, -2.3f, 0);
        var sr = go.AddComponent<SpriteRenderer>();
        sr.color = tint;
        sr.sortingOrder = 10;
        var anim = go.AddComponent<SpriteAnimator>();
        anim.target = sr;
        anim.AutoLoad(tag);
        var f = go.AddComponent<FighterController>();
        f.slot = slot;
        f.body = sr;
        f.animator = anim;
        return f;
    }

    private sealed class HudRefs
    {
        public Text hp1, hp2, meter1, meter2, timer, round, status;
        public InputField nameInput, codeInput;
    }

    private static HudRefs CreateHud()
    {
        var canvasGo = new GameObject("HUD", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
        var canvas = canvasGo.GetComponent<Canvas>();
        canvas.renderMode = RenderMode.ScreenSpaceOverlay;
        var scaler = canvasGo.GetComponent<CanvasScaler>();
        scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
        scaler.referenceResolution = new Vector2(1280, 720);

        var h = new HudRefs();
        // 左上：P1 铁甲；右上：P2 铜盾；顶部中央：计时与回合；底部：状态
        h.hp1 = MakeText(canvasGo.transform, "HP1", new Vector2(0.0f, 1f), new Vector2(24, -24), new Vector2(320, 40), 28, TextAnchor.MiddleLeft, new Color(0.62f, 0.78f, 0.55f), "铁甲 100%");
        h.meter1 = MakeText(canvasGo.transform, "M1", new Vector2(0.0f, 1f), new Vector2(24, -64), new Vector2(320, 32), 22, TextAnchor.MiddleLeft, new Color(1f, 0.78f, 0.35f), "气 0%");
        h.hp2 = MakeText(canvasGo.transform, "HP2", new Vector2(1.0f, 1f), new Vector2(-24, -24), new Vector2(320, 40), 28, TextAnchor.MiddleRight, new Color(0.92f, 0.66f, 0.36f), "铜盾 100%");
        h.meter2 = MakeText(canvasGo.transform, "M2", new Vector2(1.0f, 1f), new Vector2(-24, -64), new Vector2(320, 32), 22, TextAnchor.MiddleRight, new Color(1f, 0.78f, 0.35f), "气 0%");
        h.timer = MakeText(canvasGo.transform, "Timer", new Vector2(0.5f, 1f), new Vector2(0, -20), new Vector2(120, 60), 44, TextAnchor.MiddleCenter, Color.white, "60");
        h.round = MakeText(canvasGo.transform, "Round", new Vector2(0.5f, 1f), new Vector2(0, -84), new Vector2(320, 40), 24, TextAnchor.MiddleCenter, Color.white, "ROUND 1  0:0");
        h.status = MakeText(canvasGo.transform, "Status", new Vector2(0.5f, 0f), new Vector2(0, 70), new Vector2(760, 40), 22, TextAnchor.MiddleCenter, new Color(0.95f, 0.85f, 0.6f), "本地双人对战 · P1: A/D/W/S+F/G/H  P2: 方向键+J/K/L");

        h.nameInput = MakeInput(canvasGo.transform, "Name", new Vector2(-210, 18), "你的名字");
        h.codeInput = MakeInput(canvasGo.transform, "Code", new Vector2(10, 18), "4位房间码");

        // EventSystem（UI 输入必需）
        if (UnityEngine.Object.FindObjectOfType<UnityEngine.EventSystems.EventSystem>() == null)
        {
            var es = new GameObject("EventSystem", typeof(UnityEngine.EventSystems.EventSystem),
                typeof(UnityEngine.EventSystems.StandaloneInputModule));
        }
        return h;
    }

    private static Text MakeText(Transform parent, string name, Vector2 anchor, Vector2 anchored, Vector2 size,
        int fontSize, TextAnchor align, Color color, string value)
    {
        var go = new GameObject(name, typeof(RectTransform), typeof(Text));
        go.transform.SetParent(parent, false);
        var rt = go.GetComponent<RectTransform>();
        rt.anchorMin = rt.anchorMax = anchor;
        rt.pivot = new Vector2(anchor.x == 0 ? 0 : (anchor.x == 1 ? 1 : 0.5f), anchor.y == 0 ? 0 : 1);
        rt.anchoredPosition = anchored;
        rt.sizeDelta = size;
        var t = go.GetComponent<Text>();
        t.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        t.fontSize = fontSize;
        t.alignment = align;
        t.color = color;
        t.text = value;
        t.raycastTarget = false;
        return t;
    }

    private static InputField MakeInput(Transform parent, string name, Vector2 anchored, string placeholder)
    {
        var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(InputField));
        go.transform.SetParent(parent, false);
        var rt = go.GetComponent<RectTransform>();
        rt.anchorMin = rt.anchorMax = new Vector2(0.5f, 0.5f);
        rt.anchoredPosition = anchored;
        rt.sizeDelta = new Vector2(180, 40);
        go.GetComponent<Image>().color = new Color(0.1f, 0.1f, 0.1f, 0.8f);
        var ph = new GameObject("Placeholder", typeof(RectTransform), typeof(Text));
        ph.transform.SetParent(go.transform, false);
        var prt = ph.GetComponent<RectTransform>();
        prt.anchorMin = Vector2.zero; prt.anchorMax = Vector2.one; prt.offsetMin = Vector2.zero; prt.offsetMax = Vector2.zero;
        var pt = ph.GetComponent<Text>();
        pt.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        pt.fontSize = 16; pt.color = new Color(1, 1, 1, 0.5f); pt.text = placeholder;
        var input = go.GetComponent<InputField>();
        input.placeholder = pt;
        return input;
    }
}
