import { View, Text, TouchableOpacity } from "react-native";
import { useState, useEffect, useRef } from "react";
import {
  HomeIcon,
  MapPinIcon,
  UserCircleIcon,
} from "react-native-heroicons/solid";
import { useBooking } from "../../context/BookingProvider";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { completeBooking } from "../../api/drivers/completeBooking";
import { isReject } from "../../api/drivers/isReject";
import { useNavigation } from "@react-navigation/native";

export default function OrderCard() {
  const [timer, setTimer] = useState(15);
  const intervalRef = useRef(null);
  const { user, token } = useAuth();
  const { acceptBooking } = useSocket();
  const navigation = useNavigation();
  const { getHistoryBooking } = useBooking();
  const [expired, setExpired] = useState(false);
  const {
    fullName,
    dropOffAddress,
    pickUpAddress,
    note,
    price,
    hasBooking,
    clearBooking,
    bookingID,
    setIsAccepted,
    isAccepted,
  } = useBooking();

  useEffect(() => {
    if (hasBooking) {
      setTimer(15);
      setIsAccepted(false);
      setExpired(false);
    }
  }, [hasBooking]);

  useEffect(() => {
    if (!hasBooking || isAccepted || timer <= 0) return;

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [hasBooking, isAccepted]);
  useEffect(() => {
    if (timer <= 0 && hasBooking && !isAccepted) {
      setExpired(true);
      clearBooking();
    }
  }, [timer]);
  useEffect(() => {
    if (isAccepted && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [isAccepted]);

  if (!hasBooking) return null;

  const handleCompleteBooking = async () => {
    try {
      await completeBooking({
        bookingId: bookingID,
        token: token,
        driverId: user.driverId,
        price: price,
      });
      clearBooking();
      getHistoryBooking();
    } catch (error) {}
  };
  return (
    <View className="bg-white rounded-2xl shadow-lg p-4 mt-10">
      <Text className="text-gray-500 text-3xl font-medium mb-2">Đơn mới</Text>

      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-yellow-500 text-2xl font-bold">
          {price?.toFixed(2) || 0}đ
        </Text>
      </View>

      <View className="flex-row items-center justify-start">
        <UserCircleIcon size={50} />
        <View className="ml-5">
          <Text className="text-sm text-gray-500">Khách hàng</Text>
          <Text className="text-base font-semibold text-gray-800">
            Lê Văn Minh Toàn
          </Text>
        </View>
      </View>

      {note ? (
        <Text className="text-sm text-gray-500 my-2">
          Ghi chú: Không có gì chú thêm
        </Text>
      ) : null}

      <View className="border-t border-gray-200 pt-4">
        <View className="flex-row items-start mb-4">
          <MapPinIcon size={20} className="text-green-500 mt-1" />
          <View className="ml-2 flex-1">
            <Text className="font-semibold text-gray-800">Điểm đón</Text>
            <Text className="text-gray-500 text-sm">{pickUpAddress}</Text>
          </View>
        </View>

        <View className="flex-row items-start">
          <HomeIcon size={20} className="text-blue-500 mt-1" />
          <View className="ml-2 flex-1">
            <Text className="font-semibold text-gray-800">Điểm trả</Text>
            <Text className="text-gray-500 text-sm">{dropOffAddress}</Text>
          </View>
        </View>
      </View>

      {isAccepted ? (
        <TouchableOpacity
          onPress={() => handleCompleteBooking()}
          className="bg-green-500 mt-6 py-3 rounded-xl"
        >
          <Text className="text-white text-center font-semibold text-base">
            Hoàn thành đơn
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          className="bg-green-600 mt-6 py-3 rounded-xl"
          onPress={async () => {
            const reject = await isReject(bookingID);
            if (!reject) {
              setIsAccepted(true);
              acceptBooking(bookingID);
            } else {
              alert("Người dùng đã hủy cuốc xe");
              clearBooking();
              navigation.navigate("Home");
            }
          }}
        >
          <Text className="text-white text-center font-semibold text-base">
            Nhận đơn ({timer}s)
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
