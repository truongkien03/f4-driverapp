import { useAuth } from "../../context/AuthContext";
import instance from "../instance";

export const updateStatusToBusy = async ({
  driverId,
  latitude,
  longitude,
  token,
}) => {
  try {
    console.log("busy");
    const response = await instance.post(
      "/location/busy",
      { driverId, latitude, longitude },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.log("Lỗi cập nhật vị trí:", error.message);
  }
};
