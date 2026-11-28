import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, DefaultTheme, NavigationContainer, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp, createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { IconButton } from './src/components/IconButton';
import { PreferencesProvider, usePreferences } from './src/context/PreferencesContext';
import { ProfileProvider, useProfile } from './src/context/ProfileContext';
import { RootStackParamList } from './src/navigation/types';
import GameScreen from './src/screens/GameScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import RulesScreen from './src/screens/RulesScreen';
import ResultsScreen from './src/screens/ResultsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Theme toggle, sound toggle and profile icon, shown in the Home header (the navigation area). */
function HomeHeaderRight() {
  const { colors, isDark, soundEnabled, toggleTheme, toggleSound } = usePreferences();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={styles.headerRight}>
      <IconButton
        name={soundEnabled ? 'volume-high' : 'volume-mute'}
        label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        color={colors.text}
        onPress={toggleSound}
      />
      <IconButton
        name={isDark ? 'sunny' : 'moon'}
        label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        color={colors.text}
        onPress={toggleTheme}
      />
      <IconButton name="person-circle" size={30} label="Open profile" color={colors.primary} onPress={() => navigation.navigate('Profile')} />
    </View>
  );
}

function Root() {
  const { ready: prefsReady, isDark, colors } = usePreferences();
  const { ready: profileReady, profile } = useProfile();

  if (!prefsReady || !profileReady) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerTitleStyle: { fontWeight: '800' } }}>
        {!profile ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: '502', headerRight: () => <HomeHeaderRight />, headerTitleAlign: 'left' }}
        />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
        <Stack.Screen name="Rules" component={RulesScreen} options={{ title: 'How to Play' }} />
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'Game History' }} />
        <Stack.Screen name="Game" component={GameScreen} options={{ headerShown: false, gestureEnabled: true, animation: 'fade' }} />
        <Stack.Screen
          name="Results"
          component={ResultsScreen}
          options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }}
        />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <ProfileProvider>
          <Root />
        </ProfileProvider>
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
