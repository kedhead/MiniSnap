// app/_layout.tsx
// Root layout with tab navigation

import React from 'react';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const ACCENT = '#FF8C1A';
const BG = '#0a0a0a';
const TAB_BG = '#111111';
const INACTIVE = '#555';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: ACCENT,
          tabBarInactiveTintColor: INACTIVE,
          tabBarStyle: {
            backgroundColor: TAB_BG,
            borderTopColor: '#222',
            borderTopWidth: 0.5,
            paddingBottom: 6,
            paddingTop: 4,
            height: 88,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: BG,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '700',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Capture',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="camera" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="gallery"
          options={{
            title: 'Gallery',
            headerTitle: 'Gallery',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="images" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tips"
          options={{
            title: 'Tips',
            headerTitle: 'Tips',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bulb" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            headerTitle: 'Settings',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings" size={size} color={color} />
            ),
          }}
        />
        {/* Hide the dynamic photo route from tabs */}
        <Tabs.Screen
          name="photo/[id]"
          options={{
            href: null,
            headerTitle: 'Photo',
            headerBackTitle: 'Gallery',
          }}
        />
      </Tabs>
    </>
  );
}
