import React from 'react';

import {
  View,
  Text,
  ScrollView,
} from 'react-native';
import { Button ,Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';


import { useTheme } from '@/theme/themeContext';

import { useAuth } from '@/context/AuthContext';

export default function SettingsScreen() {

  const theme = useTheme();

  const { user, logout } = useAuth();

  const menuItems = [
    {
      title: 'Profile',
      icon: 'person-outline',
    },
    {
      title: 'Tournament Settings',
      icon: 'trophy-outline',
    },
    {
      title: 'Notifications',
      icon: 'notifications-outline',
    },
    {
      title: 'Theme',
      icon: 'color-palette-outline',
    },
    {
      title: 'About App',
      icon: 'information-circle-outline',
    },
  ];

  return (

    <ScrollView
      contentContainerStyle={{
        padding: theme.spacing.lg,
        gap: theme.spacing.lg,

        backgroundColor:
          theme.colors.background,
      }}
    >

      {/* ================= USER CARD ================= */}

      <Card>

        <View
          style={{
            alignItems: 'center',
          }}
        >

          <View
            style={{
              width: theme.spacing.xl * 3 - theme.spacing.lg,
              height: theme.spacing.xl * 3 - theme.spacing.lg,

              borderRadius: theme.radius.round,

              backgroundColor:
                theme.colors.primary,

              justifyContent: 'center',
              alignItems: 'center',

              marginBottom:
                theme.spacing.md,
            }}
          >

            <Ionicons
              name="person"
              size={theme.spacing.xl + theme.spacing.sm + theme.spacing.xs / 2}
              color={theme.colors.textLight}
            />

          </View>

          <Text
            style={{
              fontSize: theme.typography.sizes.h2,
              fontWeight: theme.typography.weights.heavy as any,

              color:
                theme.colors.textPrimary,
            }}
          >
            {user?.name || 'Guest User'}
          </Text>

          <Text
            style={{
              marginTop: theme.spacing.xs,

              color:
                theme.colors.textSecondary,
            }}
          >
            {user?.email}
          </Text>

        </View>

      </Card>

      {/* ================= MENU ================= */}

      <Card>

        <View
          style={{
            gap: theme.spacing.sm,
          }}
        >

          {menuItems.map((item, index) => (

            <View
              key={index}
              style={{
                flexDirection: 'row',

                alignItems: 'center',
                justifyContent: 'space-between',

                paddingVertical:
                  theme.spacing.sm,

                borderBottomWidth:
                  index !== menuItems.length - 1
                    ? theme.layout.dividerHeight
                    : 0,

                borderColor:
                  theme.colors.border,
              }}
            >

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',

                  gap: theme.spacing.md,
                }}
              >

                <Ionicons
                  name={item.icon as any}
                  size={theme.typography.sizes.h2}
                  color={
                    theme.colors.primary
                  }
                />

                <Text
                  style={{
                    fontSize:
                      theme.typography.sizes.body,

                    color:
                      theme.colors.textPrimary,
                  }}
                >
                  {item.title}
                </Text>

              </View>

              <Ionicons
                name="chevron-forward"
                size={theme.typography.sizes.h3}
                color={
                  theme.colors.textSecondary
                }
              />

            </View>
          ))}

        </View>

      </Card>

      {/* ================= LOGOUT ================= */}

<Button
  mode="contained"
  icon="logout"
  onPress={logout}
  style={{
    borderRadius: theme.radius.sm,
  }}
>
  Logout
</Button>

    </ScrollView>
  );
}
