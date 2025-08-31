import instance from "../instance";


export const getWallet = async (driverID, token) => {
    try {
        const response = await instance.get(`/wallet/getWallet/${driverID}`, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        return error.response?.data || error.message
    }
}

export const fetchBankAccounts = async (driverID, token) => {
    try {
        const response = await instance.get(`/bank/getList/${driverID}`, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        return error.response?.data || error.message
    }
};

export const fetchBankDetail = async (bankId, token) => {
    try {
        const response = await instance.get(`/bank/getDetail/${bankId}`, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Fetch bank detail error:", error);
        return null;
    }
};

export const createBankAccount = async (driverID, token, data) => {
    try {
        const response = await instance.post(`/bank/create/${driverID}`, data, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Create bank account error:", error);
        return null;
    }
};

export const updateBankAccount = async (bankId, token, data) => {
    try {
        const response = await instance.put(`/bank/update/${bankId}`, data, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Update bank account error:", error);
        return null;
    }
};

export const deleteBankAccount = async (bankId, token) => {
    try {
        const response = await instance.delete(`/bank/delete/${bankId}`, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Delete bank account error:", error);
        return null;
    }
};

