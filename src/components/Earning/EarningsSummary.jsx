import React, { useCallback, useEffect } from "react";
import { View, Text } from "react-native";
import { useColor } from "../../context/ColorContext";
import { useFocusEffect } from "@react-navigation/native";
import { getBookingHistory } from "../../api/drivers/getBookingHistory";
import { useAuth } from "../../context/AuthContext";
import { useBooking } from "../../context/BookingProvider";
export default function EarningsSummary() {
  const { setStatusBarColor } = useColor();
  const { bookingHistory, getHistoryBooking, totalEarnings } = useBooking();
  useFocusEffect(
    useCallback(() => {
      setStatusBarColor("#22c55e");

      return () => {
        setStatusBarColor("");
      };
    }, [])
  );
  useEffect(() => {
    getHistoryBooking();
  }, []);

  return (
    <View className="mb-4">
      <View className="py-4 bg-green-500 flex-row items-center justify-between">
        <Text
          style={{ fontFamily: "facebook-sans-bold" }}
          className="text-3xl text-white ml-4"
        >
          Thu nhập
        </Text>
      </View>
      <View className="flex-row justify-between mt-4 px-4">
        <View>
          <Text className="text-sm text-gray-500">Tổng thu nhập</Text>
          <Text className="text-xl font-semibold text-black">
            {totalEarnings
              .toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND",
                minimumFractionDigits: 0,
              })
              .replace("₫", "Đ")}
          </Text>
        </View>
        <View>
          <Text className="text-sm text-gray-500">Tổng đơn</Text>
          <Text className="text-xl font-semibold text-black">
            {bookingHistory.length}
          </Text>
        </View>
      </View>
    </View>
  );
}
