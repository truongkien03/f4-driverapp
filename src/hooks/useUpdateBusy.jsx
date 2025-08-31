import { useEffect } from "react";
import axios from "axios";
import * as Location from "expo-location";
import { useAuth } from "../context/AuthContext";
import instance from "../api/instance";
import { updateLocation } from "../api/drivers/updateLocation";
import { updateStatusToBusy } from "../api/drivers/updateStatusToBusy";
const useUpdateToBusy = (isTracking) => {
  const { user, token } = useAuth();
  useEffect(() => {
    if (!user?.driverId) return;
    if (!isTracking) return; // nếu tắt tracking thì không chạy

    const interval = setInterval(async () => {
      try {
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;
        await updateLocation({
          driverId: user.driverId,
          latitude,
          longitude,
          token,
        });
      } catch (err) {
        console.warn("Lỗi khi cập nhật vị trí", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user?.driverId, isTracking]);
};

export default useUpdateToBusy;
