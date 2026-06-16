import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import type { RootStackParamList } from '../types';
import { Colors } from '../theme';
import { HomeScreen } from '../features/home/HomeScreen';
import { MinimapScreen } from '../features/minimap/MinimapScreen';
import { TeleportScreen } from '../features/teleport/TeleportScreen';
import { RouteSelectionScreen } from '../features/routes/RouteSelectionScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { ToastStack } from '../components/ui/ToastStack';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              animation: 'fade',
              contentStyle: { backgroundColor: Colors.background },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen
              name="Minimap"
              component={MinimapScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="Teleport"
              component={TeleportScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="RouteSelection"
              component={RouteSelectionScreen}
              options={{ animation: 'fade_from_bottom', presentation: 'modal' }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ animation: 'slide_from_right' }}
            />
          </Stack.Navigator>
          <ToastStack />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
