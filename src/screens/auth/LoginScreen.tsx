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
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../../components/common';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { isValidEmail } from '../../utils';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('错误', '请填写邮箱和密码');
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert('错误', '请输入有效的邮箱地址');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      Alert.alert('登录失败', error instanceof Error ? error.message : '未知错误');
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
        <Text style={styles.title}>法咨</Text>
        <Text style={styles.subtitle}>连接律师与客户的专业平台</Text>
      </View>

      <View style={styles.form}>
        <Input
          placeholder="邮箱"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          leftIcon="mail-outline"
        />
        
        <Input
          placeholder="密码"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          leftIcon="lock-closed-outline"
        />

        <Button
          title={loading ? '登录中...' : '登录'}
          onPress={handleLogin}
          loading={loading}
          style={styles.loginButton}
        />

        <TouchableOpacity
          style={styles.forgotPasswordButton}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text style={styles.forgotPasswordText}>忘记密码？</Text>
        </TouchableOpacity>

        <Button
          title="还没有账号？立即注册"
          onPress={() => navigation.navigate('Register')}
          variant="text"
          style={styles.registerButton}
        />
        
        <View style={styles.agreementContainer}>
          <Text style={styles.agreementText}>
            使用本应用即表示您同意我们的
            <Text 
              style={styles.agreementLink}
              onPress={() => navigation.navigate('TermsOfService')}
            >
              用户协议
            </Text>
            和
            <Text 
              style={styles.agreementLink}
              onPress={() => navigation.navigate('PrivacyPolicy')}
            >
              隐私政策
            </Text>
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.lg,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
  form: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  loginButton: {
    marginTop: SPACING.md,
  },
  forgotPasswordButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.md,
  },
  forgotPasswordText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  registerButton: {
    marginTop: SPACING.md,
  },
  agreementContainer: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  agreementText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  agreementLink: {
    color: COLORS.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
