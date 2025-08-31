import AsyncStorage from "@react-native-async-storage/async-storage";
import instance from "../instance";
import { getToken } from "./authToken";

export const updatePersonalData = async (personalData) => {
  console.log ("token", token);
  console.log("personalData:", personalData);
  const token = await AsyncStorage.getItem("token");
  const id = await AsyncStorage.getItem("driverID");
  const response = await instance.put(`/driver/update-cccd/${id}`,personalData,
    {
      headers: {
    'Authorization': `Bearer ${token}`, 
      },
      timeout: 20000,
    }
    
  );
  return response.data.result;
};
