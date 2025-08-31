import React, { useEffect, useState } from "react";
import { View, TextInput, Button, Text, ScrollView } from "react-native";
import { useSocket } from "../../context/SocketContext";
const TestChatScreen = () => {
  const [input, setInput] = useState("");
  const { sendMessage, messages } = useSocket();
  const receiverId = "836afbbf-081f-4ffb-ba8c-00180920c099";
  const handleSend = () => {
    if (input.trim() !== "") {
      sendMessage(receiverId, input);
      setInput("");
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <ScrollView style={{ flex: 1, marginBottom: 12 }}>
        {messages.map((msg, index) => (
          <Text key={index} style={{ marginBottom: 6 }}>
            <Text style={{ fontWeight: "bold" }}>{msg.senderId}: </Text>
            {msg.content}
          </Text>
        ))}
      </ScrollView>

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <TextInput
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 8,
            marginRight: 8,
          }}
          placeholder="Nhập tin nhắn..."
          value={input}
          onChangeText={setInput}
        />
        <Button title="Gửi" onPress={handleSend} />
      </View>
    </View>
  );
};

export default TestChatScreen;
