using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using SoraStroll;

/// <summary>
/// One-click Unity WebGL Builder for SoraStroll 3D.
/// CLI: Unity.exe -batchmode -quit -projectPath <proj> -executeMethod SoraStrollBuild.BuildWebGL
/// </summary>
public static class SoraStrollBuild
{
    private const string ScenePath = "Assets/Scenes/Main.unity";
    private const string OutputDir = "../../sora-stroll-webgl";

    [MenuItem("SoraStroll/Build WebGL")]
    public static void BuildWebGL()
    {
        EnsureFolder("Assets/Scenes");
        EnsureAlwaysIncludedShaders();
        ConfigureWebGLSettings();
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
        Debug.Log($"[SoraStroll] WebGL build: {summary.result}, size={summary.totalSize}, errors={summary.totalErrors}");
        if (summary.result != BuildResult.Succeeded)
            throw new Exception("SoraStroll WebGL build failed: " + summary.result);
    }

    private static void ConfigureWebGLSettings()
    {
        PlayerSettings.productName = "Sora Stroll 3D";
        PlayerSettings.companyName = "MyWeb";
        PlayerSettings.colorSpace = ColorSpace.Gamma; // Consistent vibrant anime colors on WebGL2
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.decompressionFallback = true;
        PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;
        PlayerSettings.runInBackground = true;
    }

    private static void EnsureAlwaysIncludedShaders()
    {
        string[] shaderNames = {
            "SoraStroll/AnimeSky",
            "SoraStroll/StylizedFoliage",
            "SoraStroll/RiverWater",
            "SoraStroll/CinematicPostFX",
            "Unlit/Color",
            "Unlit/Texture",
            "Unlit/Transparent"
        };

        var graphicsSettings = AssetDatabase.LoadAssetAtPath<GraphicsSettings>("ProjectSettings/GraphicsSettings.asset");
        var so = new SerializedObject(graphicsSettings);
        var arr = so.FindProperty("m_AlwaysIncludedShaders");
        arr.ClearArray();

        foreach (var name in shaderNames)
        {
            var sh = Shader.Find(name);
            if (sh != null)
            {
                int idx = arr.arraySize;
                arr.InsertArrayElementAtIndex(idx);
                arr.GetArrayElementAtIndex(idx).objectReferenceValue = sh;
            }
        }
        so.ApplyModifiedProperties();
        AssetDatabase.SaveAssets();
    }

    private static void BuildScene()
    {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

        // Main First-Person Camera + Stroll Controller + Cinematic Bloom/ACES PostFX
        var camGo = new GameObject("Main Camera");
        camGo.tag = "MainCamera";
        var cam = camGo.AddComponent<Camera>();
        cam.fieldOfView = 62f;
        cam.nearClipPlane = 0.1f;
        cam.farClipPlane = 450f;
        cam.clearFlags = CameraClearFlags.Skybox;
        cam.allowHDR = true;
        camGo.AddComponent<AudioListener>();

        var postFx = camGo.AddComponent<CinematicPostFX>();
        postFx.postShader = Shader.Find("SoraStroll/CinematicPostFX");

        var playerCtrl = camGo.AddComponent<FirstPersonStrollController>();

        // Directional Sun/Moon Light
        var sunGo = new GameObject("SunLight");
        var sun = sunGo.AddComponent<Light>();
        sun.type = LightType.Directional;
        sun.shadows = LightShadows.Soft;
        sun.shadowStrength = 0.55f;

        // GameController (receives JS SendMessage commands for time, presets & 10-visitor sync)
        var ctrlGo = new GameObject("GameController");
        var skyCtrl = ctrlGo.AddComponent<SkyCycleController>();
        skyCtrl.sunLight = sun;
        skyCtrl.currentHour = 18.25f;

        var visitorMgr = ctrlGo.AddComponent<VisitorManager>();
        var worldGen = ctrlGo.AddComponent<RiversideWorldGenerator>();
        worldGen.skyController = skyCtrl;
        worldGen.playerController = playerCtrl;

        // Keep Standard shader's ForwardBase variant in the build without bloating AlwaysIncludedShaders
        var stdAnchor = GameObject.CreatePrimitive(PrimitiveType.Quad);
        stdAnchor.name = "ShaderAnchor";
        stdAnchor.transform.position = new Vector3(0f, -500f, 0f);
        stdAnchor.GetComponent<Renderer>().sharedMaterial = new Material(Shader.Find("Standard"));
        UnityEngine.Object.DestroyImmediate(stdAnchor.GetComponent<Collider>());

        EditorSceneManager.SaveScene(scene, ScenePath);
        AssetDatabase.SaveAssets();
        Debug.Log("[SoraStroll] Saved scene at " + ScenePath);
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
}
