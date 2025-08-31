import instance from "../instance";


export const getRecentDeposits = async (driverID, token) => {
    try {
        const response = await instance.get(`/transactions/getList/${driverID}/1`, {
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

export const createDeposit = async (token, data) => {
    try {
        const response = await instance.post(`/transactions/deposit`, data, {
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

export const createWithdraw = async (token, data) => {
    try {
        const response = await instance.post(`/transactions/withdraw`, data, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        console.log(response.data);
        return response.data;
    } catch (error) {
        return error.response?.data || error.message
    }
}

export const getRecentWithdrawals = async (driverID, token) => {
    try {
        const response = await instance.get(`/transactions/getList/${driverID}/2`, {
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

export const getTransactions = async (driverID, token) => {
    try {
        const response = await instance.get(`/transactions/getList/${driverID}`, {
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