import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface CodeInputProps {
  length?: number;
  value: string;
  onChangeText: (text: string) => void;
  onComplete?: (code: string) => void;
  placeholder?: string;
  error?: boolean;
  disabled?: boolean;
}

export default function CodeInput({
  length = 6,
  value,
  onChangeText,
  onComplete,
  placeholder = '•',
  error = false,
  disabled = false,
}: CodeInputProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (value.length === length && onComplete) {
      onComplete(value);
    }
  }, [value, length, onComplete]);

  const handleTextChange = (text: string, index: number) => {
    // 只允许数字
    const numericText = text.replace(/[^0-9]/g, '');
    
    if (numericText.length <= 1) {
      const newValue = value.split('');
      newValue[index] = numericText;
      const updatedValue = newValue.join('').slice(0, length);
      onChangeText(updatedValue);

      // 自动跳转到下一个输入框
      if (numericText && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace') {
      if (!value[index] && index > 0) {
        // 如果当前框为空且按退格，跳转到上一个框
        inputRefs.current[index - 1]?.focus();
      } else {
        // 删除当前字符
        const newValue = value.split('');
        newValue[index] = '';
        onChangeText(newValue.join(''));
      }
    }
  };

  const handleFocus = (index: number) => {
    setFocusedIndex(index);
  };

  const handleBlur = () => {
    setFocusedIndex(null);
  };

  const handleBoxPress = (index: number) => {
    if (!disabled) {
      inputRefs.current[index]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        {Array.from({ length }, (_, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.inputBox,
              focusedIndex === index && styles.inputBoxFocused,
              error && styles.inputBoxError,
              disabled && styles.inputBoxDisabled,
            ]}
            onPress={() => handleBoxPress(index)}
            disabled={disabled}
          >
            <TextInput
              ref={(ref) => { inputRefs.current[index] = ref; }}
              style={[
                styles.input,
                error && styles.inputError,
                disabled && styles.inputDisabled,
              ]}
              value={value[index] || ''}
              onChangeText={(text) => handleTextChange(text, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              onFocus={() => handleFocus(index)}
              onBlur={handleBlur}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
              editable={!disabled}
              placeholder={!value[index] ? placeholder : ''}
              placeholderTextColor={COLORS.text.secondary}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 300,
  },
  inputBox: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  inputBoxFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background.secondary,
  },
  inputBoxError: {
    borderColor: COLORS.error,
    backgroundColor: '#FFF5F5',
  },
  inputBoxDisabled: {
    backgroundColor: COLORS.background.secondary,
    borderColor: COLORS.border.light,
    opacity: 0.6,
  },
  input: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    textAlign: 'center',
    width: '100%',
    height: '100%',
    padding: 0,
  },
  inputError: {
    color: COLORS.error,
  },
  inputDisabled: {
    color: COLORS.text.secondary,
  },
});
