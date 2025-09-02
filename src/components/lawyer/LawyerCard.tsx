import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LawyerProfile } from '../../types';
import Card from '../common/Card';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { formatPrice } from '../../utils';

interface LawyerCardProps {
  lawyer: LawyerProfile;
  onPress: (lawyer: LawyerProfile) => void;
}

export const LawyerCard: React.FC<LawyerCardProps> = React.memo(({ lawyer, onPress }) => {
  const handlePress = useCallback(() => {
    onPress(lawyer);
  }, [lawyer, onPress]);

  const displaySpecialties = useMemo(() => {
    return lawyer.specialties.slice(0, 3);
  }, [lawyer.specialties]);

  const remainingSpecialtiesCount = useMemo(() => {
    return lawyer.specialties.length > 3 ? lawyer.specialties.length - 3 : 0;
  }, [lawyer.specialties.length]);

  const formattedPrice = useMemo(() => {
    return formatPrice(lawyer.hourlyRate);
  }, [lawyer.hourlyRate]);

  const locationText = useMemo(() => {
    return `${lawyer.location.city} · ${lawyer.location.district}`;
  }, [lawyer.location.city, lawyer.location.district]);

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color={COLORS.text.secondary} />
          </View>
          
          <View style={styles.info}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{lawyer.name}</Text>
              {lawyer.verified && (
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              )}
            </View>
            <Text style={styles.firm} numberOfLines={1}>{lawyer.firm}</Text>
            <Text style={styles.location}>
              {locationText}
            </Text>
          </View>
          
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{lawyer.rating}</Text>
          </View>
        </View>
        
        <View style={styles.specialties}>
          {displaySpecialties.map((specialty, index) => (
            <View key={index} style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{specialty}</Text>
            </View>
          ))}
          {remainingSpecialtiesCount > 0 && (
            <Text style={styles.moreSpecialties}>
              +{remainingSpecialtiesCount}
            </Text>
          )}
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.experience}>{lawyer.experience}年经验</Text>
          <Text style={styles.price}>{formattedPrice}/小时</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    marginBottom: 0,
  },
  header: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginRight: SPACING.xs,
  },
  firm: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
  location: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginLeft: SPACING.xs,
  },
  specialties: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  specialtyTag: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  specialtyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '500',
  },
  moreSpecialties: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  experience: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  price: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
