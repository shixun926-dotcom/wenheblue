using System;
using System.Text;
using System.Threading;
using System.Collections.Concurrent;
using UnityEngine;
#if !UNITY_WEBGL || UNITY_EDITOR
using System.Net.WebSockets;
#endif

namespace YardDuel
{
    /// <summary>
    /// WebSocket 联机客户端。
    /// 编辑器/独立端使用 System.Net.WebSockets.ClientWebSocket；
    /// WebGL 走 Assets/Plugins/WebGL/YardDuelSocket.jslib 的浏览器原生 WebSocket。
    /// 所有回调统一分发到主线程，避免跨线程访问 Unity 对象。
    /// </summary>
    public sealed class NetClient : MonoBehaviour
    {
        public static NetClient Instance { get; private set; }

        public event Action<string> OnMessage;
        public event Action OnConnected;
        public event Action OnDisconnected;

#if !UNITY_WEBGL || UNITY_EDITOR
        private ClientWebSocket socket;
        private CancellationTokenSource cts;
#endif
        private readonly ConcurrentQueue<string> incoming = new ConcurrentQueue<string>();
        private readonly ConcurrentQueue<Action> events = new ConcurrentQueue<Action>();
        private bool running;

#if UNITY_WEBGL && !UNITY_EDITOR
        [System.Runtime.InteropServices.DllImport("__Internal")]
        private static extern void YD_Connect(string url, string objName, string cbOpen, string cbMsg, string cbClose);
        [System.Runtime.InteropServices.DllImport("__Internal")]
        private static extern void YD_Send(string msg);
        [System.Runtime.InteropServices.DllImport("__Internal")]
        private static extern void YD_Close();
#endif

        private void Awake()
        {
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        private void OnDestroy() { Close(); }

        private void Update()
        {
            while (events.TryDequeue(out var ev)) ev?.Invoke();
            while (incoming.TryDequeue(out var msg)) OnMessage?.Invoke(msg);
        }

        // jslib 回调入口（WebGL）
        public void OnSocketOpen() { running = true; events.Enqueue(() => OnConnected?.Invoke()); }
        public void OnSocketMessage(string msg) { incoming.Enqueue(msg); }
        public void OnSocketClose() { running = false; events.Enqueue(() => OnDisconnected?.Invoke()); }

        public string DefaultUrl()
        {
            string scheme = "ws";
            string host = "127.0.0.1:8080";
#if UNITY_WEBGL && !UNITY_EDITOR
            scheme = Application.absoluteURL.StartsWith("https") ? "wss" : "ws";
            if (!string.IsNullOrEmpty(Application.absoluteURL) && Application.absoluteURL.Contains("://"))
                host = new Uri(Application.absoluteURL).Authority;
#endif
            return $"{scheme}://{host}/ws/yardduel";
        }

        public void Connect(string url)
        {
            Close();
            running = false;
#if UNITY_WEBGL && !UNITY_EDITOR
            YD_Connect(url, gameObject.name, "OnSocketOpen", "OnSocketMessage", "OnSocketClose");
#else
            cts = new CancellationTokenSource();
            socket = new ClientWebSocket();
            _ = ConnectAsync(url);
#endif
        }

#if !UNITY_WEBGL || UNITY_EDITOR
        private async System.Threading.Tasks.Task ConnectAsync(string url)
        {
            try
            {
                await socket.ConnectAsync(new Uri(url), cts.Token);
                running = true;
                MainThread(() => OnConnected?.Invoke());
                _ = ReceiveLoop();
            }
            catch (Exception e)
            {
                Debug.LogWarning($"[YardDuel] connect failed: {e.Message}");
                running = false;
                MainThread(() => OnDisconnected?.Invoke());
            }
        }

        private async System.Threading.Tasks.Task ReceiveLoop()
        {
            var buffer = new byte[8192];
            try
            {
                while (socket.State == WebSocketState.Open)
                {
                    var sb = new StringBuilder();
                    WebSocketReceiveResult result;
                    do
                    {
                        result = await socket.ReceiveAsync(new ArraySegment<byte>(buffer), cts.Token);
                        if (result.MessageType == WebSocketMessageType.Close) break;
                        sb.Append(Encoding.UTF8.GetString(buffer, 0, result.Count));
                    } while (!result.EndOfMessage && socket.State == WebSocketState.Open);

                    if (result.MessageType == WebSocketMessageType.Close) break;
                    string msg = sb.ToString();
                    if (!string.IsNullOrEmpty(msg)) MainThread(() => incoming.Enqueue(msg));
                }
            }
            catch (Exception e)
            {
                Debug.LogWarning($"[YardDuel] receive ended: {e.Message}");
            }
            finally
            {
                running = false;
                MainThread(() => OnDisconnected?.Invoke());
            }
        }

        private static void MainThread(Action a) => UnityMainThreadDispatcher.Enqueue(a);
#endif

        public void Send(object payload)
        {
            if (payload == null) return;
            SendRaw(JsonUtility.ToJson(payload));
        }

        public void SendRaw(string json)
        {
            if (!running || string.IsNullOrEmpty(json)) return;
#if UNITY_WEBGL && !UNITY_EDITOR
            YD_Send(json);
#else
            if (socket == null || socket.State != WebSocketState.Open) return;
            try
            {
                var bytes = Encoding.UTF8.GetBytes(json);
                _ = socket.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, cts.Token);
            }
            catch (Exception e) { Debug.LogWarning($"[YardDuel] send failed: {e.Message}"); }
#endif
        }

        public void Close()
        {
            running = false;
#if UNITY_WEBGL && !UNITY_EDITOR
            YD_Close();
#else
            cts?.Cancel();
            try { socket?.CloseAsync(WebSocketCloseStatus.NormalClosure, "leave", CancellationToken.None); } catch { }
            socket?.Dispose();
            socket = null;
#endif
        }
    }

    /// <summary>主线程任务分发器。</summary>
    public sealed class UnityMainThreadDispatcher : MonoBehaviour
    {
        private static readonly ConcurrentQueue<Action> Queue = new ConcurrentQueue<Action>();
        private static UnityMainThreadDispatcher instance;

        private void Awake()
        {
            instance = this;
            DontDestroyOnLoad(gameObject);
        }

        private void Update()
        {
            while (Queue.TryDequeue(out var a)) a?.Invoke();
        }

        public static void Enqueue(Action a) { Queue.Enqueue(a); }
    }
}
