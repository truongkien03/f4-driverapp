import { Text } from "react-native";
import {
  HomeIcon as HomeSolid,
  UserCircleIcon as UserSolid,
  ChatBubbleLeftRightIcon as ChatSolid,
  CurrencyDollarIcon as DollarSolid,
} from "react-native-heroicons/solid";

import {
  HomeIcon as HomeOutline,
  UserCircleIcon as UserOutline,
  Bars3Icon as MenuOutline,
  ChatBubbleLeftRightIcon as ChatOutline,
  CurrencyDollarIcon as DollarOutline,
} from "react-native-heroicons/outline";

import HomeScreen from "../screens/HomeScreen/HomeScreen";
import ProfileDriverScreen from "../screens/ProfileDriver/DriverProfile/ProfileDriverScreen";
import DriverSideBarScreen from "../screens/ProfileDriver/DriverProfile/DriverSideBarScreen";
import ChatListScreen from "../screens/Chat/ChatListScreen";
import EarningsScreen from "../screens/Earning/EarningScreen";
import PartnerListScreen from "../screens/Chat/PartnerListScreen";

const TabRoutesDriver = [
  {
    name: "Home",
    component: HomeScreen,
    options: {
      tabBarLabel: "Home",
      tabBarIcon: ({ color, size, focused }) =>
        focused ? (
          <HomeSolid color={color} size={22} />
        ) : (
          <HomeOutline color={color} size={22} strokeWidth={2.2} />
        ),
    },
  },

  {
    name: "Thu nhập",
    component: EarningsScreen,
    options: {
      tabBarLabel: "Thu nhập",
      tabBarIcon: ({ color, size, focused }) =>
        focused ? (
          <DollarSolid color={color} size={22} />
        ) : (
          <DollarOutline color={color} size={22} strokeWidth={2.2} />
        ),
    },
  },
  {
    name: "Message",
    component: PartnerListScreen,
    options: {
      tabBarLabel: "Tin nhắn",
      tabBarIcon: ({ color, size, focused }) =>
        focused ? (
          <ChatSolid color={color} size={22} />
        ) : (
          <ChatOutline color={color} size={22} strokeWidth={2.2} />
        ),
    },
  },
  {
    name: "DriverSideBarScreen",
    component: DriverSideBarScreen,
    options: {
      tabBarLabel: "Hồ sơ",
      tabBarIcon: ({ color, size, focused }) =>
        focused ? (
          <UserSolid color={color} size={22} />
        ) : (
          <UserOutline color={color} size={22} strokeWidth={2.2} />
        ),
    },
  },
];

export default TabRoutesDriver;
