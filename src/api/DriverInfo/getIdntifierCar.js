import instance from "../instance";
import { getToken } from "./authToken";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const getIdntifierCar = async () => {
  const token = await AsyncStorage.getItem("token");
  const id = await AsyncStorage.getItem("driverID");
  console.log(id);
  const response = await instance.get(`/driver/IdentifierCarInfo/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.result;
};
