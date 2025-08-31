import { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    StyleSheet, ActivityIndicator
} from "react-native";
import {
    ArrowLeftIcon,
    BuildingLibraryIcon,
    TrashIcon,
    PencilIcon,
} from "react-native-heroicons/outline";
import Button from "../../../components/SignIUComponents/Button";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchBankAccounts, fetchBankDetail, createBankAccount, deleteBankAccount, updateBankAccount } from "../../../api/wallet/wallet";


const BankAccountManagementScreen = () => {
    const [accounts, setAccounts] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [isEditing, setIsEditing] = useState(null);
    const [bankId, setBankId] = useState(null);
    const [bankName, setBankName] = useState("");
    const [bankAccountNumber, setBankAccountNumber] = useState("");
    const [accountOwnerName, setAccountOwnerName] = useState("");
    const [loading, setLoading] = useState(false);
    const [driverId, setDriverId] = useState(null);
    const [token, setToken] = useState(null);

    const validateVietnameseName = (text) => {
        const regex = /^[A-Za-zÀ-ỹà-ỹ\s]{0,100}$/;
        return regex.test(text);
    };

    const validateBankAccountNumber = (text) => {
        const regex = /^\d{0,16}$/;
        return regex.test(text);
    };

    const [bankNameError, setBankNameError] = useState('');
    const [accountOwnerError, setAccountOwnerError] = useState('');
    const [accountNumberError, setAccountNumberError] = useState('');

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const storedDriverId = await AsyncStorage.getItem("driverID");
                const tokenStored = await AsyncStorage.getItem("token");
                // console.log("Driver ID:", storedDriverId);
                // console.log("Token:", tokenStored);
                setDriverId(storedDriverId);
                setToken(tokenStored);
                if (storedDriverId && tokenStored) {
                    setLoading(true);
                    const data = await fetchBankAccounts(storedDriverId, tokenStored);
                    if (data.code === 200) {
                        setAccounts(Array.isArray(data.result) ? data.result : []);
                    } else {
                        Alert.alert("Lỗi", "Không thể tải danh sách tài khoản ngân hàng");
                        console.error("Fetch bank accounts error:", data);
                        setAccounts([]);
                    }
                    setLoading(false);
                }
            } catch (error) {
                console.error("Error loading initial data:", error);
            }
        };
        loadInitialData();
    }, []);

    const handFetchBankAccoutsData = async () => {
        setLoading(true);
        const data = await fetchBankAccounts(driverId, token);
        if (data.code === 200) {
            setAccounts(Array.isArray(data.result) ? data.result : []);
        } else {
            Alert.alert("Lỗi", "Không thể tải danh sách tài khoản ngân hàng");
            console.error("Fetch bank accounts error:", data);
            setAccounts([]);
        }
        setBankName("");
        setBankAccountNumber("");
        setAccountOwnerName("");
        setLoading(false);
    };

    const handleAddAccount = async () => {
        if (!bankName || !bankAccountNumber || !accountOwnerName) {
            Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin tài khoản ngân hàng");
            return;
        }

        Alert.alert(
            "Xác nhận thêm tài khoản",
            `Bạn có chắc chắn muốn thêm tài khoản ${bankName} - ${accountOwnerName}?`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xác nhận",
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const formData = new FormData();
                            formData.append("bankName", bankName);
                            formData.append("bankAccountNumber", bankAccountNumber);
                            formData.append("accountOwnerName", accountOwnerName);
                            const CreateBankResponse = await createBankAccount(driverId, token, formData);
                            if (CreateBankResponse.code == 200) {
                                handFetchBankAccoutsData();
                                Alert.alert("Thành công", "Tài khoản ngân hàng đã được thêm.");
                            } else if (CreateBankResponse.code == 1001) {
                                Alert.alert("Lỗi", CreateBankResponse.message);
                            } else {
                                Alert.alert("Lỗi", "Không thể thêm tài khoản ngân hàng");
                                console.error("Add account error:", CreateBankResponse);
                            }
                        } catch (error) {
                            Alert.alert("Lỗi", "Không thể thêm tài khoản ngân hàng");
                            console.error("Add account error:", error);
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const handleEditAccount = async (account) => {
        setLoading(true);
        const bankDetail = await fetchBankDetail(account.bankId, token);
        // console.log("Bank detail:", bankDetail);
        if (bankDetail) {
            setIsEditing(true);
            setBankId(account.bankId);
            setBankName(bankDetail.result.bankName);
            setBankAccountNumber(bankDetail.result.bankAccountNumber);
            setAccountOwnerName(bankDetail.result.accountOwnerName);
        }
        setLoading(false);
    };

    const handleUpdateAccount = async () => {
        if (!bankName || !bankAccountNumber || !accountOwnerName) {
            Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin tài khoản ngân hàng");
            return;
        }

        Alert.alert(
            "Xác nhận cập nhật",
            `Bạn có chắc chắn muốn cập nhật tài khoản ${bankName} - ${accountOwnerName}?`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xác nhận",
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const formData = new FormData();
                            formData.append("bankName", bankName);
                            formData.append("bankAccountNumber", bankAccountNumber);
                            formData.append("accountOwnerName", accountOwnerName);
                            const UpdateBankResponse = await updateBankAccount(bankId, token, formData);

                            if (UpdateBankResponse.code == 200) {
                                handFetchBankAccoutsData();
                                Alert.alert("Thành công", "Tài khoản ngân hàng đã được cập nhật.");
                            } else if (UpdateBankResponse.code == 1001) {
                                Alert.alert("Lỗi", UpdateBankResponse.message);
                            } else {
                                Alert.alert("Lỗi", "Không thể cập nhật tài khoản ngân hàng");
                                console.error("Update account error:", UpdateBankResponse);
                            }
                        } catch (error) {
                            Alert.alert("Lỗi", "Không thể cập nhật tài khoản ngân hàng");
                            console.error("Update account error:", error);
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const handleDeleteAccount = (bankaccountId) => {
        Alert.alert(
            "Xác nhận xóa",
            "Bạn có chắc chắn muốn xóa tài khoản này?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xác nhận",
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const DeleteBankResponse = await deleteBankAccount(bankaccountId, token);
                            if (DeleteBankResponse.code !== 200) {
                                Alert.alert("Lỗi", "Không thể xóa tài khoản ngân hàng");
                                console.error("Delete account error:", DeleteBankResponse);
                                return;
                            } else {
                                handFetchBankAccoutsData();
                                Alert.alert("Thành công", "Tài khoản ngân hàng đã được xóa.");
                            }
                        } catch (error) {
                            Alert.alert("Lỗi", "Không thể xóa tài khoản ngân hàng");
                            console.error("Delete account error:", error);
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const toggleForm = () => {
        setIsAdding(!isAdding);
        setIsEditing(null);
        setBankName("");
        setBankAccountNumber("");
        setAccountOwnerName("");
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton}>
                    <ArrowLeftIcon size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Quản Lý Tài Khoản Ngân Hàng</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BuildingLibraryIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>Tài khoản đã lưu</Text>
                </View>
                {
                    loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#10b981" />
                        </View>
                    ) :
                        accounts.length === 0 ? (
                            <Text style={styles.noAccountsText}>Chưa có tài khoản ngân hàng nào</Text>
                        ) : (
                            accounts.map((account, index) => (
                                <View
                                    key={account.bankId}
                                    style={[
                                        styles.accountItem,
                                        index < accounts.length - 1 && styles.accountItemBorder,
                                    ]}
                                >
                                    <View style={styles.accountInfo}>
                                        <Text style={styles.accountOwnerName}>{account.bankName}</Text>
                                        <Text style={styles.accountDetails}>
                                            {account.accountOwnerName} • {account.bankAccountNumber}
                                        </Text>
                                    </View>
                                    <View style={styles.accountActions}>
                                        <TouchableOpacity
                                            onPress={() => handleEditAccount(account)}
                                            style={styles.actionButton}
                                        >
                                            <PencilIcon size={20} color="#10b981" />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleDeleteAccount(account.bankId)}
                                            style={styles.actionButton}
                                        >
                                            <TrashIcon size={20} color="#dc2626" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))
                        )}
            </View>


            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BuildingLibraryIcon size={20} color="#10b981" />
                    <Text style={styles.cardTitle}>
                        {isEditing ? "Chỉnh sửa tài khoản" : "Thêm tài khoản mới"}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.toggleButton}
                    onPress={toggleForm}
                >
                    <Text style={styles.toggleButtonText}>
                        {isAdding || isEditing ? "Ẩn biểu mẫu" : "Hiển thị biểu mẫu"}
                    </Text>
                </TouchableOpacity>

                {(isAdding || isEditing) && (
                    <View style={styles.formContainer}>
                        <View style={styles.formItem}>
                            <Text style={styles.formLabel}>Tên ngân hàng</Text>
                            <TextInput
                                value={bankName}
                                onChangeText={(text) => {
                                    if (validateVietnameseName(text)) {
                                        setBankName(text);
                                        setBankNameError('');
                                    } else {
                                        setBankNameError('Chỉ nhập chữ cái, không chứa số hoặc ký tự đặc biệt.');
                                    }
                                }}
                                placeholder="VD: Vietcombank"
                                style={styles.input}
                            />
                            {bankNameError ? <Text style={styles.errorText}>{bankNameError}</Text> : null}
                        </View>

                        <View style={styles.formItem}>
                            <Text style={styles.formLabel}>Số tài khoản</Text>
                            <TextInput
                                value={bankAccountNumber}
                                onChangeText={(text) => {
                                    if (validateBankAccountNumber(text)) {
                                        setBankAccountNumber(text);
                                        setAccountNumberError('');
                                    } else {
                                        setAccountNumberError('Chỉ nhập số, tối đa 16 chữ số.');
                                    }
                                }}
                                placeholder="Nhập số tài khoản"
                                keyboardType="numeric"
                                style={styles.input}
                            />
                            {accountNumberError ? <Text style={styles.errorText}>{accountNumberError}</Text> : null}
                        </View>

                        <View style={styles.formItem}>
                            <Text style={styles.formLabel}>Tên chủ tài khoản</Text>
                            <TextInput
                                value={accountOwnerName}
                                onChangeText={(text) => {
                                    if (validateVietnameseName(text)) {
                                        setAccountOwnerName(text);
                                        setAccountOwnerError('');
                                    } else {
                                        setAccountOwnerError('Chỉ nhập chữ cái, không chứa số hoặc ký tự đặc biệt.');
                                    }
                                }}
                                placeholder="Nhập tên chủ tài khoản"
                                style={styles.input}
                            />
                            {accountOwnerError ? <Text style={styles.errorText}>{accountOwnerError}</Text> : null}
                        </View>

                        <View style={styles.buttonContainer}>
                            <Button
                                title={isEditing ? "Cập nhật tài khoản" : "Thêm tài khoản"}
                                onPress={isEditing ? handleUpdateAccount : handleAddAccount}
                                loading={loading}
                            />
                        </View>
                    </View>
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
    accountItem: {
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
    accountItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: "#d1fae5",
    },
    accountInfo: {
        flex: 1,
    },
    accountOwnerName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1f2937",
    },
    accountDetails: {
        fontSize: 14,
        color: "#6b7280",
        marginTop: 4,
    },
    accountActions: {
        flexDirection: "row",
        gap: 12,
    },
    actionButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: "#ecfdf5",
    },
    noAccountsText: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        marginVertical: 16,
    },
    toggleButton: {
        backgroundColor: "#10b981",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    toggleButtonText: {
        color: "#ffffff",
        fontWeight: "600",
        fontSize: 14,
    },
    formContainer: {
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    formItem: {
        marginBottom: 16,
    },
    formLabel: {
        fontSize: 14,
        fontWeight: "500",
        color: "#047857",
        marginBottom: 4,
    },
    input: {
        borderWidth: 2,
        borderColor: "#a7f3d0",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 15,
        color: "#1f2937",
    },
    buttonContainer: {
        marginHorizontal: 16,
        marginVertical: 8,
    },
    errorText: {
        color: '#D32F2F',
        fontSize: 12,
        marginTop: 4,
        fontStyle: 'italic',
    }
});

export default BankAccountManagementScreen;