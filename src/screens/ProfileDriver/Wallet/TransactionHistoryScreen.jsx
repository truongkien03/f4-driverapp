import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import {
    ArrowLeftIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon
} from "react-native-heroicons/outline";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTransactions } from "../../../api/wallet/transaction";
import { getWallet } from "../../../api/wallet/wallet";

const TransactionHistoryScreen = () => {
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentBalance, setCurrentBalance] = useState(0);
    const [driverID, setDriverId] = useState('');
    const [token, setToken] = useState('');

    useEffect(() => {
        const fetchTransactions = async () => {
            setLoading(true);
            setError(null);
            try {
                const driverID = await AsyncStorage.getItem('driverID');
                setDriverId(driverID);
                const token = await AsyncStorage.getItem('token');
                setToken(token);
                const response = await getTransactions(driverID, token);

                if (response.code === 200 && Array.isArray(response.result)) {
                    const mappedTransactions = response.result.map(item => ({
                        id: item.transactionId,
                        type: item.typeName.toLowerCase(),
                        amount: parseFloat(item.amount) || 0,
                        method: item.bankName || 'Không xác định',
                        status: item.statusName.toLowerCase(),
                        date: new Date(item.transactionTime).toISOString().split('T')[0],
                        reference: item.bankAccountNumber
                            ? `${item.bankName}-${item.bankAccountNumber.slice(-4)}`
                            : item.transactionId.slice(0, 8)
                    }));
                    setTransactions(mappedTransactions);
                } else {
                    throw new Error(response.data.message || 'Dữ liệu không hợp lệ');
                }
            } catch (err) {
                setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
                setTransactions([]);
            } finally {
                setLoading(false);
            }
        };

        fetchWallet(driverID, token);
        fetchTransactions();

    }, []);

    const fetchWallet = async (driverId, token) => {
        try {
            setLoading(true);
            const response = await getWallet(driverId, token);
            if (response.code === 200) {
                setCurrentBalance(parseFloat(response.result.balance));
            } else {
                Alert.alert('Lỗi', response.message);
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể lấy thông tin ví');
        } finally {
            setLoading(false);
        }
    };


    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "#10b981";
            case "pending":
                return "#d97706";
            case "failed":
                return "#dc2626";
            default:
                return "#4b5563";
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case "completed":
                return "Hoàn thành";
            case "pending":
                return "Đang xử lý";
            case "failed":
                return "Thất bại";
            default:
                return "Không xác định";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "completed":
                return <CheckCircleIcon size={16} color="#10b981" />;
            case "pending":
                return <ClockIcon size={16} color="#d97706" />;
            case "failed":
                return <ExclamationTriangleIcon size={16} color="#dc2626" />;
            default:
                return null;
        }
    };

    const getTypeText = (type) => {
        switch (type) {
            case "deposit":
                return "Nạp tiền";
            case "withdraw":
                return "Rút tiền";
            default:
                return "Không xác định";
        }
    };

    const filteredTransactions = transactions.filter((item) => {
        const matchesType = filterType === "all" || item.type === filterType;
        const matchesStatus = filterStatus === "all" || item.status === filterStatus;
        return matchesType && matchesStatus;
    });

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton}>
                    <ArrowLeftIcon size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Lịch Sử Giao Dịch</Text>
            </View>

            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Số dư hiện tại</Text>
                <Text style={styles.balanceAmount}>
                    {loading ?
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#10b981" />
                        </View>
                        : error ? "Lỗi tải dữ liệu" : formatCurrency(currentBalance)}
                </Text>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <ClockIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Bộ lọc</Text>
                </View>

                <View style={styles.filterContainer}>
                    <Text style={styles.filterLabel}>Loại giao dịch</Text>
                    <View style={styles.filterButtonContainer}>
                        {["all", "deposit", "withdraw"].map((type) => (
                            <TouchableOpacity
                                key={type}
                                onPress={() => setFilterType(type)}
                                style={[
                                    styles.filterButton,
                                    filterType === type && styles.filterButtonSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterButtonText,
                                        filterType === type && styles.filterButtonTextSelected,
                                    ]}
                                >
                                    {type === "all" ? "Tất cả" : getTypeText(type)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.filterContainer}>
                    <Text style={styles.filterLabel}>Trạng thái</Text>
                    <View style={styles.filterButtonContainer}>
                        {["all", "completed", "pending", "failed"].map((status) => (
                            <TouchableOpacity
                                key={status}
                                onPress={() => setFilterStatus(status)}
                                style={[
                                    styles.filterButton,
                                    filterStatus === status && styles.filterButtonSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterButtonText,
                                        filterStatus === status && styles.filterButtonTextSelected,
                                    ]}
                                >
                                    {status === "all" ? "Tất cả" : getStatusText(status)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <ClockIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Lịch sử giao dịch</Text>
                </View>

                {loading ? (
                    <Text style={styles.noTransactionsText}>Đang tải giao dịch...</Text>
                ) : error ? (
                    <Text style={styles.noTransactionsText}>{error}</Text>
                ) : filteredTransactions.length === 0 ? (
                    <Text style={styles.noTransactionsText}>Không có giao dịch nào phù hợp</Text>
                ) : (
                    filteredTransactions.map((item, index) => (
                        <View
                            key={item.id}
                            style={[
                                styles.historyItem,
                                index < filteredTransactions.length - 1 && styles.historyItemBorder,
                            ]}
                        >
                            <View style={styles.historyInfo}>
                                <Text style={styles.historyAmount}>
                                    {item.type === "deposit" ? "+" : "-"} {formatCurrency(item.amount)}
                                </Text>
                                <Text style={styles.historyDetails}>
                                    {getTypeText(item.type)} • {item.method} • {item.reference}
                                </Text>
                                <Text style={styles.historyDate}>{item.date}</Text>
                            </View>
                            <View style={styles.statusBadge}>
                                {getStatusIcon(item.status)}
                                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                                    {getStatusText(item.status)}
                                </Text>
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffffff",
    },
    header: {
        backgroundColor: "#10b981",
        paddingVertical: 16,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 5,
    },
    backButton: {
        padding: 8,
        borderRadius: 8,
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#ffffff",
    },
    balanceCard: {
        margin: 16,
        padding: 20,
        backgroundColor: "#ffffff",
        borderRadius: 16,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: "#d1fae5",
    },
    balanceLabel: {
        fontSize: 14,
        color: "#047857",
        marginBottom: 4,
    },
    balanceAmount: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#10b981",
        marginBottom: 8,
    },
    card: {
        margin: 16,
        marginTop: 8,
        padding: 20,
        backgroundColor: "#ffffff",
        borderRadius: 16,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: "#d1fae5",
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#1f2937",
        marginLeft: 8,
    },
    filterContainer: {
        marginBottom: 16,
    },
    filterLabel: {
        fontSize: 14,
        fontWeight: "500",
        color: "#047857",
        marginBottom: 8,
    },
    filterButtonContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    filterButton: {
        backgroundColor: "#ffffff",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#a7f3d0",
    },
    filterButtonSelected: {
        borderColor: "#10b981",
        backgroundColor: "#ecfdf5",
    },
    filterButtonText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#047857",
    },
    filterButtonTextSelected: {
        color: "#10b981",
        fontWeight: "600",
    },
    historyItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 4,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: "#d1fae5",
    },
    historyItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: "#d1fae5",
    },
    historyInfo: {
        flex: 1,
    },
    historyAmount: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1f2937",
    },
    historyDetails: {
        fontSize: 14,
        color: "#6b7280",
        marginTop: 4,
    },
    historyDate: {
        fontSize: 12,
        color: "#6b7280",
        marginTop: 4,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#ffffff",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#d1fae5",
    },
    statusText: {
        fontSize: 14,
        fontWeight: "500",
        marginLeft: 6,
    },
    noTransactionsText: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        marginVertical: 16,
    },
});

export default TransactionHistoryScreen;