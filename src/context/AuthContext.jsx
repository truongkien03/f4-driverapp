import React, {
  createContext,
  use,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginAPI, getMyInfo } from "../api/auth/loginAPI";
import { jwtDecode } from "jwt-decode";
import { set } from "lodash";
import { getPartners } from "../api/drivers/getPartners";
import { get } from "../api/instance";
const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateAvailable, setIsUpdateAvailble] = useState(true);
  const [isUpdateBusy, setIsUpdateBusy] = useState(false);
  const [listPartners, setListPartners] = useState([]);
  function hasRoleUser(scopeString) {
    if (typeof scopeString !== "string") return false;

    const roles = scopeString.trim().split(/\s+/);
    return roles.includes("ROLE_USER");
  }
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        const storedToken = await AsyncStorage.getItem("token");
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }
      } catch (error) {
        console.error("Error loading auth data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadStoredAuth();
  }, []);

  const login = async (data) => {
    try {
      const returnedToken = await loginAPI(data);
      if (!returnedToken) {
        throw new Error("Token is invalid or missing");
      }
      const driverInfo = await getMyInfo(returnedToken);
      const decoded = jwtDecode(returnedToken);

      const driverID = decoded.sub;
      setToken(returnedToken);
      setUser(driverInfo.result);
      await getListPartner(driverID, returnedToken);
      await AsyncStorage.setItem("driver", JSON.stringify(driverInfo.result));
      await AsyncStorage.setItem("driverID", driverID);
      await AsyncStorage.setItem("token", returnedToken);
    } catch (error) {
      throw new Error("Login failed");
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem("user");
      await AsyncStorage.removeItem("token");
    } catch (error) {}
  };

  const getListPartner = async (id, token) => {
    try {
      const data = await getPartners(id, token);
      setListPartners(data.result);
    } catch (error) {}
  };
  return (
    <AuthContext.Provider
      value={{
        setUser,
        user,
        token,
        isLoading,
        login,
        logout,
        isUpdateAvailable,
        setIsUpdateAvailble,
        isUpdateBusy,
        setIsUpdateBusy,
        listPartners,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
