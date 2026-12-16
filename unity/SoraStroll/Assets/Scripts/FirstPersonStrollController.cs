using System.Collections.Generic;
using UnityEngine;

namespace SoraStroll
{
    public class FirstPersonStrollController : MonoBehaviour
    {
        public float walkSpeed = 3.6f;
        public float jogSpeed = 6.2f;
        public List<Vector3> benchPositions = new List<Vector3>();

        private float _yaw = 2f;     // Looking straight down +Z toward the pylon & sunset
        private float _pitch = -6f;  // Gently gazing slightly upward toward the pink sky!
        private bool _sitting;
        private Vector3 _sitTarget;
        private float _walkPhase;
        private bool _dragging;
        private Vector3 _lastMouse;

        private void Start()
        {
            transform.position = new Vector3(1.2f, 1.65f, -5.0f);
            ApplyRotation();
        }

        public void RequestCursorLockFromJS()
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }

        private void Update()
        {
            HandleLook();
            HandleMove();

            if (Input.GetKeyDown(KeyCode.E))
            {
                ToggleSit();
            }
            if (Input.GetKeyDown(KeyCode.Escape) && Cursor.lockState == CursorLockMode.Locked)
            {
                Cursor.lockState = CursorLockMode.None;
                Cursor.visible = true;
            }
        }

        private void HandleLook()
        {
            if (Cursor.lockState == CursorLockMode.Locked)
            {
                _yaw += Input.GetAxis("Mouse X") * 2.2f;
                _pitch = Mathf.Clamp(_pitch - Input.GetAxis("Mouse Y") * 2.2f, -68f, 38f);
            }
            else
            {
                if (Input.GetMouseButtonDown(0))
                {
                    _dragging = true;
                    _lastMouse = Input.mousePosition;
                }
                else if (Input.GetMouseButtonUp(0))
                {
                    _dragging = false;
                }

                if (_dragging)
                {
                    Vector3 delta = Input.mousePosition - _lastMouse;
                    _lastMouse = Input.mousePosition;
                    _yaw += delta.x * 0.22f;
                    _pitch = Mathf.Clamp(_pitch - delta.y * 0.22f, -68f, 38f);
                }
            }
            ApplyRotation();
        }

        private void HandleMove()
        {
            float h = 0f, v = 0f;
            if (Input.GetKey(KeyCode.W) || Input.GetKey(KeyCode.UpArrow)) v += 1f;
            if (Input.GetKey(KeyCode.S) || Input.GetKey(KeyCode.DownArrow)) v -= 1f;
            if (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow)) h += 1f;
            if (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow)) h -= 1f;

            if ((Mathf.Abs(h) > 0.01f || Mathf.Abs(v) > 0.01f) && _sitting)
            {
                _sitting = false;
            }

            Vector3 p = transform.position;
            if (_sitting)
            {
                p.x = Mathf.Lerp(p.x, _sitTarget.x, Time.deltaTime * 6f);
                p.z = Mathf.Lerp(p.z, _sitTarget.z, Time.deltaTime * 6f);
                p.y = Mathf.Lerp(p.y, 1.18f, Time.deltaTime * 6f);
                transform.position = p;
                return;
            }

            float targetY = p.x > 4.2f ? 1.78f : 1.65f;
            float bob = 0f;

            if (Mathf.Abs(h) > 0.01f || Mathf.Abs(v) > 0.01f)
            {
                float speed = Input.GetKey(KeyCode.LeftShift) ? jogSpeed : walkSpeed;
                Vector3 fwd = Quaternion.Euler(0f, _yaw, 0f) * Vector3.forward;
                Vector3 right = Quaternion.Euler(0f, _yaw, 0f) * Vector3.right;
                Vector3 move = (fwd * v + right * h).normalized;
                p += move * speed * Time.deltaTime;
                p.x = Mathf.Clamp(p.x, -4.5f, 8.3f);
                p.z = Mathf.Clamp(p.z, -14f, 122f);

                _walkPhase += Time.deltaTime * (Input.GetKey(KeyCode.LeftShift) ? 10.5f : 7.0f);
                bob = Mathf.Sin(_walkPhase * 2f) * 0.032f;
            }

            p.y = Mathf.Lerp(p.y, targetY + bob, Time.deltaTime * 10f);
            transform.position = p;
        }

        private void ToggleSit()
        {
            if (_sitting)
            {
                _sitting = false;
                var p = transform.position;
                p.x = 6.6f;
                transform.position = p;
                return;
            }

            float best = 3.6f;
            Vector3 chosen = Vector3.zero;
            bool found = false;
            foreach (var b in benchPositions)
            {
                float d = Vector2.Distance(new Vector2(transform.position.x, transform.position.z), new Vector2(b.x, b.z));
                if (d < best)
                {
                    best = d;
                    chosen = b;
                    found = true;
                }
            }
            if (found)
            {
                _sitting = true;
                _sitTarget = chosen;
                _yaw = 32f;
                _pitch = -12f;
            }
        }

        private void ApplyRotation()
        {
            transform.rotation = Quaternion.Euler(_pitch, _yaw, 0f);
        }
    }
}
