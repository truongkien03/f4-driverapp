import AsyncStorage from "@react-native-async-storage/async-storage";
import instance from "../instance";
import { getToken } from "./authToken";

export const getLicenseCar = async () => {
  const token = await AsyncStorage.getItem("token");
  console.log("Gửi token:", token);
  const id = await AsyncStorage.getItem("driverID");
  console.log(id);
  const response = await instance.get(`/driver/LicenseCarInfo/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log(response.data.result);
  return response.data.result;
};
