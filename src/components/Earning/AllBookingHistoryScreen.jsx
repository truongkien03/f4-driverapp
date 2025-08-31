import React, { useMemo } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { EllipsisVerticalIcon } from "react-native-heroicons/outline";
import { useBooking } from "../../context/BookingProvider";

const BookingCard = ({ item }) => {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate("HistoryDetailScreen", { booking: item })
      }
      className="flex-row items-center bg-white rounded-xl p-3 mb-3 shadow-sm border border-gray-200"
    >
      <Image
        source={{
          uri: "https://cdn-icons-png.flaticon.com/512/9131/9131529.png",
        }}
        className="w-16 h-16 rounded-lg mr-3"
        resizeMode="cover"
      />
      <View className="flex-1">
        <Text className="font-semibold text-base text-black">
          {item.user || "Chưa có tài xế"}
        </Text>
        <Text className="text-gray-600 text-sm">{item.price} đ</Text>
        <Text className="text-green-500 text-sm mt-1">Hoàn tất</Text>
      </View>
      <TouchableOpacity className="p-2">
        <EllipsisVerticalIcon size={20} color="gray" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default function AllBookingHistoryScreen() {
  const { bookingHistory } = useBooking();

  function formatDateTime(input) {
    const date = new Date(input);
    if (isNaN(date)) return "Invalid Date";
    const pad = (n) => n.toString().padStart(2, "0");
    return `${pad(date.getDate())}/${pad(
      date.getMonth() + 1
    )}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  const sortedBookings = useMemo(() => {
    return [...bookingHistory]
      .filter((b) => b.createdDate)
      .sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
  }, [bookingHistory]);

  return (
    <View className="flex-1 bg-white">
      <Text className="text-lg font-semibold text-gray-800 p-4">
        Tất cả đơn đã đặt
      </Text>
      <ScrollView className="flex-1 px-4">
        {sortedBookings.map((item, index) => (
          <View key={index} className="mb-4">
            <Text className="text-sm text-gray-500 mb-1">
              Ngày tạo: {formatDateTime(item.createdDate)}
            </Text>
            <BookingCard item={item} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
