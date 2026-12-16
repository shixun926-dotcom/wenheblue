Shader "SoraStroll/RiverWater"
{
    Properties
    {
        _HorizonColor ("Horizon Color", Color) = (1.0, 0.62, 0.54, 1)
        _MidColor ("Mid Color", Color) = (0.86, 0.38, 0.52, 1)
        _LampStrength ("Lamp Strength", Range(0, 1)) = 0.85
    }
    SubShader
    {
        Tags { "Queue"="Transparent" "RenderType"="Transparent" }
        Blend SrcAlpha OneMinusSrcAlpha
        ZWrite Off

        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #include "UnityCG.cginc"

            float3 _HorizonColor;
            float3 _MidColor;
            float _LampStrength;

            struct appdata
            {
                float4 vertex : POSITION;
            };

            struct v2f
            {
                float4 pos : SV_POSITION;
                float3 worldPos : TEXCOORD0;
                UNITY_FOG_COORDS(1)
            };

            v2f vert(appdata v)
            {
                v2f o;
                float4 wp = mul(unity_ObjectToWorld, v.vertex);
                o.worldPos = wp.xyz;
                o.pos = mul(UNITY_MATRIX_VP, wp);
                UNITY_TRANSFER_FOG(o, o.pos);
                return o;
            }

            fixed4 frag(v2f i) : SV_Target
            {
                float t = _Time.y;
                float w1 = sin(i.worldPos.z * 0.9 + t * 1.5 + i.worldPos.x * 0.4);
                float w2 = cos(i.worldPos.z * 1.75 - t * 1.15 - i.worldPos.x * 0.55);
                float ripple = (w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5;

                float3 col = lerp(_MidColor * 0.68, _HorizonColor * 0.96, 0.34 + ripple * 0.48);

                // Shimmering warm reflection streaks from far-bank apartment windows
                float band = sin(i.worldPos.z * 0.55) * 0.5 + 0.5;
                float sparkle = smoothstep(0.66, 0.96, ripple) * band * _LampStrength;
                col += float3(1.0, 0.82, 0.52) * sparkle * 0.42;

                fixed4 outCol = fixed4(col, 0.94);
                UNITY_APPLY_FOG(i.fogCoord, outCol);
                return outCol;
            }
            ENDCG
        }
    }
}
