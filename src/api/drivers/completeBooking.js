import { useAuth } from "../../context/AuthContext";
import instance from "../instance";

export const completeBooking = async ({
  driverId,
  bookingId,
  price,
  token,
}) => {
  try {
    const response = await instance.post(
      "/booking/complete",
      { driverId, bookingId, price },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.log(error);
  }
};
