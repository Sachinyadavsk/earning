
import React, { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SplashScreen from './src/screens/SplashScreen';
import AppNavigation from './src/navigation/AppNavigation';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import useAppActivity from './src/hooks/useAppActivity';
import InternetConnection from './src/components/InternetConnection';
import { StyleSheet, View } from 'react-native';
import OnboardingScreen from './src/screens/OnboardingScreen';

const AppContent = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const {
    token,
    loading: authLoading,
    isAuthenticated,
    user
  } = useAuth();

  const userId = user?.id ?? null;
  useAppActivity(userId, token);

  useEffect(() => {
    if (authLoading) return;

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, [authLoading]);

  if (showSplash || authLoading) {
    return (
      <>
        <SplashScreen />
        <InternetConnection />
      </>
    );
  }

  // Show Onboarding Screen
  if (showOnboarding) {
    return (
      <>
        <OnboardingScreen
          onComplete={() => setShowOnboarding(false)}
        />
        <InternetConnection />
      </>
    );
  }

  return (
    <View style={styles.container}>
      <AppNavigation />

      {/* Global Internet Connection Checker */}
      <InternetConnection />
    </View>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});