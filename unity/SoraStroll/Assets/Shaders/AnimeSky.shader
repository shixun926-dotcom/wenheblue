Shader "SoraStroll/AnimeSky"
{
    Properties
    {
        _ZenithColor ("Zenith Color", Color) = (0.14, 0.22, 0.48, 1)
        _UpperColor ("Upper Color", Color) = (0.34, 0.34, 0.62, 1)
        _MidColor ("Mid Color", Color) = (0.72, 0.44, 0.58, 1)
        _HorizonColor ("Horizon Color", Color) = (1.0, 0.66, 0.58, 1)
        _GlowColor ("Glow Color", Color) = (1.0, 0.72, 0.62, 1)
        _CloudLightColor ("Cloud Light Color", Color) = (1.0, 0.60, 0.60, 1)
        _CloudShadowColor ("Cloud Shadow Color", Color) = (0.26, 0.20, 0.38, 1)
        _SunDir ("Sun Direction", Vector) = (-0.12, 0.08, 0.98, 0)
        _MoonDir ("Moon Direction", Vector) = (0.30, 0.42, 0.85, 0)
        _StarAlpha ("Star Alpha", Range(0, 1)) = 0.14
        _CloudDensity ("Cloud Density", Range(0.2, 0.9)) = 0.64
        _SkyTime ("Sky Time", Float) = 0
    }
    SubShader
    {
        Tags { "Queue"="Background" "RenderType"="Background" "PreviewType"="Skybox" }
        Cull Off ZWrite Off

        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            float3 _ZenithColor;
            float3 _UpperColor;
            float3 _MidColor;
            float3 _HorizonColor;
            float3 _GlowColor;
            float3 _CloudLightColor;
            float3 _CloudShadowColor;
            float3 _SunDir;
            float3 _MoonDir;
            float _StarAlpha;
            float _CloudDensity;
            float _SkyTime;

            struct appdata { float4 vertex : POSITION; };
            struct v2f { float4 pos : SV_POSITION; float3 dir : TEXCOORD0; };

            v2f vert(appdata v)
            {
                v2f o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.dir = v.vertex.xyz;
                return o;
            }

            float hash21(float2 p)
            {
                p = frac(p * float2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return frac(p.x * p.y);
            }

            float noise(float2 p)
            {
                float2 i = floor(p);
                float2 f = frac(p);
                f = f * f * (3.0 - 2.0 * f);
                float a = hash21(i);
                float b = hash21(i + float2(1.0, 0.0));
                float c = hash21(i + float2(0.0, 1.0));
                float d = hash21(i + float2(1.0, 1.0));
                return lerp(lerp(a, b, f.x), lerp(c, d, f.x), f.y);
            }

            float fbm(float2 p)
            {
                float v = 0.0;
                float amp = 0.52;
                float2x2 rot = float2x2(0.80, 0.60, -0.60, 0.80);
                for (int i = 0; i < 6; i++)
                {
                    v += amp * noise(p);
                    p = mul(rot, p) * 2.06 + float2(13.7, 9.2);
                    amp *= 0.49;
                }
                return v;
            }

            // High-contrast dramatic painterly sunset cloud field (domain-warped FBM)
            float cloudMap(float2 uv, float2 drift)
            {
                float2 q = float2(
                    fbm(uv * 0.65 + drift),
                    fbm(uv * 0.65 + float2(5.2, 1.3) - drift * 0.6)
                );
                float baseN = fbm(uv * 0.85 + (q - 0.5) * 1.45 + drift);
                float detail = fbm(uv * 2.35 - (q - 0.5) * 0.9 + drift * 1.3);
                // Stretch contrast so cloud banks & clear twilight sky gaps pop vividly!
                float raw = baseN * 0.65 + detail * 0.35;
                return saturate((raw - 0.24) * 1.85);
            }

            fixed4 frag(v2f i) : SV_Target
            {
                float3 dir = normalize(i.dir);
                float y = saturate(dir.y);

                // 1. Crisp twilight cobalt-to-coral gradient (lets cool twilight blue peek between clouds!)
                float3 sky = lerp(_HorizonColor, _MidColor, smoothstep(0.0, 0.18, y));
                sky = lerp(sky, _UpperColor, smoothstep(0.14, 0.46, y));
                sky = lerp(sky, _ZenithColor, smoothstep(0.42, 0.90, y));

                // 2. Solar glow & horizon radiance
                float3 sDir = normalize(_SunDir);
                float sunDot = max(dot(dir, sDir), 0.0);
                float sunElev = smoothstep(-0.18, 0.14, sDir.y);
                sky += _GlowColor * pow(sunDot, 3.2) * 0.42 * sunElev;
                sky += _GlowColor * pow(sunDot, 22.0) * 0.48 * sunElev;
                float sunDisc = smoothstep(0.9984, 0.9994, sunDot) * smoothstep(0.02, 0.08, sDir.y);
                sky += float3(1.0, 0.97, 0.90) * sunDisc * 1.3;

                // 3. Stars & Milky Way
                if (_StarAlpha > 0.01 && dir.y > 0.03)
                {
                    float mwCoord = dot(dir, normalize(float3(0.52, 0.44, 0.73)));
                    float mwBand = exp(-mwCoord * mwCoord * 13.0);
                    float mwNoise = fbm(dir.xz / (dir.y + 0.35) * 2.2);
                    sky += float3(0.55, 0.68, 0.96) * mwBand * (0.14 + 0.22 * mwNoise) * _StarAlpha * smoothstep(0.04, 0.28, y);

                    float2 starUV = dir.xz / (dir.y + 0.25) * 95.0;
                    float2 id = floor(starUV);
                    float2 gv = frac(starUV) - 0.5;
                    float rnd = hash21(id);
                    if (rnd > 0.968)
                    {
                        float2 offset = float2(hash21(id + 13.7), hash21(id + 29.1)) - 0.5;
                        float d = length(gv - offset * 0.65);
                        float twinkle = 0.62 + 0.38 * sin(_SkyTime * (2.0 + rnd * 4.0) + rnd * 60.0);
                        float star = smoothstep(0.14, 0.0, d) * twinkle;
                        float3 starTint = lerp(float3(0.82, 0.90, 1.0), float3(1.0, 0.92, 0.80), frac(rnd * 31.7));
                        sky += starTint * star * _StarAlpha * smoothstep(0.04, 0.22, y) * 1.25;
                    }
                }

                // 4. Crescent Moon
                if (_StarAlpha > 0.08 && _MoonDir.y > -0.05)
                {
                    float3 mDir = normalize(_MoonDir);
                    float mDot = max(dot(dir, mDir), 0.0);
                    sky += float3(0.65, 0.78, 1.0) * pow(mDot, 22.0) * 0.34 * _StarAlpha;
                    float moonDisc = smoothstep(0.9985, 0.9992, mDot);
                    float3 cutDir = normalize(mDir + float3(0.014, 0.008, 0.0));
                    float cut = smoothstep(0.9987, 0.9993, max(dot(dir, cutDir), 0.0));
                    sky += float3(1.0, 0.98, 0.92) * max(0.0, moonDisc - cut) * _StarAlpha * 1.3;
                }

                // 5. High-Contrast Dramatic Painterly Sunset Clouds (Reference Match!)
                if (dir.y > 0.005)
                {
                    // Perspective dome projection with horizontal billowing cloud banks
                    float2 cloudUV = dir.xz / (dir.y + 0.16);
                    cloudUV *= float2(1.12, 0.72);
                    float2 drift = float2(_SkyTime * 0.009, _SkyTime * 0.005);

                    float cVal = cloudMap(cloudUV, drift);
                    float thresh = lerp(0.56, 0.24, _CloudDensity);
                    float cov = smoothstep(thresh, thresh + 0.26, cVal);

                    // Light-marching sample toward sun for vivid fiery coral-pink bottoms & deep plum tops
                    float2 sunStep = normalize(sDir.xz + float2(0.0001, 0.0001)) * 0.14;
                    float cSun = cloudMap(cloudUV + sunStep, drift);
                    float lightSlope = saturate((cVal - cSun) * 3.2 + 0.42);

                    // Mix deep smoky plum-violet cloud cores with vivid glowing coral-pink edges
                    float rim = saturate(lightSlope * 0.68 + (1.0 - cov) * 0.55 + pow(sunDot, 1.8) * 0.35);
                    float3 cCol = lerp(_CloudShadowColor, _CloudLightColor, smoothstep(0.18, 0.78, rim));

                    // Luminous salmon-peach sunset under-glow across lower & mid clouds
                    float lowSky = 1.0 - smoothstep(0.04, 0.58, y);
                    cCol += _GlowColor * (0.22 + 0.45 * lowSky) * (0.55 + 0.45 * pow(sunDot, 2.0)) * sunElev;

                    float horizonFade = smoothstep(0.005, 0.08, dir.y);
                    sky = lerp(sky, cCol, cov * 0.96 * horizonFade);
                }
                else
                {
                    sky = lerp(_HorizonColor, _MidColor, smoothstep(0.005, -0.25, dir.y));
                }

                return fixed4(sky, 1.0);
            }
            ENDCG
        }
    }
    Fallback Off
}
