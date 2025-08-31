import React from "react";
import { View, Text } from "react-native";

export default function RecentActivity() {
  return (
    <View className="mb-4 px-4">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-lg font-semibold text-gray-800">
          Lịch sử hoạt động
        </Text>
        <Text className="text-sm text-yellow-500">Show More</Text>
      </View>

      {/* Activity Item 1 */}
      <View className="flex-row justify-between items-center bg-gray-50 p-3 rounded-xl mb-2">
        <View className="flex-row items-center space-x-3">
          <View className="w-10 h-10 rounded-full bg-green-100 justify-center items-center">
            <Text className="text-green-600 font-bold">🍽</Text>
          </View>
          <View>
            <Text className="text-sm font-medium text-gray-900">
              Resto Padang Gahar
            </Text>
            <Text className="text-xs text-gray-500">35 min ago</Text>
          </View>
        </View>
        <Text className="text-sm font-semibold text-black">$22</Text>
      </View>

      {/* Activity Item 2 */}
      <View className="flex-row justify-between items-center bg-gray-50 p-3 rounded-xl">
        <View className="flex-row items-center space-x-3">
          <View className="w-10 h-10 rounded-full bg-blue-100 justify-center items-center">
            <Text className="text-blue-600 font-bold">💰</Text>
          </View>
          <View>
            <Text className="text-sm font-medium text-gray-900">Tips</Text>
            <Text className="text-xs text-gray-500">10 min ago</Text>
          </View>
        </View>
        <Text className="text-sm font-semibold text-black">$5</Text>
      </View>
    </View>
  );
}
