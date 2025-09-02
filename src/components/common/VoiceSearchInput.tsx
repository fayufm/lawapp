import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import VoiceInput from './VoiceInput';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface VoiceSearchInputProps extends TextInputProps {
  onVoiceTranscript?: (text: string) => void;
  showVoiceButton?: boolean;
  language?: string;
}

const VoiceSearchInput: React.FC<VoiceSearchInputProps> = ({
  onVoiceTranscript,
  showVoiceButton = true,
  language = 'zh-CN',
  style,
  ...props
}) => {
  const [inputValue, setInputValue] = useState(props.value || '');

  const handleVoiceTranscript = (transcript: string) => {
    // 将语音转录结果设置到输入框
    setInputValue(transcript);
    
    // 触发外部回调
    if (onVoiceTranscript) {
      onVoiceTranscript(transcript);
    }
    
    // 触发TextInput的onChangeText回调
    if (props.onChangeText) {
      props.onChangeText(transcript);
    }
  };

  const handleTextChange = (text: string) => {
    setInputValue(text);
    if (props.onChangeText) {
      props.onChangeText(text);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.inputContainer}>
        <Ionicons
          name="search"
          size={20}
          color={COLORS.text.secondary}
          style={styles.searchIcon}
        />
        
        <TextInput
          {...props}
          value={inputValue}
          onChangeText={handleTextChange}
          style={styles.textInput}
          placeholderTextColor={COLORS.text.placeholder}
        />
        
        {showVoiceButton && (
          <VoiceInput
            onTranscript={handleVoiceTranscript}
            language={language}
            style={styles.voiceButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  textInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    paddingVertical: SPACING.xs,
  },
  voiceButton: {
    marginLeft: SPACING.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});

export default VoiceSearchInput;
