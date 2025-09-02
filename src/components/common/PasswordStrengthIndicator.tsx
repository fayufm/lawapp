import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

export default function PasswordStrengthIndicator({ 
  password, 
  showRequirements = true 
}: PasswordStrengthIndicatorProps) {
  const requirements = [
    {
      id: 'length',
      text: '至少8位字符',
      test: (pwd: string) => pwd.length >= 8,
    },
    {
      id: 'lowercase',
      text: '包含小写字母',
      test: (pwd: string) => /[a-z]/.test(pwd),
    },
    {
      id: 'uppercase',
      text: '包含大写字母',
      test: (pwd: string) => /[A-Z]/.test(pwd),
    },
    {
      id: 'number',
      text: '包含数字',
      test: (pwd: string) => /\d/.test(pwd),
    },
  ];

  const getStrength = () => {
    const passedRequirements = requirements.filter(req => req.test(password)).length;
    
    if (passedRequirements === 0) return { level: 0, text: '很弱', color: COLORS.error };
    if (passedRequirements === 1) return { level: 1, text: '弱', color: '#FF9800' };
    if (passedRequirements === 2) return { level: 2, text: '一般', color: '#FFC107' };
    if (passedRequirements === 3) return { level: 3, text: '强', color: '#4CAF50' };
    return { level: 4, text: '很强', color: '#2E7D32' };
  };

  const strength = getStrength();

  if (!password && !showRequirements) return null;

  return (
    <View style={styles.container}>
      {password && (
        <View style={styles.strengthContainer}>
          <Text style={styles.strengthLabel}>密码强度：</Text>
          <View style={styles.strengthBars}>
            {[1, 2, 3, 4].map((level) => (
              <View
                key={level}
                style={[
                  styles.strengthBar,
                  {
                    backgroundColor: strength.level >= level ? strength.color : COLORS.border.light,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.strengthText, { color: strength.color }]}>
            {strength.text}
          </Text>
        </View>
      )}

      {showRequirements && (
        <View style={styles.requirementsContainer}>
          {requirements.map((requirement) => {
            const isPassed = requirement.test(password);
            return (
              <View key={requirement.id} style={styles.requirementItem}>
                <Ionicons
                  name={isPassed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={isPassed ? COLORS.success : COLORS.text.secondary}
                />
                <Text
                  style={[
                    styles.requirementText,
                    isPassed && styles.requirementPassed,
                  ]}
                >
                  {requirement.text}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  strengthLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginRight: SPACING.sm,
  },
  strengthBars: {
    flexDirection: 'row',
    marginRight: SPACING.sm,
  },
  strengthBar: {
    width: 20,
    height: 4,
    marginRight: 2,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  requirementsContainer: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: SPACING.md,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  requirementText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.sm,
  },
  requirementPassed: {
    color: COLORS.success,
  },
});
