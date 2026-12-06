import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { globalStyles } from '../styles/globalStyles';
import { colors } from '../styles/theme';

export default function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightComponent,
}) {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View style={globalStyles.topHeaderContainer}>
      <View style={globalStyles.headerLeftGroup}>
        {showBack && (
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
        )}
        <View style={globalStyles.headerTitles}>
          <Text style={globalStyles.headerMainTitle}>{title}</Text>
          {subtitle ? (
            <Text style={globalStyles.headerSubtitle}>{subtitle}</Text>
          ) : null}
        </View>
      </View>

      {rightComponent ? <View>{rightComponent}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  backArrow: {
    color: colors.white,
    fontSize: 22,
    fontWeight: 'bold',
  },
});
