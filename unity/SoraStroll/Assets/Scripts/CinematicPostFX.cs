using UnityEngine;

namespace SoraStroll
{
    [RequireComponent(typeof(Camera))]
    public class CinematicPostFX : MonoBehaviour
    {
        public Shader postShader;
        [Range(0f, 1.5f)] public float bloomIntensity = 0.24f;
        [Range(0.2f, 1.5f)] public float bloomThreshold = 0.84f;
        [Range(0.5f, 2.0f)] public float exposure = 1.04f;
        [Range(0f, 0.5f)] public float vignette = 0.14f;

        private Material _mat;

        private void OnRenderImage(RenderTexture src, RenderTexture dst)
        {
            if (postShader == null)
                postShader = Shader.Find("SoraStroll/CinematicPostFX");

            if (postShader == null || !postShader.isSupported)
            {
                Graphics.Blit(src, dst);
                return;
            }

            if (_mat == null)
            {
                _mat = new Material(postShader) { hideFlags = HideFlags.HideAndDontSave };
            }

            _mat.SetFloat("_BloomIntensity", bloomIntensity);
            _mat.SetFloat("_BloomThreshold", bloomThreshold);
            _mat.SetFloat("_Exposure", exposure);
            _mat.SetFloat("_Vignette", vignette);
            Graphics.Blit(src, dst, _mat);
        }

        private void OnDestroy()
        {
            if (_mat != null) Destroy(_mat);
        }
    }
}
