import "./global.css";
import { NavigationContainer } from "@react-navigation/native";
import MainStack from "./src/navigations/MainStack";
import { useColor } from "./src/context/ColorContext";
import { useAuth } from "./src/context/AuthContext";
import { ActivityIndicator, SafeAreaView, View, Text } from "react-native";
import { useFonts } from "expo-font";
import { use, useEffect } from "react";
import AuthStack from "./AuthStack";
import useDriverLocation from "./src/hooks/useDriverLocation"; // <-- đã import rồi
import { SocketProvider } from "./src/context/SocketContext";
import useUpdateToBusy from "./src/hooks/useUpdateBusy";

export default RootApp = () => {
  const [fontLoaded] = useFonts({
    "facebook-sans": require("./assets/fonts/FacebookSansRegular.ttf"),
    "facebook-sans-bold": require("./assets/fonts/FacebookSansBold.ttf"),
  });
  const { user, isLoading, isUpdateAvailable, isUpdateBusy } = useAuth();
  const { statusBarColor } = useColor();

  useDriverLocation(true);
  useEffect(() => {
    if (fontLoaded) {
      Text.defaultProps = Text.defaultProps || {};
      Text.defaultProps.style = { fontFamily: "facebook-sans" };
    }
  }, [fontLoaded]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: statusBarColor }}>
      <SocketProvider driverId={user?.driverId}>
        <NavigationContainer>
          {user ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
      </SocketProvider>
    </SafeAreaView>
  );
};
