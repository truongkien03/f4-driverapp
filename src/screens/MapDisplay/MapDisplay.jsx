import React, { use, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Switch,
  Animated,
  Easing,
  PanResponder,
  Dimensions,
  StatusBar,
  ScrollView,
} from "react-native";
import MapView, { Polyline, Marker } from "react-native-maps";
import * as Location from "expo-location";
import axios from "axios";
import {
  MapIcon,
  PaperAirplaneIcon,
  PhoneIcon,
  PowerIcon,
  StarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "react-native-heroicons/solid";
import { useNavigation, useRoute } from "@react-navigation/native";
import RecentAddress from "../../components/Transport/RecentAddress/RecentAddress";
import { pick } from "lodash";
import OrderCard from "../../components/Order/OrderCard";
import { CurrencyDollarIcon, ClockIcon } from "react-native-heroicons/outline";
import { useBooking } from "../../context/BookingProvider";
import { useAuth } from "../../context/AuthContext";
import { useDriverSocket } from "../../hooks/useDriverSocket";
const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Mock data for orders
const mockOrders = [
  {
    id: "1",
    time: "14:30",
    pickup: "123 Nguyễn Huệ, Q1",
    dropoff: "456 Lê Lợi, Q3",
    amount: 45500,
    distance: "3.2 km",
    status: "completed",
  },
  {
    id: "2",
    time: "13:15",
    pickup: "789 Trần Hưng Đạo, Q5",
    dropoff: "321 Võ Văn Tần, Q3",
    amount: 38000,
    distance: "2.8 km",
    status: "completed",
  },
  {
    id: "3",
    time: "12:00",
    pickup: "555 Hai Bà Trưng, Q1",
    dropoff: "777 Cách Mạng Tháng 8, Q10",
    amount: 52000,
    distance: "4.1 km",
    status: "completed",
  },
  {
    id: "4",
    time: "10:45",
    pickup: "999 Điện Biên Phủ, Q3",
    dropoff: "111 Nguyễn Thị Minh Khai, Q1",
    amount: 425000,
    distance: "3.5 km",
    status: "completed",
  },
  {
    id: "5",
    time: "09:20",
    pickup: "222 Pasteur, Q1",
    dropoff: "888 Cộng Hòa, Tân Bình",
    amount: 67500,
    distance: "5.8 km",
    status: "completed",
  },
];
export default function MapDisplay() {
  const mapRef = useRef(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [route, setRoute] = useState(null);
  const [marker, setMarker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [pickedInfo, setPickedInfo] = useState("");
  const [earnings, setEarnings] = useState(0); // fix cứng thu nhập
  const [rating, setRating] = useState(5.0); // fix cứng đánh giá 4.8 sao
  const [showOrdersDropdown, setShowOrdersDropdown] = useState(false);
  const dropdownAnimation = useRef(new Animated.Value(0)).current;
  const { hasBooking, dropOffLng, dropOffLat, isAccepted } = useBooking();
  const navigation = useNavigation();
  const _route = useRoute();
  const panX = useState(new Animated.Value(0))[0];
  const SLIDER_WIDTH = SCREEN_WIDTH - 70;
  const THUMB_SIZE = 45;
  const THUMB_PADDING = 10;
  const THUMB_LIMIT = SLIDER_WIDTH - THUMB_SIZE - THUMB_PADDING * 2;
  const MIN_SWIPE_DISTANCE = 30;
  const startXRef = useRef(0);
  const { user } = useAuth();
  const [curCoord, setCurCoord] = useState();
  const { todayEarnings, getHistoryBooking } = useBooking();
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 5;
      },

      onPanResponderGrant: () => {
        startXRef.current = isOnline ? THUMB_LIMIT : 0;
      },

      onPanResponderMove: (_, gesture) => {
        let dx = startXRef.current + gesture.dx;
        dx = Math.max(0, Math.min(dx, THUMB_LIMIT));
        panX.setValue(dx);
      },

      onPanResponderRelease: (_, gesture) => {
        panX.stopAnimation((currentValue) => {
          const clampedX = Math.max(0, Math.min(currentValue, THUMB_LIMIT));
          const shouldOnline = clampedX > THUMB_LIMIT / 2;

          const targetValue = shouldOnline ? THUMB_LIMIT : 0;
          const distance = Math.abs(currentValue - targetValue);

          if (distance < 2) {
            // Đỡ giật hơn, giữ nguyên vị trí
            setIsOnline(shouldOnline);
            return;
          }

          Animated.timing(panX, {
            toValue: targetValue,
            duration: 250,
            easing: Easing.out(Easing.quad),
            useNativeDriver: false,
          }).start(() => setIsOnline(shouldOnline));
        });
      },
    })
  ).current;

  useEffect(() => {
    Animated.timing(panX, {
      toValue: isOnline ? THUMB_LIMIT : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isOnline]);
  // const { lat, lng } = _route.params;
  // const { navType } = _route.params;
  const [distance, setDistance] = useState(0);

  const toggleOrdersDropdown = () => {
    const toValue = showOrdersDropdown ? 0 : 1;
    setShowOrdersDropdown(!showOrdersDropdown);

    Animated.timing(dropdownAnimation, {
      toValue,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    if (isAccepted) {
      fetchRoute(curCoord, [dropOffLat, dropOffLat]);
    } else setRoute(null);
  }, [isAccepted]);

  const fetchRoute = async (start, end) => {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
    try {
      setLoading(true);
      const response = await axios.get(osrmUrl);
      const routeData = response.data.routes[0];
      setRoute(routeData.geometry.coordinates);
    } catch (error) {
      setError("Failed to fetch route");
    } finally {
      setLoading(false);
    }
  };
  function toRad(degrees) {
    return degrees * (Math.PI / 180);
  }
  const haversineDistance = async (lat2, lon2) => {
    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    const R = 6371;

    const dLat = toRad(lat2 - latitude);
    const dLon = toRad(lon2 - longitude);

    const phi1 = toRad(latitude);
    const phi2 = toRad(lat2);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    setDistance(R * c);
  };

  const getAddressFromCoords = async (latitude, longitude) => {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`;

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent": "MyAwesomeApp/1.0 (contact@myemail.com)",
          "Accept-Language": "vi",
        },
      });
      if (response.ok) {
        const data = await response.json();
        return data.display_name || null;
      } else {
        return null;
      }
    } catch (error) {
      return null;
    }
  };

  const handleMapPress = async (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    // setCurrentLocation({ latitude, longitude });
    // await haversineDistance(latitude, longitude);
    // const info = await getAddressFromCoords(latitude, longitude);
    if (info && info.length > 0) {
      setPickedInfo(info);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setCurCoord([latitude, longitude]);
      const newRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setCurrentLocation(newRegion);
      const info = await getAddressFromCoords(latitude, longitude);
      if (info && info.length > 0) {
        setPickedInfo(info);
        setShowInfo(true);
      }
      setMarker({ latitude, longitude });

      if (mapRef.current) {
        mapRef.current.animateToRegion(newRegion, 1000);
      }
    } catch (error) {
      console.error("Location error:", error);
    }
  };

  useEffect(() => {
    getCurrentLocation();
    getHistoryBooking();
  }, []);

  useEffect(() => {
    Animated.timing(panX, {
      toValue: isOnline ? THUMB_LIMIT : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    console.log(`isOnline state updated: ${isOnline ? "Online" : "Offline"}`);
  }, [isOnline]);

  if (loading && !currentLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Đang tải bản đồ...</Text>
      </View>
    );
  }

  if (error) {
    console.log(error);
  }

  if (!currentLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  const dropdownHeight = dropdownAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
  });

  const dropdownOpacity = dropdownAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={currentLocation}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {currentLocation && (
          <Marker coordinate={currentLocation} title="Current Location" />
        )}
        {route && (
          <Polyline
            coordinates={route.map(([lng, lat]) => ({
              latitude: lat,
              longitude: lng,
            }))}
            strokeColor="#3B82F6"
            strokeWidth={8}
          />
        )}
      </MapView>
      <View style={styles.topContainer}>
        <TouchableOpacity
          style={styles.earningsCard}
          onPress={toggleOrdersDropdown}
        >
          <View style={styles.cardHeader}>
            <CurrencyDollarIcon size={18} color="#10B981" />
            <Text style={styles.cardTitle}>Thu nhập trong ngày</Text>
            {showOrdersDropdown ? (
              <ChevronUpIcon size={14} color="#6B7280" />
            ) : (
              <ChevronDownIcon size={14} color="#6B7280" />
            )}
          </View>
          <Text style={styles.earningsAmount}>
            {todayEarnings.toLocaleString("vi-VN", {
              style: "currency",
              currency: "VND",
            })}
          </Text>
        </TouchableOpacity>
        <View style={styles.profileContainer}>
          <View style={styles.avatarCard}>
            <Image
              source={{
                uri: "https://cdn-icons-png.flaticon.com/512/9131/9131529.png",
              }}
              style={styles.avatar}
            />
          </View>
          <View style={styles.ratingCard}>
            <View style={styles.ratingRow}>
              <StarIcon size={14} color="#F59E0B" />
              <Text style={styles.ratingValue}>{rating}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Orders Dropdown */}
      {showOrdersDropdown && (
        <Animated.View
          style={[
            styles.ordersDropdown,
            {
              height: dropdownHeight,
              opacity: dropdownOpacity,
            },
          ]}
        >
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>
              Đơn hàng hôm nay ({mockOrders.length})
            </Text>
          </View>
          <ScrollView
            style={styles.ordersList}
            showsVerticalScrollIndicator={false}
          >
            {mockOrders.map((order) => (
              <View key={order.id} style={styles.orderItem}>
                <View style={styles.orderHeader}>
                  <View style={styles.orderTimeContainer}>
                    <ClockIcon size={14} color="#6B7280" />
                    <Text style={styles.orderTime}>{order.time}</Text>
                  </View>
                  <Text style={styles.orderAmount}>
                    {order.amount
                      .toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                        minimumFractionDigits: 0,
                      })
                      .replace("₫", "Đ")}
                  </Text>
                </View>
                <View style={styles.orderPickup}>
                  <Text style={styles.orderPickupLabel}>Đón:</Text>
                  <Text style={styles.orderLocation} numberOfLines={1}>
                    {order.pickup}
                  </Text>
                </View>
                <View style={styles.orderDropoff}>
                  <Text style={styles.orderDropoffLabel}>Trả:</Text>
                  <Text style={styles.orderLocation} numberOfLines={1}>
                    {order.dropoff}
                  </Text>
                </View>
                <Text style={styles.orderDistance}>{order.distance}</Text>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {/* Current Location Button - Positioned independently */}
      <TouchableOpacity
        style={styles.locationButton}
        onPress={getCurrentLocation}
        disabled={loading}
      >
        <PaperAirplaneIcon
          size={24}
          color="white"
          style={{ transform: [{ rotate: "-45deg" }] }}
        />
      </TouchableOpacity>

      {/* <View style={styles.bottomPanel}>
        <View style={styles.statusRow}>
          <View style={styles.statusIndicator}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isOnline ? "#10B981" : "#EF4444" },
              ]}
            />
            <Text style={styles.statusText}>
              {isOnline ? "Đang hoạt động" : "Ngoại tuyến"}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: isOnline ? "#DCFCE7" : "#F3F4F6" },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                { color: isOnline ? "#166534" : "#6B7280" },
              ]}
            >
              {isOnline ? "Sẵn sàng nhận đơn" : "Tạm nghỉ"}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.slider,
            { backgroundColor: isOnline ? "#EF4444" : "#10B981" },
          ]}
        >
          <Text style={styles.sliderText}>
            {isOnline ? "Trượt trái để offline" : "Trượt phải để nhận đơn"}
          </Text>
          <Animated.View
            {...panResponder.panHandlers}
            style={[
              styles.thumb,
              {
                left: THUMB_PADDING,
                transform: [{ translateX: panX }],
              },
            ]}
          >
            <PowerIcon size={24} color="#6B7280" />
          </Animated.View>
        </View>

        {pickedInfo && (
          <View style={styles.locationInfo}>
            <View style={styles.locationRow}>
              <MapIcon size={16} color="#6B7280" />
              <View style={styles.locationTextContainer}>
                <Text style={styles.locationTitle}>Vị trí hiện tại</Text>
                <Text style={styles.locationAddress} numberOfLines={2}>
                  {pickedInfo}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View> */}

      {/* Loading Overlay */}
      {loading && currentLocation && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingOverlayText}>Đang xử lý...</Text>
          </View>
        </View>
      )}
      {<OrderCard />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
  },
  topContainer: {
    position: "absolute",
    top: 35,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    zIndex: 10,
  },
  earningsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 12, // Reduced from 16
    padding: 12, // Reduced from 16
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    width: SCREEN_WIDTH * 0.4, // Reduced from 0.5 to 0.4
    marginRight: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6, // Reduced from 8
  },
  cardTitle: {
    marginLeft: 6, // Reduced from 8
    fontSize: 12, // Reduced from 14
    fontWeight: "600",
    color: "#111827",
    flex: 1,
  },
  earningsAmount: {
    fontSize: 20, // Reduced from 24
    fontWeight: "bold",
    color: "#10B981",
  },
  profileContainer: {
    alignItems: "center",
    gap: 8,
  },
  avatarCard: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 40,
    padding: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  ratingCard: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
    marginLeft: 4,
  },
  locationButton: {
    position: "absolute",
    top: 160,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 15,
  },
  ordersDropdown: {
    position: "absolute",
    top: 130,
    left: 16,
    width: SCREEN_WIDTH * 0.4,
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9,
    overflow: "hidden",
  },
  dropdownHeader: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  ordersList: {
    maxHeight: 260,
  },
  orderItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  orderTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderTime: {
    fontSize: 12,
    color: "#6B7280",
    marginLeft: 4,
  },
  orderAmount: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#10B981",
  },
  orderPickup: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  orderDropoff: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  orderPickupLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#4B5563",
    width: 35,
  },
  orderDropoffLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#4B5563",
    width: 35,
  },
  orderLocation: {
    fontSize: 12,
    color: "#374151",
    flex: 1,
  },
  orderDistance: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
  bottomPanel: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  slider: {
    height: 56, // Reduced from 60
    borderRadius: 28, // Adjusted accordingly
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    position: "relative",
    paddingHorizontal: 8,
  },
  sliderText: {
    color: "white",
    fontSize: 15, // Reduced from 16
    fontWeight: "600",
    textAlign: "center",
  },
  thumb: {
    position: "absolute",
    width: 48, // Reduced from 52
    height: 48, // Reduced from 52
    borderRadius: 24, // Adjusted accordingly
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    left: 8, // Adjusted to match padding
  },
  locationInfo: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  locationTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  loadingOverlayText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "500",
    color: "#111827",
  },
});
