import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, StyleSheet, ActivityIndicator } from "react-native";
import {
    ArrowLeftIcon,
    BanknotesIcon,
    CreditCardIcon,
    BuildingLibraryIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
} from "react-native-heroicons/outline";
import Button from "../../../components/SignIUComponents/Button";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getWallet, fetchBankAccounts } from "../../../api/wallet/wallet";
import { createWithdraw, getRecentWithdrawals } from "../../../api/wallet/transaction";

const WithdrawScreen = ({ navigation }) => {
    const [amount, setAmount] = useState("");
    const [selectedMethod, setSelectedMethod] = useState("bank");

    const [accountNumber, setAccountNumber] = useState("");
    const [accountName, setAccountName] = useState("");
    const [bankName, setBankName] = useState("");

    const [loading, setLoading] = useState(false);
    const [currentBalance, setCurrentBalance] = useState(0);
    const [accounts, setAccounts] = useState([]);
    const [recentWithdraws, setRecentWithdraws] = useState([]);
    const [selectedBankId, setSelectedBankId] = useState(null);

    const minWithdraw = 50000;
    const maxWithdraw = 5000000;

    const withdrawMethods = [
        {
            id: "bank",
            name: "Chuyển khoản ngân hàng",
            icon: <BuildingLibraryIcon size={24} color="#10b981" />,
            fee: "0đ",
            time: "1-2 ngày làm việc",
        },
        {
            id: "ewallet",
            name: "Ví điện tử",
            icon: <CreditCardIcon size={24} color="#10b981" />,
            fee: "5,000đ",
            time: "Tức thì",
        },
    ];

    useEffect(() => {
        const initialize = async () => {
            try {
                const driverId = await AsyncStorage.getItem('driverID');
                const token = await AsyncStorage.getItem('token');

                if (driverId && token) {
                    await Promise.all([
                        fetchWallet(driverId, token),
                        handFetchBankAccoutsData(driverId, token),
                        fetchTransactionHistory(driverId, token)
                    ]);
                }
            } catch (error) {
                Alert.alert('Lỗi', 'Không thể khởi tạo dữ liệu');
            }
        };
        initialize();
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

    const handFetchBankAccoutsData = async (driverId, token) => {
        setLoading(true);
        try {
            const data = await fetchBankAccounts(driverId, token);
            if (data.code === 200) {
                setAccounts(Array.isArray(data.result) ? data.result : []);
            } else {
                Alert.alert("Lỗi", "Không thể tải danh sách tài khoản ngân hàng");
                setAccounts([]);
            }
        } catch (error) {
            Alert.alert("Lỗi", "Lỗi khi tải danh sách tài khoản ngân hàng");
            setAccounts([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactionHistory = async (driverId, token) => {
        try {
            setLoading(true);
            const response = await getRecentWithdrawals(driverId, token);
            if (response.code === 200) {
                setRecentWithdraws(Array.isArray(response.result) ? response.result : []);
            } else {
                Alert.alert('Lỗi', response.message);
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể lấy lịch sử giao dịch');
        } finally {
            setLoading(false);
        }
    };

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

    const handleBankSelection = (bank) => {
        console.log("Selected bank: bankId:", bank.bankId, "bankName:", bank.bankName, "bankAccountNumber:", bank.bankAccountNumber, "accountOwnerName:", bank.accountOwnerName);
        setSelectedBankId(bank.bankId);
        setBankName(bank.bankName);
        setAccountNumber(bank.bankAccountNumber);
        setAccountName(bank.accountOwnerName);

    };

    const handleWithdraw = async () => {
        const withdrawAmount = Number.parseInt(amount);
        const driverId = await AsyncStorage.getItem('driverID');
        const token = await AsyncStorage.getItem('token');

        console.log("DriverID : ", driverId + " Token : " + token);
        console.log("Withdraw amount: ", withdrawAmount + " bankName : " + bankName + "accountNumber : " + accountNumber + "accountName : " + accountName);

        if (!amount || withdrawAmount < minWithdraw) {
            Alert.alert("Lỗi", `Số tiền rút tối thiểu là ${formatCurrency(minWithdraw)}`);
            return;
        }

        if (withdrawAmount > maxWithdraw) {
            Alert.alert("Lỗi", `Số tiền rút tối đa là ${formatCurrency(maxWithdraw)}`);
            return;
        }

        if (withdrawAmount > currentBalance) {
            Alert.alert("Lỗi", "Số dư không đủ để thực hiện giao dịch");
            return;
        }

        if (selectedMethod === "bank" && !selectedBankId) {
            Alert.alert("Lỗi", "Vui lòng chọn một tài khoản ngân hàng");
            return;
        }

        Alert.alert("Xác nhận rút tiền", `Bạn có chắc chắn muốn rút ${formatCurrency(withdrawAmount)}?`, [
            { text: "Hủy", style: "cancel" },
            {
                text: "Xác nhận",
                onPress: () => processWithdraw(driverId, token, withdrawAmount)
            },
        ]);
    };

    const processWithdraw = async (driverId, token, withdrawAmount) => {
        setLoading(true);
        try {
            const payload = {
                driverId,
                amount: withdrawAmount,
                bankName,
                bankAccountNumber: accountNumber,
                accountOwnerName: accountName
            };
            console.log("Payload: ", payload);
            const response = await createWithdraw(token, payload);
            if (response.code === 1000) {
                Alert.alert("Thành công", "Yêu cầu rút tiền đã được gửi. Chúng tôi sẽ xử lý trong thời gian sớm nhất.");
                setAmount("");
                setSelectedBankId(null);
                setBankName("");
                setAccountNumber("");
                setAccountName("");

                await Promise.all([
                    fetchWallet(driverId, token),
                    fetchTransactionHistory(driverId, token)
                ]);
            } else {
                Alert.alert("Lỗi", response.message);
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể xử lý yêu cầu rút tiền");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        if (!status || typeof status !== 'string') return '#4b5563';
        switch (status.toLowerCase()) {
            case 'SUCCESSED':
                return '#10b981';
            case 'PENDING':
                return '#d97706';
            case 'FAILED':
                return '#dc2626';
            default:
                return '#4b5563';
        }
    };

    const getStatusText = (status) => {
        if (!status || typeof status !== 'string') return 'Không xác định';
        switch (status) {
            case 'SUCCESSED':
                return 'Hoàn thành';
            case 'PENDING':
                return 'Đang xử lý';
            case 'FAILED':
                return 'Thất bại';
            default:
                return 'Không xác định';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESSED':
                return <CheckCircleIcon size={16} color='#10b981' />;
            case 'PENDING':
                return <ClockIcon size={16} color='#d97706' />;
            case 'FAILED':
                return <ExclamationTriangleIcon size={16} color='#dc2626' />;
            default:
                return null;
        }
    };
    const handleBackPress = () => {
        navigation.goBack();
    };
    return (
        <ScrollView style={styles.container}>

            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
                    <ArrowLeftIcon size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Rút Tiền</Text>
            </View>


            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Số dư hiện tại</Text>
                {
                    loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#10b981" />
                        </View>
                    ) : (
                        <Text style={styles.balanceAmount}>{formatCurrency(currentBalance)}</Text>
                    )
                }
                <View style={styles.limitBadge}>
                    <Text style={styles.limitText}>
                        Tối thiểu: {formatCurrency(minWithdraw)} • Tối đa: {formatCurrency(maxWithdraw)}
                    </Text>
                </View>
            </View>


            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BanknotesIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Số tiền muốn rút</Text>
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
            </View>


            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <CreditCardIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Phương thức rút tiền</Text>
                </View>

                {withdrawMethods.map((method) => (
                    <TouchableOpacity
                        key={method.id}
                        onPress={() => setSelectedMethod(method.id)}
                        style={[
                            styles.methodItem,
                            selectedMethod === method.id && styles.methodItemSelected,
                        ]}
                    >
                        <View style={styles.methodIconContainer}>{method.icon}</View>
                        <View style={styles.methodInfo}>
                            <Text style={styles.methodName}>{method.name}</Text>
                            <Text style={styles.methodDetails}>
                                Phí: <Text style={styles.methodFee}>{method.fee}</Text> • {method.time}
                            </Text>
                        </View>
                        <View
                            style={[
                                styles.radioButton,
                                selectedMethod === method.id && styles.radioButtonSelected,
                            ]}
                        >
                            {selectedMethod === method.id && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>


            {selectedMethod === "bank" && (
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <BuildingLibraryIcon size={20} color="#10b981" />
                        <Text style={styles.cardTitle}>Chọn tài khoản ngân hàng</Text>
                    </View>

                    <View style={styles.bankInfoContainer}>
                        {accounts.length > 0 ? (
                            accounts.map((account) => (
                                <TouchableOpacity
                                    key={account.bankId}
                                    onPress={() => handleBankSelection(account)}
                                    style={[
                                        styles.methodItem,
                                        selectedBankId === account.bankId && styles.methodItemSelected,
                                    ]}
                                >
                                    <View style={styles.methodInfo}>
                                        <Text style={styles.methodName}>{account.bankName}</Text>
                                        <Text style={styles.methodDetails}>
                                            {account.accountOwnerName} • ****{account.bankAccountNumber.slice(-4)}
                                        </Text>
                                    </View>
                                    <View
                                        style={[
                                            styles.radioButton,
                                            selectedBankId === account.bankId && styles.radioButtonSelected,
                                        ]}
                                    >
                                        {selectedBankId === account.bankId && <View style={styles.radioInner} />}
                                    </View>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <Text style={styles.noAccountsText}>
                                Không có tài khoản ngân hàng nào được thêm
                            </Text>
                        )}
                    </View>
                </View>
            )}


            <View style={styles.buttonContainer}>
                <Button
                    title="Xác nhận rút tiền"
                    onPress={handleWithdraw}
                    loading={loading}
                />
            </View>


            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <ClockIcon size={20} color="#10b981" />

                    <Text style={styles.cardTitle}>Lịch sử rút tiền gần đây</Text>
                </View>

                {recentWithdraws.length > 0 ? (
                    recentWithdraws.map((item, index) => (
                        <View
                            key={item.transactionId}
                            style={[
                                styles.historyItem,
                                index < recentWithdraws.length - 1 && styles.historyItemBorder,
                            ]}
                        >
                            <View style={styles.historyInfo}>
                                <Text style={styles.historyAmount}>{formatCurrency(item.amount)}</Text>
                                <Text style={styles.historyDetails}>
                                    {item.bankName} • ****{item.bankAccountNumber.slice(-4)}
                                </Text>
                                <Text style={styles.historyDate}>
                                    {new Date(item.transactionTime).toLocaleDateString('vi-VN')}
                                </Text>
                            </View>
                            <View style={styles.statusBadge}>
                                {getStatusIcon(item.statusName)}
                                <Text style={[styles.statusText, { color: getStatusColor(item.statusName) }]}>
                                    {getStatusText(item.statusName)}
                                </Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <Text style={styles.noAccountsText}>
                        Không có lịch sử giao dịch
                    </Text>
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
    methodItem: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderWidth: 2,
        borderColor: "#d1fae5",
        borderRadius: 12,
        marginBottom: 12,
        backgroundColor: "#ffffff",
    },
    methodItemSelected: {
        borderColor: "#10b981",
        backgroundColor: "#ecfdf5",
        shadowColor: "#10b981",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    methodIconContainer: {
        width: 48,
        height: 48,
        backgroundColor: "#ffffff",
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 16,
        borderWidth: 1,
        borderColor: "#a7f3d0",
    },
    methodInfo: {
        flex: 1,
    },
    methodName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1f2937",
        marginBottom: 4,
    },
    methodDetails: {
        fontSize: 14,
        color: "#059669",
    },
    methodFee: {
        fontWeight: "600",
    },
    radioButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: "#a7f3d0",
        alignItems: "center",
        justifyContent: "center",
    },
    radioButtonSelected: {
        borderColor: "#10b981",
        backgroundColor: "#10b981",
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#ffffff",
    },
    bankInfoContainer: {
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    noAccountsText: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        paddingVertical: 16,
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
});

export default WithdrawScreen;