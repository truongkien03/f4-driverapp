// hooks/useDriverSocket.js
import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useBooking } from "../context/BookingProvider";

export const useDriverSocket = (driverId) => {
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

  const stompClientRef = useRef(null);

  const acceptBooking = (driverId, bookingId) => {
    const client = stompClientRef.current;
    if (client && client.connected) {
      client.send(
        "/app/accept",
        {},
        JSON.stringify({
          bookingId,
          driverId,
        })
      );
      console.log("Gửi accept booking:", { bookingId, driverId });
    } else {
      console.warn("STOMP client chưa kết nối.");
    }
  };

  useEffect(() => {
    if (!driverId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://192.168.1.46:8080/ws"),
      connectHeaders: {},
      debug: (msg) => console.log("STOMP: ", msg),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClientRef.current = client;

    client.onConnect = () => {
      console.log("✅ WebSocket connected");
      client.subscribe(`/topic/drivers${driverId}`, (message) => {
        if (message.body) {
          try {
            const data = JSON.parse(message.body);
            console.log("📦 Received booking data:", data);

            // Set context values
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
    };

    client.onWebSocketError = (error) => {
      console.error("❌ WebSocket error:", error);
    };

    client.activate();

    return () => {
      client.deactivate();
      console.log("🛑 WebSocket disconnected");
    };
  }, [driverId]);

  return { acceptBooking };
};
