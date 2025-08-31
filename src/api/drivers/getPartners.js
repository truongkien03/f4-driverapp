import instance from "../instance";
export const getPartners = async (driverId, token) => {
  try {
    const response = await instance.get(
      `/messages/partners-with-messages/${driverId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.log("Lỗi cập nhật vị trí:", error.message);
  }
};
