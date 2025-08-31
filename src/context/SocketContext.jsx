// context/SocketProvider.js
import React, {
  createContext,
  useContext,
  useRef,
  useEffect,
  useState,
} from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useBooking } from "./BookingProvider";

const SocketContext = createContext();

export const SocketProvider = ({ driverId, children }) => {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailble] = useState(true);
  const [messages, setMessages] = useState([]);
  const {
    setPrice,
    setFullName,
    setDropOffAddress,
    setPickUpAddress,
    setPickUpLat,
    setPickUpLng,
    setDropOffLat,
    setDropOffLng,
    setNote,
    setHasBooking,
    setBookingID,
  } = useBooking();

  useEffect(() => {
    if (!driverId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://192.168.16.184:8080/ws"),
      connectHeaders: {},
      debug: (msg) => console.log("STOMP: ", msg),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    clientRef.current = client;

    client.onConnect = () => {
      console.log("✅ WebSocket connected");
      setConnected(true);
      client.subscribe(`/topic/drivers${driverId}`, (message) => {
        if (message.body) {
          try {
            const data = JSON.parse(message.body);
            setPrice(data.price);
            setFullName(data.fullName);
            setPickUpAddress(data.pickupAddress);
            setDropOffAddress(data.dropOffAddress);
            setPickUpLat(data.pickupLatitude);
            setPickUpLng(data.pickupLongitude);
            setDropOffLat(data.dropoffLatitude);
            setDropOffLng(data.dropoffLongitude);
            setNote(data.descriptionNotes || "Không có ghi chú thêm");
            setHasBooking(true);
            setBookingID(data.bookingId);
          } catch (err) {
            console.error("❌ Error parsing message:", err);
          }
        }
      });

      client.subscribe(`/user/${driverId}/queue/messages`, (payload) => {
        const receivedMessage = JSON.parse(payload.body);
        if (!receivedMessage.timestamp) {
          receivedMessage.timestamp = new Date().toISOString();
        }
        console.log("💬 Received private message:", receivedMessage);
        setMessages((prev) => [...prev, receivedMessage]);
        // onMessageReceived(receivedMessage);
      });
    };

    client.onStompError = (frame) => {
      console.error("STOMP error:", frame.headers["message"]);
      setConnected(false);
    };

    client.onWebSocketError = (error) => {
      console.error("WebSocket error:", error);
      setConnected(false);
    };

    client.onDisconnect = () => {
      console.log("WebSocket disconnected");
      setConnected(false);
    };

    client.activate();

    return () => {
      client.deactivate();
      console.log("WebSocket disconnected");
    };
  }, [driverId]);

  const acceptBooking = (bookingId) => {
    const client = clientRef.current;
    if (client && client.connected) {
      try {
        client.publish({
          destination: "/app/accept",
          body: JSON.stringify({ bookingId, driverId }),
        });
        console.log("✅ Sent accept booking:", { bookingId, driverId });
        sendMessage(
          "742feaf0-a374-410c-823c-dab7ad0e32d8",
          "Xin chào tôi là Toàn, tôi đang trên đường đến đón bạn"
        );
      } catch (err) {
        console.error("❌ Error sending accept booking:", err);
      }
    } else {
      console.warn("❌ Cannot send, WebSocket not connected.");
    }
  };
  const sendMessage = (receiverId, content) => {
    if (!clientRef.current || !clientRef.current.connected) {
      console.warn("⚠️ WebSocket is not connected");
      return;
    }

    const message = {
      senderId: driverId,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
    };
    clientRef.current.publish({
      destination: "/app/chat",
      body: JSON.stringify(message),
    });
    setMessages((prev) => [...prev, message]);
  };

  return (
    <SocketContext.Provider
      value={{
        acceptBooking,
        connected,
        isUpdateAvailable,
        setIsUpdateAvailble,
        sendMessage,
        messages,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
