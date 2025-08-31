import { useAuth } from "../../context/AuthContext";
import instance from "../instance";

export const acceptBooking = async ({ driverId, bookingId, token }) => {
  try {
    const response = await instance.post(
      "/booking/accept",
      { driverId, bookingId },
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
