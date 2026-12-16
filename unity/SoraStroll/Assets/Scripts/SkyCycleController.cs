using System;
using System.Collections.Generic;
using UnityEngine;

namespace SoraStroll
{
    public class SkyCycleController : MonoBehaviour
    {
        [Serializable]
        private struct SkyKeyframe
        {
            public float h;
            public Color zenith;
            public Color upper;
            public Color mid;
            public Color horizon;
            public Color glow;
            public Color cloudLight;
            public Color cloudShadow;
            public Color fog;
            public Color sunColor;
            public float sunIntensity;
            public Color ambientSky;
            public Color ambientEquator;
            public Color ambientGround;
            public float starAlpha;
            public float lampStrength;
            public float cloudDensity;
        }

        public float currentHour = 18.25f;
        public string timeMode = "gentle"; // gentle | realtime | paused
        public float gentleRate = 0.09f;

        public Material skyboxMat;
        public Material waterMat;
        public Material foliageMat;
        public Light sunLight;
        public List<Light> lampLights = new List<Light>();
        public List<Renderer> lampGlowRenderers = new List<Renderer>();
        public Material warmWindowMat;
        public Material coolWindowMat;

        private float _skyTime;
        private static readonly SkyKeyframe[] Keyframes = new[]
        {
            // 00:00 Midnight Starry Sky
            new SkyKeyframe {
                h = 0f,
                zenith = new Color(0.025f, 0.04f, 0.11f),
                upper = new Color(0.045f, 0.08f, 0.20f),
                mid = new Color(0.08f, 0.13f, 0.28f),
                horizon = new Color(0.14f, 0.20f, 0.36f),
                glow = new Color(0.22f, 0.30f, 0.52f),
                cloudLight = new Color(0.20f, 0.26f, 0.44f),
                cloudShadow = new Color(0.05f, 0.07f, 0.16f),
                fog = new Color(0.08f, 0.11f, 0.22f),
                sunColor = new Color(0.45f, 0.56f, 0.82f),
                sunIntensity = 0.30f,
                ambientSky = new Color(0.16f, 0.22f, 0.42f),
                ambientEquator = new Color(0.12f, 0.16f, 0.30f),
                ambientGround = new Color(0.07f, 0.08f, 0.14f),
                starAlpha = 1.0f, lampStrength = 1.0f, cloudDensity = 0.42f
            },
            // 05:50 Dawn Rose-Gold
            new SkyKeyframe {
                h = 5.85f,
                zenith = new Color(0.18f, 0.32f, 0.64f),
                upper = new Color(0.40f, 0.48f, 0.74f),
                mid = new Color(0.84f, 0.58f, 0.66f),
                horizon = new Color(1.0f, 0.80f, 0.66f),
                glow = new Color(1.0f, 0.88f, 0.70f),
                cloudLight = new Color(1.0f, 0.82f, 0.76f),
                cloudShadow = new Color(0.46f, 0.42f, 0.60f),
                fog = new Color(0.68f, 0.56f, 0.58f),
                sunColor = new Color(1.0f, 0.82f, 0.68f),
                sunIntensity = 1.05f,
                ambientSky = new Color(0.62f, 0.58f, 0.72f),
                ambientEquator = new Color(0.76f, 0.62f, 0.60f),
                ambientGround = new Color(0.30f, 0.25f, 0.28f),
                starAlpha = 0.05f, lampStrength = 0.18f, cloudDensity = 0.58f
            },
            // 12:30 Crisp Summer Midday
            new SkyKeyframe {
                h = 12.5f,
                zenith = new Color(0.08f, 0.36f, 0.82f),
                upper = new Color(0.20f, 0.55f, 0.94f),
                mid = new Color(0.48f, 0.76f, 0.98f),
                horizon = new Color(0.80f, 0.93f, 1.0f),
                glow = new Color(1.0f, 0.98f, 0.92f),
                cloudLight = new Color(1.0f, 1.0f, 1.0f),
                cloudShadow = new Color(0.56f, 0.70f, 0.88f),
                fog = new Color(0.66f, 0.82f, 0.96f),
                sunColor = new Color(1.0f, 0.97f, 0.90f),
                sunIntensity = 1.45f,
                ambientSky = new Color(0.58f, 0.76f, 0.96f),
                ambientEquator = new Color(0.68f, 0.80f, 0.90f),
                ambientGround = new Color(0.36f, 0.40f, 0.42f),
                starAlpha = 0.0f, lampStrength = 0.0f, cloudDensity = 0.52f
            },
            // 16:30 Golden Afternoon
            new SkyKeyframe {
                h = 16.5f,
                zenith = new Color(0.16f, 0.38f, 0.74f),
                upper = new Color(0.38f, 0.56f, 0.84f),
                mid = new Color(0.78f, 0.70f, 0.72f),
                horizon = new Color(1.0f, 0.82f, 0.58f),
                glow = new Color(1.0f, 0.86f, 0.56f),
                cloudLight = new Color(1.0f, 0.92f, 0.78f),
                cloudShadow = new Color(0.50f, 0.52f, 0.68f),
                fog = new Color(0.74f, 0.64f, 0.58f),
                sunColor = new Color(1.0f, 0.84f, 0.60f),
                sunIntensity = 1.25f,
                ambientSky = new Color(0.72f, 0.64f, 0.64f),
                ambientEquator = new Color(0.84f, 0.70f, 0.56f),
                ambientGround = new Color(0.34f, 0.28f, 0.26f),
                starAlpha = 0.0f, lampStrength = 0.08f, cloudDensity = 0.58f
            },
            // 18:15 ICONIC PINK-CORAL-VIOLET TWILIGHT (matches user's reference!)
            new SkyKeyframe {
                h = 18.25f,
                zenith = new Color(0.14f, 0.22f, 0.48f),
                upper = new Color(0.32f, 0.34f, 0.62f),
                mid = new Color(0.76f, 0.42f, 0.56f),
                horizon = new Color(1.0f, 0.64f, 0.56f),
                glow = new Color(1.0f, 0.70f, 0.58f),
                cloudLight = new Color(1.0f, 0.58f, 0.60f),
                cloudShadow = new Color(0.24f, 0.19f, 0.38f),
                fog = new Color(0.38f, 0.28f, 0.38f),
                sunColor = new Color(1.0f, 0.66f, 0.56f),
                sunIntensity = 0.84f,
                ambientSky = new Color(0.56f, 0.38f, 0.50f),
                ambientEquator = new Color(0.62f, 0.44f, 0.48f),
                ambientGround = new Color(0.20f, 0.17f, 0.22f),
                starAlpha = 0.10f, lampStrength = 0.92f, cloudDensity = 0.66f
            },
            // 19:25 Blue Hour
            new SkyKeyframe {
                h = 19.4f,
                zenith = new Color(0.06f, 0.09f, 0.26f),
                upper = new Color(0.12f, 0.18f, 0.42f),
                mid = new Color(0.24f, 0.28f, 0.54f),
                horizon = new Color(0.54f, 0.38f, 0.54f),
                glow = new Color(0.76f, 0.46f, 0.52f),
                cloudLight = new Color(0.46f, 0.40f, 0.60f),
                cloudShadow = new Color(0.10f, 0.13f, 0.28f),
                fog = new Color(0.16f, 0.18f, 0.34f),
                sunColor = new Color(0.64f, 0.52f, 0.72f),
                sunIntensity = 0.42f,
                ambientSky = new Color(0.26f, 0.30f, 0.54f),
                ambientEquator = new Color(0.34f, 0.28f, 0.46f),
                ambientGround = new Color(0.12f, 0.12f, 0.20f),
                starAlpha = 0.65f, lampStrength = 0.98f, cloudDensity = 0.50f
            },
            // 21:00 Deep Starry Night
            new SkyKeyframe {
                h = 21.0f,
                zenith = new Color(0.025f, 0.04f, 0.11f),
                upper = new Color(0.045f, 0.08f, 0.20f),
                mid = new Color(0.08f, 0.13f, 0.28f),
                horizon = new Color(0.14f, 0.20f, 0.36f),
                glow = new Color(0.22f, 0.30f, 0.52f),
                cloudLight = new Color(0.20f, 0.26f, 0.44f),
                cloudShadow = new Color(0.05f, 0.07f, 0.16f),
                fog = new Color(0.08f, 0.11f, 0.22f),
                sunColor = new Color(0.45f, 0.56f, 0.82f),
                sunIntensity = 0.30f,
                ambientSky = new Color(0.16f, 0.22f, 0.42f),
                ambientEquator = new Color(0.12f, 0.16f, 0.30f),
                ambientGround = new Color(0.07f, 0.08f, 0.14f),
                starAlpha = 1.0f, lampStrength = 1.0f, cloudDensity = 0.42f
            },
            // 24:00 Wrap
            new SkyKeyframe {
                h = 24.0f,
                zenith = new Color(0.025f, 0.04f, 0.11f),
                upper = new Color(0.045f, 0.08f, 0.20f),
                mid = new Color(0.08f, 0.13f, 0.28f),
                horizon = new Color(0.14f, 0.20f, 0.36f),
                glow = new Color(0.22f, 0.30f, 0.52f),
                cloudLight = new Color(0.20f, 0.26f, 0.44f),
                cloudShadow = new Color(0.05f, 0.07f, 0.16f),
                fog = new Color(0.08f, 0.11f, 0.22f),
                sunColor = new Color(0.45f, 0.56f, 0.82f),
                sunIntensity = 0.30f,
                ambientSky = new Color(0.16f, 0.22f, 0.42f),
                ambientEquator = new Color(0.12f, 0.16f, 0.30f),
                ambientGround = new Color(0.07f, 0.08f, 0.14f),
                starAlpha = 1.0f, lampStrength = 1.0f, cloudDensity = 0.42f
            }
        };

        // Called from WebGL JS HUD via SendMessage("GameController", "SetHourFromJS", "18.25")
        public void SetHourFromJS(string val)
        {
            if (float.TryParse(val, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out float h))
            {
                currentHour = Mathf.Repeat(h, 24f);
                if (timeMode == "realtime") timeMode = "gentle";
            }
        }

        public void SetTimeModeFromJS(string mode)
        {
            timeMode = mode;
            if (mode == "realtime")
            {
                var now = DateTime.Now;
                currentHour = now.Hour + now.Minute / 60f + now.Second / 3600f;
            }
        }

        private void Update()
        {
            _skyTime += Time.deltaTime;
            if (timeMode == "gentle")
                currentHour = Mathf.Repeat(currentHour + Time.deltaTime * gentleRate, 24f);
            else if (timeMode == "realtime")
            {
                var now = DateTime.Now;
                currentHour = now.Hour + now.Minute / 60f + now.Second / 3600f;
            }

            ApplySky(currentHour);
        }

        public void ApplySky(float hour)
        {
            float h = Mathf.Repeat(hour, 24f);
            SkyKeyframe k0 = Keyframes[0], k1 = Keyframes[1];
            for (int i = 0; i < Keyframes.Length - 1; i++)
            {
                if (h >= Keyframes[i].h && h <= Keyframes[i + 1].h)
                {
                    k0 = Keyframes[i];
                    k1 = Keyframes[i + 1];
                    break;
                }
            }

            float t = Mathf.SmoothStep(0f, 1f, (h - k0.h) / Mathf.Max(0.0001f, k1.h - k0.h));

            Color zenith = Color.Lerp(k0.zenith, k1.zenith, t);
            Color upper = Color.Lerp(k0.upper, k1.upper, t);
            Color mid = Color.Lerp(k0.mid, k1.mid, t);
            Color horizon = Color.Lerp(k0.horizon, k1.horizon, t);
            Color glow = Color.Lerp(k0.glow, k1.glow, t);
            Color cloudLight = Color.Lerp(k0.cloudLight, k1.cloudLight, t);
            Color cloudShadow = Color.Lerp(k0.cloudShadow, k1.cloudShadow, t);
            Color fog = Color.Lerp(k0.fog, k1.fog, t);
            float starAlpha = Mathf.Lerp(k0.starAlpha, k1.starAlpha, t);
            float lampStrength = Mathf.Lerp(k0.lampStrength, k1.lampStrength, t);
            float cloudDensity = Mathf.Lerp(k0.cloudDensity, k1.cloudDensity, t);

            // Sun arc: +Z is straight down the riverside street toward the pylon & sunset
            float sunAngle = ((h - 5.5f) / 13.0f) * Mathf.PI;
            float sunElev = Mathf.Sin(sunAngle) * 0.78f;
            float sunAz = Mathf.Cos(sunAngle);
            Vector3 sunDir = new Vector3(sunAz * 0.55f - 0.10f, Mathf.Max(-0.22f, sunElev), 0.86f).normalized;

            float moonShift = Mathf.Repeat(h + 6f, 24f);
            float moonAngle = ((moonShift - 0.5f) / 12f) * Mathf.PI;
            Vector3 moonDir = new Vector3(0.28f - Mathf.Cos(moonAngle) * 0.45f, Mathf.Sin(moonAngle) * 0.65f, 0.82f).normalized;

            if (skyboxMat != null)
            {
                skyboxMat.SetColor("_ZenithColor", zenith);
                skyboxMat.SetColor("_UpperColor", upper);
                skyboxMat.SetColor("_MidColor", mid);
                skyboxMat.SetColor("_HorizonColor", horizon);
                skyboxMat.SetColor("_GlowColor", glow);
                skyboxMat.SetColor("_CloudLightColor", cloudLight);
                skyboxMat.SetColor("_CloudShadowColor", cloudShadow);
                skyboxMat.SetVector("_SunDir", sunDir);
                skyboxMat.SetVector("_MoonDir", moonDir);
                skyboxMat.SetFloat("_StarAlpha", starAlpha);
                skyboxMat.SetFloat("_CloudDensity", cloudDensity);
                skyboxMat.SetFloat("_SkyTime", _skyTime);
            }

            if (waterMat != null)
            {
                waterMat.SetColor("_HorizonColor", horizon);
                waterMat.SetColor("_MidColor", mid);
                waterMat.SetFloat("_LampStrength", lampStrength);
            }

            if (foliageMat != null)
            {
                foliageMat.SetColor("_RimColor", Color.Lerp(horizon, cloudLight, 0.5f));
                foliageMat.SetFloat("_RimStrength", 0.38f + 0.25f * (1f - starAlpha));
            }

            if (sunLight != null)
            {
                sunLight.transform.rotation = Quaternion.LookRotation(-sunDir);
                sunLight.color = Color.Lerp(k0.sunColor, k1.sunColor, t);
                sunLight.intensity = Mathf.Lerp(k0.sunIntensity, k1.sunIntensity, t);
            }

            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Color.Lerp(k0.ambientSky, k1.ambientSky, t);
            RenderSettings.ambientEquatorColor = Color.Lerp(k0.ambientEquator, k1.ambientEquator, t);
            RenderSettings.ambientGroundColor = Color.Lerp(k0.ambientGround, k1.ambientGround, t);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = fog;
            RenderSettings.fogDensity = 0.0052f;

            // Streetlamps & evening windows
            foreach (var l in lampLights)
            {
                if (l != null) l.intensity = 3.2f * lampStrength;
            }
            foreach (var r in lampGlowRenderers)
            {
                if (r != null) r.enabled = lampStrength > 0.12f;
            }
            if (warmWindowMat != null)
            {
                Color wEm = new Color(1.0f, 0.76f, 0.42f) * (0.06f + 1.35f * lampStrength);
                warmWindowMat.SetColor("_EmissionColor", wEm);
            }
            if (coolWindowMat != null)
            {
                Color cEm = new Color(0.62f, 0.84f, 1.0f) * (0.05f + 1.05f * lampStrength);
                coolWindowMat.SetColor("_EmissionColor", cEm);
            }
        }
    }
}
