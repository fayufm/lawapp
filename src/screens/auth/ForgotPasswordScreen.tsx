import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input } from '../../components/common';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { isValidEmail } from '../../utils';
import { NavigationProps } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function ForgotPasswordScreen({ navigation }: NavigationProps<'ForgotPassword'>) {
  const { sendResetCode } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendResetCode = async () => {
    if (!email) {
      Alert.alert('错误', '请输入邮箱地址');
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert('错误', '请输入有效的邮箱地址');
      return;
    }

    setLoading(true);
    try {
      await sendResetCode(email);
      
      Alert.alert(
        '验证码已发送',
        `验证码已发送到 ${email}，请查收邮件并输入验证码。`,
        [
          {
            text: '确定',
            onPress: () => navigation.navigate('VerifyResetCode', { email })
          }
        ]
      );
    } catch (error) {
      Alert.alert('发送失败', '验证码发送失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>忘记密码</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail-outline" size={64} color={COLORS.primary} />
        </View>

        <Text style={styles.title}>重置密码</Text>
        <Text style={styles.description}>
          请输入您的注册邮箱，我们将发送验证码到您的邮箱用于重置密码。
        </Text>

        <View style={styles.form}>
          <Input
            placeholder="请输入注册邮箱"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
            style={styles.emailInput}
          />

          <Button
            title={loading ? '发送中...' : '发送验证码'}
            onPress={handleSendResetCode}
            loading={loading}
            style={styles.sendButton}
          />

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.backToLoginText}>返回登录</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  form: {
    width: '100%',
  },
  emailInput: {
    marginBottom: SPACING.lg,
  },
  sendButton: {
    marginBottom: SPACING.lg,
  },
  backToLogin: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  backToLoginText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
