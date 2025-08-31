import AsyncStorage from "@react-native-async-storage/async-storage";
import instance from "../instance";

export const updateLicenseData = async (licenseCarId, licenseData) => {
  const token = await AsyncStorage.getItem("token");
  const id = await AsyncStorage.getItem("driverID");
  console.log ("token", token);
  console.log(" Gửi licenseCarId:", licenseCarId);
  console.log(" Gửi licenseData:", licenseData);
  const response = await instance.put(
    `/driver/update-license-car/${id}/${licenseCarId}`,
    licenseData,
    {
      headers: {
    'Authorization': `Bearer ${token}`, 
      },
    timeout: 20000, 
    }
  );
  return response.data.result;
};
