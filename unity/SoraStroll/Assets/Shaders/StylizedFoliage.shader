Shader "SoraStroll/StylizedFoliage"
{
    Properties
    {
        _MainTex ("Leaf Cluster Texture", 2D) = "white" {}
        _Color ("Lit Olive Tint", Color) = (0.36, 0.44, 0.18, 1)
        _ShadowColor ("Deep Shadow Tint", Color) = (0.06, 0.10, 0.05, 1)
        _RimColor ("Sky Rim Color", Color) = (0.95, 0.56, 0.54, 1)
        _RimStrength ("Rim Strength", Range(0, 1)) = 0.24
        _Cutoff ("Alpha Cutoff", Range(0.1, 0.9)) = 0.48
        _WindSpeed ("Wind Speed", Float) = 1.5
        _WindAmp ("Wind Amplitude", Float) = 0.06
    }
    SubShader
    {
        Tags { "Queue"="AlphaTest" "RenderType"="TransparentCutout" }
        Cull Off

        Pass
        {
            Tags { "LightMode"="ForwardBase" }
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #include "UnityCG.cginc"
            #include "Lighting.cginc"

            sampler2D _MainTex;
            float4 _MainTex_ST;
            float4 _Color;
            float4 _ShadowColor;
            float4 _RimColor;
            float _RimStrength;
            float _Cutoff;
            float _WindSpeed;
            float _WindAmp;

            struct appdata
            {
                float4 vertex : POSITION;
                float3 normal : NORMAL;
                float2 uv : TEXCOORD0;
                float4 color : COLOR;
            };

            struct v2f
            {
                float4 pos : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 worldNormal : TEXCOORD1;
                float3 worldPos : TEXCOORD2;
                float4 vColor : COLOR;
                UNITY_FOG_COORDS(3)
            };

            v2f vert(appdata v)
            {
                v2f o;
                float4 wp = mul(unity_ObjectToWorld, v.vertex);
                float sway = sin(_Time.y * _WindSpeed + wp.x * 0.7 + wp.z * 0.55) * _WindAmp;
                wp.x += sway * v.uv.y;
                wp.z += cos(_Time.y * _WindSpeed * 0.8 + wp.z * 0.4) * _WindAmp * 0.6 * v.uv.y;
                o.pos = mul(UNITY_MATRIX_VP, wp);
                o.worldPos = wp.xyz;
                o.worldNormal = UnityObjectToWorldNormal(v.normal);
                o.uv = TRANSFORM_TEX(v.uv, _MainTex);
                o.vColor = v.color;
                UNITY_TRANSFER_FOG(o, o.pos);
                return o;
            }

            fixed4 frag(v2f i) : SV_Target
            {
                fixed4 tex = tex2D(_MainTex, i.uv);
                clip(tex.a - _Cutoff);

                float3 N = normalize(i.worldNormal);
                float3 L = normalize(_WorldSpaceLightPos0.xyz);
                float3 V = normalize(_WorldSpaceCameraPos - i.worldPos);

                // Deep shadowed canopy interior + rich olive-moss sunlit outer clusters (matches reference!)
                float ndl = dot(N, L) * 0.5 + 0.5;
                float lightFactor = saturate(ndl * 0.55 + i.vColor.r * 0.55 - 0.12);

                float3 baseCol = lerp(_ShadowColor.rgb, _Color.rgb, smoothstep(0.26, 0.88, lightFactor));
                float3 env = _LightColor0.rgb * 0.58 + unity_AmbientSky.rgb * 0.52;
                baseCol *= tex.rgb * max(env, float3(0.45, 0.42, 0.45));

                // Subtle twilight sky rim light on outer silhouette
                float rim = pow(1.0 - abs(dot(N, V)), 2.8) * _RimStrength;
                baseCol += _RimColor.rgb * rim * i.vColor.r;

                fixed4 col = fixed4(baseCol, 1.0);
                UNITY_APPLY_FOG(i.fogCoord, col);
                return col;
            }
            ENDCG
        }
    }
    Fallback "Transparent/Cutout/Diffuse"
}
