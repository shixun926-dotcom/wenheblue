using UnityEngine;
using UnityEngine.UI;

namespace YardDuel
{
    /// <summary>
    /// 联机大厅 UI 辅助。把输入框与按钮在 Inspector 中绑定后，
    /// 在按钮的 OnClick 里调用对应公开方法即可。
    /// </summary>
    public sealed class LobbyUI : MonoBehaviour
    {
        public InputField nameInput;
        public InputField codeInput;
        public Text statusText;

        private string Name => nameInput != null && !string.IsNullOrWhiteSpace(nameInput.text)
            ? nameInput.text.Trim()
            : "战士" + Random.Range(100, 999);

        public void CreateRoom()
        {
            NetClient.Instance.Connect(NetClient.Instance.DefaultUrl());
            NetClient.Instance.Send(new CreateMsg { name = Name });
            SetStatus("正在创建房间…");
        }

        public void JoinRoom()
        {
            string code = codeInput != null ? codeInput.text.Trim().ToUpperInvariant() : "";
            if (code.Length != 4) { SetStatus("请输入 4 位房间码"); return; }
            NetClient.Instance.Connect(NetClient.Instance.DefaultUrl());
            NetClient.Instance.Send(new JoinMsg { code = code, name = Name });
            SetStatus("正在加入房间…");
        }

        public void StartGame()
        {
            NetClient.Instance.Send(new SimpleMsg { type = "start" });
        }

        public void Rematch()
        {
            NetClient.Instance.Send(new SimpleMsg { type = "rematch" });
        }

        public void Leave()
        {
            NetClient.Instance.Send(new SimpleMsg { type = "leave" });
            if (GameManager.Instance != null) GameManager.Instance.ResetLocalMatch();
        }

        // 供 NetClient.OnMessage 里在 UI 层展示房间码、状态
        public void ShowStatus(string text) { SetStatus(text); }

        private void SetStatus(string text) { if (statusText != null) statusText.text = text; }
    }
}
