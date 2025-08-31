import { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    StyleSheet,
} from "react-native";
import {
    ArrowLeftIcon,
    BanknotesIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
} from "react-native-heroicons/outline";
import Button from "../../../components/SignIUComponents/Button";

const EscrowScreen = () => {
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);

    // Mock data
    const currentBalance = 2500000; // 2,500,000 VND
    const escrowBalance = 1000000; // 1,000,000 VND
    const minEscrowDeposit = 50000; // 50,000 VND

    const escrowTransactions = [
        {
            id: 1,
            amount: 500000,
            status: "completed",
            date: "2024-01-18",
            reference: "ESCROW-123456",
        },
        {
            id: 2,
            amount: 300000,
            status: "pending",
            date: "2024-01-17",
            reference: "ESCROW-789012",
        },
        {
            id: 3,
            amount: 200000,
            status: "completed",
            date: "2024-01-15",
            reference: "ESCROW-345678",
        },
    ];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN").format(amount) + " đ";
    };

    const handleAmountChange = (text) => {
        const numericValue = text.replace(/[^0-9]/g, "");
        setAmount(numericValue);
    };

    const handleQuickAmount = (value) => {
        setAmount(value.toString());
    };

    const handleEscrowDeposit = () => {
        const depositAmount = Number.parseInt(amount);

        if (!amount || depositAmount < minEscrowDeposit) {
            Alert.alert("Lỗi", `Số tiền ký quỹ tối thiểu là ${formatCurrency(minEscrowDeposit)}`);
            return;
        }

        if (depositAmount > currentBalance) {
            Alert.alert("Lỗi", "Số dư không đủ để thực hiện ký quỹ");
            return;
        }

        Alert.alert(
            "Xác nhận ký quỹ",
            `Bạn có chắc chắn muốn ký quỹ ${formatCurrency(depositAmount)}?`,
            [
                { text: "Hủy", style: "cancel" },
                { text: "Xác nhận", onPress: () => processEscrowDeposit() },
            ]
        );
    };

    const processEscrowDeposit = async () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            Alert.alert(
                "Thành công",
                "Yêu cầu ký quỹ đã được gửi. Chúng tôi sẽ xử lý trong thời gian sớm nhất."
            );
            setAmount("");
        }, 1000);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "#10b981"; // green-500
            case "pending":
                return "#d97706"; // amber-600
            case "failed":
                return "#dc2626"; // red-600
            default:
                return "#4b5563"; // gray-600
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

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton}>
                    <ArrowLeftIcon size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Ký Quỹ</Text>
            </View>

            {/* Balance Section */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Số dư hiện tại</Text>
                <Text style={styles.balanceAmount}>{formatCurrency(currentBalance)}</Text>
                <Text style={styles.escrowLabel}>Số dư ký quỹ</Text>
                <Text style={styles.escrowAmount}>{formatCurrency(escrowBalance)}</Text>
                <View style={styles.limitBadge}>
                    <Text style={styles.limitText}>
                        Ký quỹ tối thiểu: {formatCurrency(minEscrowDeposit)}
                    </Text>
                </View>
            </View>

            {/* Escrow Deposit Form */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BanknotesIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Nạp tiền ký quỹ</Text>
                </View>

                <View style={styles.inputContainer}>
                    <TextInput
                        value={amount ? formatCurrency(Number.parseInt(amount)) : ""}
                        onChangeText={handleAmountChange}
                        placeholder="Nhập số tiền"
                        keyboardType="numeric"
                        style={styles.amountInput}
                        placeholderTextColor="#9ca3af"
                    />
                </View>

                {/* Quick Amount Buttons */}
                <View style={styles.quickAmountContainer}>
                    {[100000, 200000, 500000, 1000000].map((value) => (
                        <TouchableOpacity
                            key={value}
                            onPress={() => handleQuickAmount(value)}
                            style={styles.quickAmountButton}
                        >
                            <Text style={styles.quickAmountText}>{formatCurrency(value)}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.buttonContainer}>
                    <Button
                        title="Xác nhận ký quỹ"
                        onPress={handleEscrowDeposit}
                        loading={loading}
                    />
                </View>
            </View>

            {/* Escrow Transaction History */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <ClockIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Lịch sử ký quỹ</Text>
                </View>

                {escrowTransactions.length === 0 ? (
                    <Text style={styles.noTransactionsText}>Chưa có giao dịch ký quỹ nào</Text>
                ) : (
                    escrowTransactions.map((item, index) => (
                        <View
                            key={item.id}
                            style={[
                                styles.historyItem,
                                index < escrowTransactions.length - 1 && styles.historyItemBorder,
                            ]}
                        >
                            <View style={styles.historyInfo}>
                                <Text style={styles.historyAmount}>{formatCurrency(item.amount)}</Text>
                                <Text style={styles.historyDetails}>{item.reference}</Text>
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
        backgroundColor: "#FFFFFF",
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
    escrowLabel: {
        fontSize: 14,
        color: "#047857",
        marginBottom: 4,
    },
    escrowAmount: {
        fontSize: 20,
        fontWeight: "600",
        color: "#10b981",
        marginBottom: 8,
    },
    limitBadge: {
        backgroundColor: "#a7f3d0",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: "flex-start",
        marginTop: 4,
    },
    limitText: {
        fontSize: 12,
        color: "#047857",
        fontWeight: "500",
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
    inputContainer: {
        borderWidth: 2,
        borderColor: "#a7f3d0",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
        backgroundColor: "#ffffff",
    },
    amountInput: {
        fontSize: 18,
        fontWeight: "600",
        color: "#047857",
    },
    quickAmountContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 16,
    },
    quickAmountButton: {
        backgroundColor: "#ffffff",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#a7f3d0",
    },
    quickAmountText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#047857",
    },
    buttonContainer: {
        marginHorizontal: 16,
        marginVertical: 8,
    },
    historyItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 4,
        backgroundColor: "#FFFFFF",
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

export default EscrowScreen;