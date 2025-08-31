import instance from "../instance";
import { saveToken } from "../DriverInfo/authToken";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const loginAPI = async ({ phone, password }) => {
  try {
    const response = await instance.post("/auth/driver", {
      phone,
      password,
    });
    const token = response.data.result.jwt;
    return response.data.result.jwt;
  } catch (error) {
    console.log(error);
  }
};

export const getMyInfo = async (token) => {
  const response = await instance.get("/driver/info", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
