import React, { useState } from "react";
import {
  View,
  Text,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import { detectCccdFromImage } from "../../../api/DriverInfo/readImg";
import { updateImage } from "../../../api/DriverInfo/saveImg";
import { updatePersonalData } from "../../../api/DriverInfo/updateCccd";

import InputField from "../../../components/SignIUComponents/InputField";
import Button from "../../../components/SignIUComponents/Button";
import Header from "../../../components/Header/Header";
import DatePickerField from "../../../components/ProfileDriver/DatePickerField";
import ImagePickerComponent from "../../../components/ProfileDriver/ImagePicker";

const UpdatePersonalDocument = ({ route }) => {
  const navigation = useNavigation();

  const {
    issueDate: paramIssueDate,
    createAt: paramCreateAt,
    frontPhoto: paramFrontPhoto,
    backPhoto: paramBackPhoto,
    id: paramIdentifierNumber,
  } = route.params || {};

  function parseDate(str) {
    if (!str) return new Date();
    const d = new Date(str);
    return isNaN(d) ? new Date() : d;
  }

  const [identifierNumber, setIdentifierNumber] = useState(paramIdentifierNumber || "");
  const [issueDate, setIssueDate] = useState(parseDate(paramIssueDate));
  const [errors, setErrors] = useState({});
  // const [expiryDate, setExpiryDate] = useState(parseDate(paramExpiryDate));
  // const [showIssuePicker, setShowIssuePicker] = useState(false);
  // const [showExpiryPicker, setShowExpiryPicker] = useState(false);
  const [frontImage, setFrontImage] = useState({ uri: paramFrontPhoto });
  const [backImage, setBackImage] = useState({ uri: paramBackPhoto });
  const [loading, setLoading] = useState(false);
  const [frontLoading, setFrontLoading] = useState(false);
  const [backLoading, setBackLoading] = useState(false);

  const formatDate = (date) => {
    const d = date instanceof Date ? date : new Date(date);
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  };

  const parseDateFromString = (str) => {
    if (!str) return new Date();
    if (str.includes("/")) {
      const parts = str.split("/");
      if (parts.length === 3) {
        return new Date(+parts[2], parts[1] - 1, +parts[0]);
      }
    } else if (str.includes("-")) {
      return new Date(str);
    }
    if (str.length === 8) {
      const day = parseInt(str.substring(0, 2));
      const month = parseInt(str.substring(2, 4)) - 1;
      const year = parseInt(str.substring(4, 8));
      return new Date(year, month, day);
    }
    return new Date();
  };
  const handleDetectFromImage = async (image) => {
  try {
    if (!image?.uri) {
      Alert.alert("Lỗi", "Không có ảnh để nhận dạng.");
      return;
    }

    const formData = new FormData();
    formData.append("image", {
      uri: image.uri,
      name: "license.jpg",
      type: "image/jpeg",
    });

    const response = await detectCccdFromImage(formData);

    console.log("Kết quả nhận dạng ảnh:", response);

    const result = response.result || {};
    const idNumber = result["Mã số CCCD"];
    const rawIssueDate = result["Ngày cấp"];

    if (idNumber) {
      setIdentifierNumber(idNumber);
    }

    if (rawIssueDate) {
      const cleanDate = rawIssueDate.split(" ")[0]; 
      setIssueDate(parseDateFromString(cleanDate));
    } else {
      Alert.alert("Thông báo", "Không trích xuất được ngày cấp.");
    }

  } catch (error) {
    console.error("Lỗi nhận dạng ảnh:", error);
    Alert.alert("Lỗi", "Không thể trích xuất dữ liệu từ ảnh.");
  }
};

  const validateForm = () => {
    const currentDate = new Date();
    const newErrors = {};

    if (!identifierNumber.trim()) {
      newErrors.identifierNumber = "Vui lòng nhập số giấy phép.";
    } else if (!/^[a-zA-Z0-9]+$/.test(identifierNumber)) {
      newErrors.identifierNumber = "Số giấy phép không hợp lệ (chỉ chứa chữ và số).";
    }

    if (!issueDate || isNaN(issueDate.getTime())) {
      newErrors.issueDate = "Ngày cấp không hợp lệ.";
    } else if (issueDate > currentDate) {
      newErrors.issueDate = "Ngày cấp không được lớn hơn ngày hiện tại.";
    }

    if (!frontImage?.uri) {
      newErrors.frontImage = "Vui lòng chọn ảnh mặt trước.";
    }

    if (!backImage?.uri) {
      newErrors.backImage = "Vui lòng chọn ảnh mặt sau.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  const handleUpdate = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);

      let frontPhotoUrl = frontImage.uri;
      let backPhotoUrl = backImage.uri;

      if (frontImage.file) {
        const formData = new FormData();
        formData.append("newImage", {
          uri: frontImage.file.uri,
          name: "front.jpg",
          type: "image/jpeg",
        });
        formData.append("oldUrl", paramFrontPhoto);
        const result = await updateImage(formData);
        frontPhotoUrl = result;
      }

      if (backImage.file) {
        const formData = new FormData();
        formData.append("newImage", {
          uri: backImage.file.uri,
          name: "back.jpg",
          type: "image/jpeg",
        });
        formData.append("oldUrl", paramBackPhoto);
        const result = await updateImage(formData);
        backPhotoUrl = result;
      }

      const createAtNow = formatDate(new Date());

      const updatedData = {
        identifierNumber,
        issueDate: formatDate(issueDate),
        createAt: createAtNow,
        frontPhoto: frontPhotoUrl,
        backPhoto: backPhotoUrl,
      };

      await updatePersonalData(updatedData);

      Alert.alert("Thành công", "Cập nhật giấy phép thành công!");
      navigation.replace("Document");
    } catch (error) {
      console.error("Lỗi cập nhật giấy phép:", error);
      Alert.alert("Lỗi", "Không thể cập nhật giấy phép.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Header value="Cập nhật giấy tờ cá nhân" />

      <InputField
        label="Số giấy phép"
        value={identifierNumber}
        onChangeText={(text) => {
          setIdentifierNumber(text);
          setErrors((prev) => ({ ...prev, identifierNumber: null }));
        }}
        error={errors.identifierNumber}
      />

      <DatePickerField
        label="Ngày cấp"
        date={issueDate}
        onChangeDate={(date) => {
          setIssueDate(date);
          setErrors((prev) => ({ ...prev, issueDate: null }));
        }}
        error={errors.issueDate}
      />

      <ImagePickerComponent
        imageUri={frontImage?.uri}
        onImageChange={(uri) => {
          setFrontImage({ uri });
          setErrors((prev) => ({ ...prev, frontImage: null }));
          if (uri) handleDetectFromImage({ uri });
        }}
        label="Ảnh mặt trước"
        isLoading={frontLoading}
        onLoadingChange={setFrontLoading}
        guideText="Vui lòng tải lên ảnh mặt trước của căn cước công dân, đảm bảo ảnh rõ nét."
      />
      {errors.frontImage && (
        <Text className="text-red-500 text-sm mt-1">{errors.frontImage}</Text>
      )}

      <ImagePickerComponent
        imageUri={backImage?.uri}
        onImageChange={(uri) => {
          setBackImage({ uri });
          setErrors((prev) => ({ ...prev, backImage: null }));
        }}
        label="Ảnh mặt sau"
        isLoading={backLoading}
        onLoadingChange={setBackLoading}
        guideText="Vui lòng tải lên ảnh mặt trước của căn cước công dân, đảm bảo ảnh rõ nét."
      />
      {errors.backImage && (
        <Text className="text-red-500 text-sm mt-1">{errors.backImage}</Text>
      )}

      <Button title="Cập nhật giấy tờ" onPress={handleUpdate} loading={loading} />
    </ScrollView>
  );
};

export default UpdatePersonalDocument;
