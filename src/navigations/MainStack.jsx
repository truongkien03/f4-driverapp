import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StackRoutes from "../routes/StackRoute";
// import LoginScreen from "../screens/UserLogin/LoginScreen";
// import CustomerSignupScreen from "../screens/UserRegister/CustomerRegisterScreen";
// import DriverRegistrationWizard from "../screens/UserRegister/DriverRegisterScreen";
import BottomTabDriver from "./BottomTabDriver";
import CCCDUploadScreen from "../screens/DriverRegister/CCCDUploadScreen";
import LicenseInfoScreen from "../screens/DriverRegister/LicenseInfoScreen";
import PersonalInfoScreen from "../screens/DriverRegister/PersonalInfoScreen";
import VehicleInfoScreen from "../screens/DriverRegister/VehicleInfoScreen";
import MapDisplay from "../screens/MapDisplay/MapDisplay";
import TestChatScreen from "../screens/TestChatScreen/TestChatScreen";
const Stack = createNativeStackNavigator();

export default function MainStack() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        contentStyle: { backgroundColor: "white" },
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="DriverRegister"
        component={CCCDUploadScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LicenseInformation"
        component={LicenseInfoScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PersonalInformation"
        component={PersonalInfoScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="VehicleInformation"
        component={VehicleInfoScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="MainTabs"
        component={BottomTabDriver}
        options={{ headerShown: false }}
      />
      {StackRoutes.map((route, index) => (
        <Stack.Screen
          key={index}
          name={route.name}
          component={route.component}
          screenOptions={{
            contentStyle: { backgroundColor: "white" },
          }}
        />
      ))}
      <Stack.Screen
        name="DriverTabs"
        component={BottomTabDriver}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
