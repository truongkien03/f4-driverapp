import "./global.css";
import LoginScreen from "./src/screens/DriverLogin/LoginScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CCCDUploadScreen from "./src/screens/DriverRegister/CCCDUploadScreen";
import LicenseInfoScreen from "./src/screens/DriverRegister/LicenseInfoScreen";
import PersonalInfoScreen from "./src/screens/DriverRegister/PersonalInfoScreen";
import VehicleInfoScreen from "./src/screens/DriverRegister/VehicleInfoScreen";
const Stack = createNativeStackNavigator();

export default AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="DriverRegister" component={CCCDUploadScreen} />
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
    </Stack.Navigator>
  );
};
