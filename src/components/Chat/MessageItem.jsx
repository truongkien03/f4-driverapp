import { View, Text, Image } from "react-native";

const MessageItem = ({ item }) => {
  return (
    <View className="flex-row items-center py-2 px-4">
      <View className="relative">
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/9131/9131529.png",
          }}
          className="w-12 h-12 rounded-full"
        />

        <View className="absolute right-0 bottom-0 w-3 h-3 rounded-full bg-green-500 border border-white" />
      </View>

      <View className="flex-1 ml-3">
        <Text className="text-base font-semibold text-gray-800">
          {item.fullName}
        </Text>
        <Text className="text-sm text-gray-500">Hom nay an gi</Text>
      </View>

      <Text className="text-xs text-gray-400">Now</Text>
    </View>
  );
};

export default MessageItem;
