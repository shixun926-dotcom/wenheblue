mergeInto(LibraryManager.library, {
  YD_Connect: function (urlPtr, objNamePtr, cbOpenPtr, cbMsgPtr, cbClosePtr) {
    var url = UTF8ToString(urlPtr);
    var objName = UTF8ToString(objNamePtr);
    var cbOpen = UTF8ToString(cbOpenPtr);
    var cbMsg = UTF8ToString(cbMsgPtr);
    var cbClose = UTF8ToString(cbClosePtr);
    if (window.__ydSocket) { try { window.__ydSocket.close(); } catch (e) {} }
    var ws = new WebSocket(url);
    window.__ydSocket = ws;
    ws.onopen = function () { SendMessage(objName, cbOpen); };
    ws.onmessage = function (e) { SendMessage(objName, cbMsg, e.data); };
    ws.onclose = function () { SendMessage(objName, cbClose); };
    ws.onerror = function () { SendMessage(objName, cbClose); };
  },
  YD_Send: function (msgPtr) {
    var s = UTF8ToString(msgPtr);
    if (window.__ydSocket && window.__ydSocket.readyState === 1) {
      window.__ydSocket.send(s);
    }
  },
  YD_Close: function () {
    if (window.__ydSocket) { try { window.__ydSocket.close(); } catch (e) {} window.__ydSocket = null; }
  }
});
