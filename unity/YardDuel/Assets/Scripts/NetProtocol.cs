using System;

namespace YardDuel
{
    // JsonUtility 可序列化的协议对象。字段与 Java 服务端 /ws/yardduel 消息保持一致。

    [Serializable]
    public class CreateMsg { public string type = "create"; public string name; public string avatar = "0"; }
    [Serializable]
    public class JoinMsg { public string type = "join"; public string code; public string name; public string avatar = "0"; }
    [Serializable]
    public class SimpleMsg { public string type; }
    [Serializable]
    public class StateMsg
    {
        public string type = "state";
        public float x, y, vx, vy;
        public int facing;
        public bool grounded;
        public string attack;
        public int frame;
        public bool blocking;
        public float meter;
        public int flash, knockdown;
    }
    [Serializable]
    public class HitMsg
    {
        public string type = "hit";
        public int target, dmg;
        public string move;
        public float x, y;
        public bool blocked, perfect;
        public int combo;
        public float meter;
    }

    [Serializable]
    public class ServerMessage
    {
        public string type;
        public string message;
        public string code;
        public int slot;
        public int round;
        public int[] wins;
        public int[] hp;
        public long deadline;
        public int winner;
        public string reason;
        public bool youWin;
        public PlayerInfo[] players;

        // state
        public float x, y, vx, vy;
        public int facing;
        public bool grounded;
        public string attack;
        public int frame;
        public bool blocking;
        public float meter;
        public int flash, knockdown;

        // damage
        public int target, from, dmg, combo;
        public string move;
        public bool blocked, perfect;
    }

    [Serializable]
    public class PlayerInfo
    {
        public int slot;
        public string name;
        public string avatar;
        public bool host;
    }
}
