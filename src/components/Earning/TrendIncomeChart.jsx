import React, { useState } from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { BarChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function TrendIncomeChart() {
  const [mode, setMode] = useState("week");

  const data = {
    week: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [{ data: [20, 40, 60, 80, 50, 30, 30] }],
    },
    month: {
      labels: ["W1", "W2", "W3", "W4"],
      datasets: [{ data: [150, 180, 120, 200] }],
    },
  };

  return (
    <View className="rounded-2xl my-4 px-4">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-lg font-semibold text-gray-800">
          Thu nhập gần đây
        </Text>
        <View className="flex-row bg-white rounded-xl px-1">
          <TouchableOpacity
            onPress={() => setMode("week")}
            className={`px-3 py-1 rounded-xl ${
              mode === "week" ? "bg-green-300" : ""
            }`}
          >
            <Text
              className={`text-sm ${
                mode === "week" ? "text-white" : "text-gray-600"
              }`}
            >
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode("month")}
            className={`px-3 py-1 rounded-xl ${
              mode === "month" ? "bg-green-300" : ""
            }`}
          >
            <Text
              className={`text-sm ${
                mode === "month" ? "text-white" : "text-gray-600"
              }`}
            >
              Month
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Chart */}
      <View style={{ marginLeft: -30 }}>
        <BarChart
          data={data[mode]}
          width={screenWidth - 32 + 10}
          height={220}
          yAxisLabel="$"
          yAxisLabelWidth={50}
          fromZero={true}
          chartConfig={{
            backgroundColor: "#ffffff",
            backgroundGradientFrom: "#ffffff",
            backgroundGradientTo: "#ffffff",
            decimalPlaces: 0,
            color: () => "#34d399",
            labelColor: () => "#6b7280",
            propsForBackgroundLines: { stroke: "#e5e7eb" },
          }}
          withInnerLines={true}
          style={{ borderRadius: 16, marginLeft: 0 }}
        />
      </View>
    </View>
  );
}
