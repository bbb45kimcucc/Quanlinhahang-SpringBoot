import { useEffect, useRef, useState, useCallback } from "react";
import SockJS from "sockjs-client";
import Stomp from "stompjs";
import { SOCKET_URL } from "../api/api";

export const useWebSocket = (tableId) => {
  const stompClient = useRef(null);
  const [lastMessage, setLastMessage] = useState(null);

  const connect = useCallback(() => {
    const socket = new SockJS(SOCKET_URL);
    const client = Stomp.over(socket);
    client.debug = null;

    client.connect({}, () => {
      console.log("✅ Socket connected!");
      stompClient.current = client;

      // Kênh này LUÔN LUÔN phải nghe để nhận lệnh mở bàn từ Staff
      client.subscribe("/topic/table-updates", (msg) => {
        const data = JSON.parse(msg.body);
        console.log("📥 [Topic: table-updates] Nhận tin:", data);
        setLastMessage(data);
      });

      // Nếu đã có bàn hoặc là kênh PUBLIC thì nghe thêm các kênh thông tin đơn hàng
      if (tableId) {
        client.subscribe(`/topic/table/${tableId}`, (msg) => {
          setLastMessage(JSON.parse(msg.body));
        });

        // Đảm bảo kênh này cũng được lắng nghe
        client.subscribe("/topic/cart-updates", (msg) => {
          setLastMessage(JSON.parse(msg.body));
        });
      }
    });
  }, [tableId]);

  useEffect(() => {
    connect();
    return () => stompClient.current?.disconnect();
  }, [connect]);

  const sendMessage = (destination, body) => {
    stompClient.current?.send(destination, {}, JSON.stringify(body));
  };

  return { lastMessage, sendMessage };
};
