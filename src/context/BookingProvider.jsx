import { drop } from "lodash";
import React, {
  createContext,
  useState,
  useContext,
  use,
  useEffect,
} from "react";
import { useAuth } from "./AuthContext";
import { getBookingHistory } from "../api/drivers/getBookingHistory";

// BookingContext sẽ lưu trữ:
// - Giá tiền
// - Thông tin khách hàng (họ tên, ảnh)
// - Địa chỉ đón/trả
// - Tọa độ lat/lng cho cả pickup/dropoff

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [price, setPrice] = useState();
  const { user } = useAuth();
  const [fullName, setFullName] = useState();
  const [dropOffAddress, setDropOffAddress] = useState();
  const [pickUpAddress, setPickUpAddress] = useState();
  const [pickUpLat, setPickUpLat] = useState();
  const [pickUpLng, setPickUpLng] = useState();
  const [dropOffLat, setDropOffLat] = useState();
  const [dropOffLng, setDropOffLng] = useState();
  const [note, setNote] = useState();
  const [hasBooking, setHasBooking] = useState(false);
  const [bookingID, setBookingID] = useState();
  const [isAccepted, setIsAccepted] = useState(false);
  const [bookingHistory, setBookingHistory] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const clearBooking = () => {
    setPrice(null);
    setFullName(null);
    setDropOffAddress(null);
    setPickUpAddress(null);
    setPickUpLat(null);
    setPickUpLng(null);
    setDropOffLat(null);
    setDropOffLng(null);
    setNote(0);
    setHasBooking(false);
    setIsAccepted(false);
  };
  function calculateTodayTotalPrice(bookings) {
    const today = new Date();
    const todayDay = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();

    const total = bookings.reduce((sum, booking) => {
      if (!booking.createdDate || !booking.price) return sum;

      const createdDate = new Date(booking.createdDate);
      const isSameDay =
        createdDate.getDate() === todayDay &&
        createdDate.getMonth() === todayMonth &&
        createdDate.getFullYear() === todayYear;

      return isSameDay ? sum + booking.price : sum;
    }, 0);

    setTodayEarnings(total);
  }

  const getHistoryBooking = async () => {
    const data = await getBookingHistory(user.driverId);
    setBookingHistory(data);
    calculateTodayTotalPrice(data);
    const total = data.reduce((sum, booking) => {
      if (!booking.createdDate || !booking.price) return sum;

      return sum + booking.price;
    }, 0);
    setTotalEarnings(total);
  };

  return (
    <BookingContext.Provider
      value={{
        price,
        setPrice,
        fullName,
        setFullName,
        dropOffAddress,
        setDropOffAddress,
        pickUpAddress,
        setPickUpAddress,
        pickUpLat,
        setPickUpLat,
        pickUpLng,
        setPickUpLng,
        dropOffLat,
        setDropOffLat,
        dropOffLng,
        setDropOffLng,
        clearBooking,
        hasBooking,
        setHasBooking,
        note,
        setNote,
        bookingID,
        setBookingID,
        isAccepted,
        setIsAccepted,
        getHistoryBooking,
        bookingHistory,
        totalEarnings,
        setTotalEarnings,
        todayEarnings,
        setTodayEarnings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};
export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return context;
};
