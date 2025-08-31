import { useAuth } from "../../context/AuthContext";
import instance from "../instance";

export const isReject = async (bookingId) => {
  try {
    const response = await instance.get(`/booking/${bookingId}/is-rejected`);
    return response.data.result;
  } catch (error) {
    console.log(error);
  }
};
