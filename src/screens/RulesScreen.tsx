import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { RulesContent } from '../components/RulesContent';
import { usePreferences } from '../context/PreferencesContext';

export default function RulesScreen() {
  const { colors } = usePreferences();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <RulesContent />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 22, paddingTop: 4, paddingBottom: 40 } });
