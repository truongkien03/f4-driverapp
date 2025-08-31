import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Alert, ActivityIndicator, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    ArrowLeftIcon,
    BanknotesIcon,
    CreditCardIcon,
    BuildingLibraryIcon,
    ClockIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    WalletIcon,
    QrCodeIcon
} from 'react-native-heroicons/outline';
import Button from '../../../components/SignIUComponents/Button';
import { getWallet } from '../../../api/wallet/wallet'
import { getRecentDeposits, createDeposit } from '../../../api/wallet/transaction';

const DepositScreen = ({ navigation }) => {
    const [amount, setAmount] = useState('');
    const [selectedMethod, setSelectedMethod] = useState('bank');
    const [loading, setLoading] = useState(false);
    const [showQRCode, setShowQRCode] = useState(false);
    const [currentBalance, setCurrentBalance] = useState(0);
    const [recentDeposits, setRecentDeposits] = useState([]);
    const [driverId, setDriverId] = useState('');
    const [token, setToken] = useState('');

    const minDeposit = 50000;


    const depositMethods = [
        {
            id: 'bank',
            name: 'Chuyển khoản ngân hàng',
            icon: <BuildingLibraryIcon size={24} color='#10b981' />,
            fee: '0đ',
            time: '1-24 giờ',
        },
        {
            id: 'ewallet',
            name: 'Ví điện tử',
            icon: <WalletIcon size={24} color='#10b981' />,
            fee: '0đ',
            time: 'Tức thì',
        },
    ];

    const bankInfo = {
        name: 'NGÂN HÀNG TMCP CÔNG THƯƠNG VIỆT NAM (VIETINBANK)',
        accountNumber: '1234567890',
        accountName: 'CÔNG TY TNHH VẬN TẢI F4DELIVERY',
        branch: 'Chi nhánh Hà Nội',
        content: 'NAP [SĐT của bạn]',
    };


    useEffect(() => {
        const fetchAuthData = async () => {
            try {
                const storedDriverId = await AsyncStorage.getItem('driverID');
                const storedToken = await AsyncStorage.getItem('token');
                // console.log(`Driver ID: ${storedDriverId}, Token: ${token}`);

                if (storedDriverId && storedToken) {
                    setDriverId(storedDriverId);
                    setToken(storedToken);
                    fetchWallet(storedDriverId, storedToken);
                    fetchRecentDeposits(storedDriverId, storedToken);
                }
            } catch (error) {
                Alert.alert('Lỗi', 'Không thể lấy thông tin xác thực');
            }
        };
        fetchAuthData();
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


    const fetchRecentDeposits = async (driverId, token) => {
        try {
            const response = await getRecentDeposits(driverId, token);

            if (response.code === 200) {
                setRecentDeposits(response.result);
            } else {
                Alert.alert('Lỗi', response.message || 'Không thể lấy lịch sử giao dịch');
            }
        } catch (error) {
            console.error("Lỗi khi fetch:", error);
            Alert.alert('Lỗi', 'Không thể lấy lịch sử giao dịch');
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
    };

    const handleAmountChange = (text) => {
        const numericValue = text.replace(/[^0-9]/g, '');
        setAmount(numericValue);
    };

    const handleQuickAmount = (value) => {
        setAmount(value.toString());
    };

    const handleDeposit = async () => {
        const depositAmount = Number.parseInt(amount);

        if (!amount || depositAmount < minDeposit) {
            Alert.alert('Lỗi', `Số tiền nạp tối thiểu là ${formatCurrency(minDeposit)}`);
            return;
        }

        if (selectedMethod === 'bank') {
            setShowQRCode(true);
        }

        Alert.alert(
            'Xác nhận nạp tiền',
            `Bạn có chắc chắn muốn nạp ${formatCurrency(depositAmount)}?`,
            [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Xác nhận', onPress: () => processDeposit() },
            ]
        );
    };

    const processDeposit = async () => {
        setLoading(true);
        try {
            const payload = {
                driverId,
                amount: Number.parseInt(amount),
                bankName: selectedMethod === 'bank' ? bankInfo.name : '',
                bankAccountNumber: selectedMethod === 'bank' ? bankInfo.accountNumber : '',
                accountOwnerName: selectedMethod === 'bank' ? bankInfo.accountName : '',
            };

            const response = await createDeposit(token, payload);
            if (response.code === 1000) {
                Alert.alert(
                    'Thành công',
                    'Yêu cầu nạp tiền đã được gửi. Chúng tôi sẽ xử lý trong thời gian sớm nhất.',
                    [{ text: 'OK', onPress: () => setShowQRCode(false) }]
                );
                setAmount('');
                fetchWallet(driverId, token);
                fetchRecentDeposits(driverId, token);
            } else {
                Alert.alert('Lỗi', response.message);
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể xử lý yêu cầu nạp tiền');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        Alert.alert('Đã sao chép', `${text} đã được sao chép vào clipboard`);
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

    const renderBankTransferInfo = () => {
        if (selectedMethod !== 'bank') return null;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BuildingLibraryIcon size={20} color='#10b981' />
                    <Text style={styles.cardTitle}>Thông tin chuyển khoản</Text>
                </View>

                <View style={styles.bankInfoContainer}>
                    <View style={styles.bankInfoItem}>
                        <Text style={styles.bankInfoLabel}>Ngân hàng:</Text>
                        <View style={styles.bankInfoValueContainer}>
                            <Text style={styles.bankInfoValue}>{bankInfo.name}</Text>
                            <TouchableOpacity onPress={() => copyToClipboard(bankInfo.name)}>
                                <Text style={styles.copyText}>Sao chép</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.bankInfoItem}>
                        <Text style={styles.bankInfoLabel}>Số tài khoản:</Text>
                        <View style={styles.bankInfoValueContainer}>
                            <Text style={styles.bankInfoValue}>{bankInfo.accountNumber}</Text>
                            <TouchableOpacity onPress={() => copyToClipboard(bankInfo.accountNumber)}>
                                <Text style={styles.copyText}>Sao chép</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.bankInfoItem}>
                        <Text style={styles.bankInfoLabel}>Chủ tài khoản:</Text>
                        <View style={styles.bankInfoValueContainer}>
                            <Text style={styles.bankInfoValue}>{bankInfo.accountName}</Text>
                            <TouchableOpacity onPress={() => copyToClipboard(bankInfo.accountName)}>
                                <Text style={styles.copyText}>Sao chép</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.bankInfoItem}>
                        <Text style={styles.bankInfoLabel}>Chi nhánh:</Text>
                        <Text style={styles.bankInfoValue}>{bankInfo.branch}</Text>
                    </View>

                    <View style={styles.bankInfoItem}>
                        <Text style={styles.bankInfoLabel}>Nội dung CK:</Text>
                        <View style={styles.bankInfoValueContainer}>
                            <Text style={styles.bankInfoValue}>{bankInfo.content}</Text>
                            <TouchableOpacity onPress={() => copyToClipboard(bankInfo.content)}>
                                <Text style={styles.copyText}>Sao chép</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.qrCodeContainer}>
                        <TouchableOpacity
                            style={styles.qrButton}
                            onPress={() => setShowQRCode(!showQRCode)}
                        >
                            <QrCodeIcon size={20} color='#ffffff' />
                            <Text style={styles.qrButtonText}>
                                {showQRCode ? 'Ẩn mã QR' : 'Hiển thị mã QR'}
                            </Text>
                        </TouchableOpacity>

                        {showQRCode && (
                            <View style={styles.qrContainer}>
                                <Image
                                    source={{ uri: "https://img.vietqr.io/image/970415-0337948102-compact2.png" }}
                                    style={styles.qrImage}
                                    resizeMode="contain"
                                />
                                <Text style={styles.qrText}>Quét mã QR để chuyển khoản</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.noteContainer}>
                        <Text style={styles.noteText}>
                            <Text style={styles.noteBold}>Lưu ý:</Text> Vui lòng chuyển đúng nội dung chuyển khoản để hệ thống có thể xác nhận giao dịch của bạn. Thời gian xử lý từ 5 phút đến 24 giờ tùy theo ngân hàng.
                        </Text>
                    </View>
                </View>
            </View>
        );
    };

    const handleBackPress = () => {
        navigation.goBack();
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
                    <ArrowLeftIcon size={24} color='#ffffff' />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Nạp tiền</Text>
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
                        Nạp tối thiểu: {formatCurrency(minDeposit)}
                    </Text>
                </View>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <BanknotesIcon size={20} color='#10b981' />
                    <Text style={styles.cardTitle}>Số tiền muốn nạp</Text>
                </View>

                <View style={styles.inputContainer}>
                    <TextInput
                        value={amount ? formatCurrency(Number.parseInt(amount)) : ''}
                        onChangeText={handleAmountChange}
                        placeholder='Nhập số tiền'
                        keyboardType='numeric'
                        style={styles.amountInput}
                        placeholderTextColor='#9ca3af'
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
                    <CreditCardIcon size={20} color='#10b981' />
                    <Text style={styles.cardTitle}>Phương thức nạp tiền</Text>
                </View>

                {depositMethods.map((method) => (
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

            {renderBankTransferInfo()}

            <View style={styles.buttonContainer}>
                <Button
                    title={selectedMethod === 'bank' ? 'Tôi đã chuyển khoản' : 'Xác nhận nạp tiền'}
                    onPress={handleDeposit}
                    loading={loading}
                />
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <ClockIcon size={20} color='#10b981' />
                    <Text style={styles.cardTitle}>Lịch sử nạp tiền gần đây</Text>
                </View>

                {recentDeposits.map((item, index) => (
                    <View
                        key={item.transactionId}
                        style={[
                            styles.historyItem,
                            index < recentDeposits.length - 1 && styles.historyItemBorder,
                        ]}
                    >
                        <View style={styles.historyInfo}>
                            <Text style={styles.historyAmount}>{formatCurrency(item.amount)}</Text>
                            <Text style={styles.historyDetails}>
                                {item.method || 'Ngân hàng'} • {item.reference || item.transactionId}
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
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    qrContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    qrImage: {
        width: 200,
        height: 200,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    header: {
        backgroundColor: '#10b981',
        paddingVertical: 16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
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
        fontWeight: 'bold',
        color: '#ffffff',
    },
    balanceCard: {
        margin: 16,
        padding: 20,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#d1fae5',
        backgroundColor: '#FFFFFF',
    },
    balanceLabel: {
        fontSize: 14,
        color: '#047857',
        marginBottom: 4,
    },
    balanceAmount: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#10b981',
        marginBottom: 8,
    },
    limitBadge: {
        backgroundColor: '#a7f3d0',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    limitText: {
        fontSize: 12,
        color: '#047857',
        fontWeight: '500',
    },
    card: {
        margin: 16,
        marginTop: 8,
        padding: 20,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#d1fae5',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        marginLeft: 8,
    },
    inputContainer: {
        borderWidth: 2,
        borderColor: '#a7f3d0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
        backgroundColor: '#ffffff',
    },
    amountInput: {
        fontSize: 18,
        fontWeight: '600',
        color: '#047857',
    },
    quickAmountContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    quickAmountButton: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#a7f3d0',
    },
    quickAmountText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#047857',
    },
    methodItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderWidth: 2,
        borderColor: '#d1fae5',
        borderRadius: 12,
        marginBottom: 12,
        backgroundColor: '#ffffff',
    },
    methodItemSelected: {
        borderColor: '#10b981',
        backgroundColor: '#ecfdf5',
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    methodIconContainer: {
        width: 48,
        height: 48,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        borderWidth: 1,
        borderColor: '#a7f3d0',
    },
    methodInfo: {
        flex: 1,
    },
    methodName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    methodDetails: {
        fontSize: 14,
        color: '#059669',
    },
    methodFee: {
        fontWeight: '600',
    },
    radioButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#a7f3d0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioButtonSelected: {
        borderColor: '#10b981',
        backgroundColor: '#10b981',
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#ffffff',
    },
    bankInfoContainer: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    bankInfoItem: {
        marginBottom: 16,
    },
    bankInfoLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#047857',
        marginBottom: 4,
    },
    bankInfoValueContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    bankInfoValue: {
        fontSize: 15,
        color: '#1f2937',
        flex: 1,
    },
    copyText: {
        fontSize: 14,
        color: '#10b981',
        fontWeight: '600',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        backgroundColor: '#d1fae5',
    },
    qrCodeContainer: {
        alignItems: 'center',
        marginVertical: 16,
    },
    qrButton: {
        backgroundColor: '#10b981',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrButtonText: {
        color: '#ffffff',
        fontWeight: '600',
        marginLeft: 8,
    },
    qrImageContainer: {
        marginTop: 16,
        alignItems: 'center',
    },
    qrPlaceholder: {
        width: 200,
        height: 200,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#d1fae5',
        padding: 16,
    },
    qrText: {
        marginTop: 12,
        fontSize: 14,
        color: '#047857',
        textAlign: 'center',
    },
    noteContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        padding: 12,
    },
    noteText: {
        fontSize: 13,
        color: '#047857',
        lineHeight: 18,
    },
    noteBold: {
        fontWeight: '700',
    },
    buttonContainer: {
        marginHorizontal: 16,
        marginVertical: 8,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#d1fae5',
    },
    historyItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#d1fae5',
    },
    historyInfo: {
        flex: 1,
    },
    historyAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    historyDetails: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 4,
    },
    historyDate: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#d1fae5',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 6,
    },
});

export default DepositScreen;