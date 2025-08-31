import { useAuth } from "../../context/AuthContext";
import instance from "../instance";

export const updateLocation = async ({
  driverId,
  latitude,
  longitude,
  token,
}) => {
  try {
    console.log("Cập nhật vị trí availble:");
    const response = await instance.post(
      "/location/update",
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
