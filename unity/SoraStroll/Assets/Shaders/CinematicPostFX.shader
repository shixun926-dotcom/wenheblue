Shader "SoraStroll/CinematicPostFX"
{
    Properties
    {
        _MainTex ("Source", 2D) = "white" {}
        _BloomIntensity ("Bloom Intensity", Range(0, 1.5)) = 0.24
        _BloomThreshold ("Bloom Threshold", Range(0.2, 1.5)) = 0.84
        _Exposure ("Exposure", Range(0.5, 2.0)) = 1.04
        _Vignette ("Vignette", Range(0, 0.6)) = 0.14
    }
    SubShader
    {
        Cull Off ZWrite Off ZTest Always

        Pass
        {
            CGPROGRAM
            #pragma vertex vert_img
            #pragma fragment frag
            #include "UnityCG.cginc"

            sampler2D _MainTex;
            float4 _MainTex_TexelSize;
            float _BloomIntensity;
            float _BloomThreshold;
            float _Exposure;
            float _Vignette;

            float3 sampleBright(float2 uv)
            {
                float3 c = tex2D(_MainTex, uv).rgb;
                float lum = dot(c, float3(0.299, 0.587, 0.114));
                float soft = smoothstep(_BloomThreshold, _BloomThreshold + 0.35, lum);
                return c * soft;
            }

            float3 aces(float3 x)
            {
                float a = 2.51;
                float b = 0.03;
                float c = 2.43;
                float d = 0.59;
                float e = 0.14;
                return saturate((x * (a * x + b)) / (x * (c * x + d) + e));
            }

            fixed4 frag(v2f_img i) : SV_Target
            {
                float2 uv = i.uv;
                float3 col = tex2D(_MainTex, uv).rgb;

                float2 px = _MainTex_TexelSize.xy;
                float3 bloom = float3(0, 0, 0);
                float2 offsets[8] = {
                    float2(-1, -1), float2(1, -1), float2(-1, 1), float2(1, 1),
                    float2(-2, 0),  float2(2, 0),  float2(0, -2), float2(0, 2)
                };
                for (int k = 0; k < 8; k++)
                {
                    bloom += sampleBright(uv + offsets[k] * px * 3.0);
                    bloom += sampleBright(uv + offsets[k] * px * 6.5) * 0.6;
                }
                bloom /= 12.8;

                col += bloom * _BloomIntensity;
                col *= _Exposure;
                col = aces(col);

                float2 d = uv - 0.5;
                col *= 1.0 - dot(d, d) * _Vignette;

                return fixed4(col, 1.0);
            }
            ENDCG
        }
    }
}
