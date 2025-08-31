import { useState, useEffect } from "react"
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  StatusBar,
  Platform
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"
import {
  BanknotesIcon,
  ArrowsRightLeftIcon,
  WalletIcon,
  ClockIcon,
  CreditCardIcon,
  ChevronRightIcon,
} from "react-native-heroicons/outline"
import { LinearGradient } from "expo-linear-gradient"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { getWallet } from "../../../api/wallet/wallet"

const { width, height } = Dimensions.get("window")

const isSmallDevice = width < 375
const isMediumDevice = width >= 375 && width < 414
const isLargeDevice = width >= 414

const getResponsiveSize = (small, medium, large) => {
  if (isSmallDevice) return small
  if (isMediumDevice) return medium
  return large
}

const WalletScreen = () => {
  const navigation = useNavigation()
  const [money, setMoney] = useState(0)
  const [driverId, setDriverId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const walletListItem = [
    {
      icon: <CreditCardIcon size={getResponsiveSize(20, 22, 24)} color="#2563eb" />,
      content: "Quản lý tài khoản ngân hàng",
      subtitle: "Liên kết thẻ & tài khoản",
      link: "BankAccountManagement",
      bgColor: "#eff6ff",
      iconColor: "#2563eb",
    },
    // {
    //   icon: <WalletIcon size={getResponsiveSize(20, 22, 24)} color="#059669" />,
    //   content: "Tài khoản ký quỹ",
    //   subtitle: "Bảo mật giao dịch",
    //   link: "Escrow",
    //   bgColor: "#ecfdf5",
    //   iconColor: "#059669",
    // },
    {
      icon: <ClockIcon size={getResponsiveSize(20, 22, 24)} color="#d97706" />,
      content: "Lịch sử giao dịch",
      subtitle: "Xem tất cả giao dịch",
      link: "TransactionHistory",
      bgColor: "#fffbeb",
      iconColor: "#d97706",
    },
  ]

  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        setLoading(true)
        const storedDriverId = await AsyncStorage.getItem("driverID")
        const token = await AsyncStorage.getItem("token")

        if (storedDriverId !== null) {
          setDriverId(storedDriverId)

          const data = await getWallet(storedDriverId, token)

          if (data.code === 200) {
            const balance = data.result.balance
            setMoney(Number(balance))
          } else {
            setError("Không tìm thấy số dư trong dữ liệu API")
          }
        } else {
          setError("Không tìm thấy driverId trong AsyncStorage")
        }
      } catch (error) {
        setError("Lỗi khi tải dữ liệu")
        console.error("Error fetching driver data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDriverData()
  }, [])

  const handleNavigation = (screen) => {
    navigation.navigate(screen)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#10b981" />


      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#10b981", "#059669", "#047857"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: '100%' }}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Quản Lý Ví</Text>
            <Text style={styles.headerSubtitle}>
              Quản lý tài chính của bạn một cách dễ dàng
            </Text>
          </View>
        </LinearGradient>
      </View>


      <View style={styles.balanceCardContainer}>
        <LinearGradient
          colors={["#ffffff", "#f8fafc"]}
          style={styles.balanceCard}
        >
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceTitle}>Tài khoản chính</Text>
            <View style={styles.balanceIconContainer}>
              <WalletIcon size={getResponsiveSize(20, 22, 24)} color="#059669" />
            </View>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#059669" />
              <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
            </View>
          ) : error ? (
            <View style={{ paddingVertical: getResponsiveSize(12, 16, 16) }}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <View>
              <Text style={styles.balanceAmount}>{formatCurrency(money)}</Text>
              <Text style={styles.balanceSubtext}>Số dư khả dụng</Text>
            </View>
          )}
        </LinearGradient>
      </View>


      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => handleNavigation("Deposit")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#22c55e", "#16a34a"]}
              style={[styles.actionButton, { shadowColor: "#22c55e" }]}
            >
              <View style={styles.actionButtonContent}>
                <BanknotesIcon size={getResponsiveSize(18, 20, 22)} color="#ffffff" />
                <Text style={styles.actionButtonText}>Nạp tiền</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => handleNavigation("Withdraw")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#3b82f6", "#2563eb"]}
              style={[styles.actionButton, { shadowColor: "#3b82f6" }]}
            >
              <View style={styles.actionButtonContent}>
                <ArrowsRightLeftIcon size={getResponsiveSize(18, 20, 22)} color="#ffffff" />
                <Text style={styles.actionButtonText}>Rút tiền</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Quản lý tài khoản</Text>

          <View>
            {walletListItem.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.listItem}
                onPress={() => handleNavigation(item.link)}
                activeOpacity={0.7}
              >
                <View style={styles.listItemContent}>
                  <View
                    style={[
                      styles.listItemIcon,
                      {
                        backgroundColor: item.bgColor,
                        shadowColor: item.iconColor,
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 4,
                        elevation: 2,
                      }
                    ]}
                  >
                    {item.icon}
                  </View>

                  <View style={styles.listItemTextContainer}>
                    <Text style={styles.listItemTitle}>{item.content}</Text>
                    <Text style={styles.listItemSubtitle}>{item.subtitle}</Text>
                  </View>

                  <View style={styles.chevronContainer}>
                    <ChevronRightIcon size={getResponsiveSize(16, 17, 18)} color="#6b7280" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  headerContainer: {
    position: 'relative',
    zIndex: 1,
  },
  header: {
    paddingHorizontal: getResponsiveSize(16, 20, 24),
    paddingTop: getResponsiveSize(20, 24, 32),
    paddingBottom: getResponsiveSize(60, 70, 80),
  },
  headerTitle: {
    fontSize: getResponsiveSize(24, 28, 32),
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: getResponsiveSize(6, 8, 8),
  },
  headerSubtitle: {
    fontSize: getResponsiveSize(14, 15, 16),
    color: '#d1fae5',
    opacity: 0.9,
  },

  balanceCardContainer: {
    position: 'absolute',
    top: getResponsiveSize(90, 100, 110),
    left: getResponsiveSize(12, 16, 20),
    right: getResponsiveSize(12, 16, 20),
    zIndex: 10,
  },
  balanceCard: {
    borderRadius: getResponsiveSize(16, 20, 24),
    padding: getResponsiveSize(16, 20, 24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: getResponsiveSize(12, 16, 16),
  },
  balanceTitle: {
    fontSize: getResponsiveSize(16, 17, 18),
    fontWeight: '600',
    color: '#374151',
  },
  balanceIconContainer: {
    width: getResponsiveSize(40, 44, 48),
    height: getResponsiveSize(40, 44, 48),
    backgroundColor: '#d1fae5',
    borderRadius: getResponsiveSize(20, 22, 24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceAmount: {
    fontSize: getResponsiveSize(28, 32, 36),
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: getResponsiveSize(12, 13, 14),
    color: '#6b7280',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: getResponsiveSize(12, 16, 16),
  },
  loadingText: {
    marginLeft: 12,
    color: '#6b7280',
    fontSize: getResponsiveSize(14, 15, 16),
  },
  errorText: {
    color: '#ef4444',
    fontSize: getResponsiveSize(12, 13, 14),
    paddingVertical: getResponsiveSize(12, 16, 16),
  },
  scrollContent: {

    paddingTop: getResponsiveSize(140, 160, 180),
    paddingBottom: getResponsiveSize(20, 24, 30),
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: getResponsiveSize(12, 16, 20),
    marginBottom: getResponsiveSize(24, 28, 32),
    gap: getResponsiveSize(12, 16, 16),
  },
  actionButton: {
    flex: 1,
    borderRadius: getResponsiveSize(16, 18, 20),
    padding: getResponsiveSize(12, 16, 16),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: getResponsiveSize(56, 60, 64),
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonText: {
    marginLeft: 8,
    color: '#ffffff',
    fontSize: getResponsiveSize(14, 15, 16),
    fontWeight: '600',
  },
  sectionContainer: {
    paddingHorizontal: getResponsiveSize(12, 16, 20),
  },
  sectionTitle: {
    fontSize: getResponsiveSize(18, 19, 20),
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: getResponsiveSize(12, 16, 16),
  },
  listItem: {
    backgroundColor: '#ffffff',
    borderRadius: getResponsiveSize(16, 18, 20),
    padding: getResponsiveSize(12, 16, 16),
    marginBottom: getResponsiveSize(8, 12, 12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemIcon: {
    width: getResponsiveSize(48, 52, 56),
    height: getResponsiveSize(48, 52, 56),
    borderRadius: getResponsiveSize(14, 16, 18),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: getResponsiveSize(12, 16, 16),
  },
  listItemTextContainer: {
    flex: 1,
  },
  listItemTitle: {
    color: '#111827',
    fontWeight: '600',
    fontSize: getResponsiveSize(14, 15, 16),
    marginBottom: 4,
  },
  listItemSubtitle: {
    color: '#6b7280',
    fontSize: getResponsiveSize(12, 13, 14),
  },
  chevronContainer: {
    width: getResponsiveSize(36, 40, 40),
    height: getResponsiveSize(36, 40, 40),
    backgroundColor: '#f3f4f6',
    borderRadius: getResponsiveSize(18, 20, 20),
    alignItems: 'center',
    justifyContent: 'center',
  },
}

export default WalletScreen