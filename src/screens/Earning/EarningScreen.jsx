import React from "react";
import { View, Text, ScrollView, Image } from "react-native";
import { LineChart, BarChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import EarningsSummary from "../../components/Earning/EarningsSummary";
import TrendIncomeChart from "../../components/Earning/TrendIncomeChart";
import RecentActivity from "../../components/Earning/RecentActivity";
import BookingHistory from "../../components/Earning/BookingStory";

const screenWidth = Dimensions.get("window").width;

export default function EarningScreen() {
  return (
    <View className="flex-1 bg-white">
      <EarningsSummary />
      <ScrollView>
        {/* <TrendIncomeChart /> */}
        <BookingHistory />
      </ScrollView>
    </View>
  );
}
