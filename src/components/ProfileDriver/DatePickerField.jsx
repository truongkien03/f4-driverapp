import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Animated,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import DateTimePicker from "@react-native-community/datetimepicker";
import { CalendarDaysIcon } from "react-native-heroicons/outline";

const DatePickerField = ({
  label,
  date,
  onChangeDate,
  error = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const animated = useState(new Animated.Value(date ? 1 : 0))[0];

  const [inputValue, setInputValue] = useState(date ? formatDate(date) : '');

  useEffect(() => {
    Animated.timing(animated, {
      toValue: isFocused || inputValue ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, inputValue]);


  useEffect(() => {
    if (date) {
      setInputValue(formatDate(date));
    } else {
      setInputValue('');
    }
  }, [date]);

  const labelStyle = {
    position: 'absolute',
    left: 12,
    paddingHorizontal: 4,
    backgroundColor: '#fff',
    top: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [14, -10],
    }),
    fontSize: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [14, 10],
    }),
    color: error ? '#EF4444' : isFocused ? '#4dbccf' : '#5cbaa2',
    fontWeight: '600',
  };


  const onChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      onChangeDate(selectedDate);
      setInputValue(formatDate(selectedDate)); 
    }
  };

  const handleTextChange = (text) => {
    setInputValue(text);

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      const parts = text.split('-');
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      const newDate = new Date(y, m, d);

      // Kiểm tra ngày hợp lệ
      if (
        newDate &&
        newDate.getFullYear() === y &&
        newDate.getMonth() === m &&
        newDate.getDate() === d
      ) {
        onChangeDate(newDate);
      }
    } else {
      onChangeDate(null);
    }
  };

  return (
    <View style={[styles.container]}>
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? '#EF4444' : isFocused ? '#5cbaa2' : '#4dbccf',
          },
        ]}
      >
        <Animated.Text style={labelStyle}>{label}</Animated.Text>

        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={inputValue}
          placeholder="yyyy-MM-dd"
          onFocus={() => {
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          onChangeText={handleTextChange}
          keyboardType="numbers-and-punctuation"
          editable={true}
          maxLength={10}
        />

        <TouchableOpacity onPress={() => setShowPicker(true)} style={{ paddingLeft: 8 }}>
          <CalendarDaysIcon color="#6B46C1" size={24} />
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {showPicker && (
        <DateTimePicker
          value={date || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={onChange}
          maximumDate={new Date(2100, 11, 31)}
          minimumDate={new Date(1900, 0, 1)}
        />
      )}
    </View>
  );
};

function formatDate(date) {
  if (!date) return "";
  const d = new Date(date);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  inputWrapper: {
    position: 'relative',
    borderWidth: 1.2,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    fontSize: 20,
    color: '#111827',
    height: 32,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlignVertical: 'center',
    fontWeight: '500',
    includeFontPadding: false,
  },
  error: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 8,
  },
});

export default DatePickerField;
