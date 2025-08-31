import AsyncStorage from "@react-native-async-storage/async-storage";
import instance from "../instance";
import { getToken } from "./authToken";

export const getVehicleDetail = async () => {
  const token = await AsyncStorage.getItem("token");
  const id = await AsyncStorage.getItem("driverID");
  console.log(id);
  const response = await instance.get(`/driver/VehicleDetailInfo/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.result;
};
