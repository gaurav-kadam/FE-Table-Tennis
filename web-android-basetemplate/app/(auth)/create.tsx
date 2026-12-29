import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import {
  Image,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { Button, TextInput } from 'react-native-paper';

import { useTheme } from '../../theme/themeContext';

import UserService from '../../services/users/user.Service';

export default function CreateUserScreen() {

  const theme = useTheme();

  const router = useRouter();

  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const [name, setName] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);

  const handleCreateUser = async () => {

    try {

      setError('');

      if (
        !name ||
        !email ||
        !password
      ) {

        setError(
          'All fields are required'
        );

        return;
      }

      setLoading(true);

      await UserService.register(name, email, password);

      router.back();

    } catch (err: any) {

      console.log(
        err?.response?.data
      );

      setError(
        err?.response?.data?.message ||
        'Failed to create user'
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        minHeight: '100%',
        flexDirection: isMobile ? 'column' : 'row',
        backgroundColor: '#F3F8FB',
      }}
      showsVerticalScrollIndicator={false}
    >
      {!isMobile && (
        <View
          style={{
            flex: 1.05,
            minHeight: 720,
            alignItems: 'center',
            justifyContent: 'center',
            padding: theme.spacing.xl,
            overflow: 'hidden',
          }}
        >
          <Image
            source={require('../../assets/images/table-tennis-login-hero.jpg')}
            resizeMode="cover"
            blurRadius={2}
            style={{
              position: 'absolute',
              top: -8,
              right: -8,
              bottom: -8,
              left: -8,
              width: 'auto',
              height: 'auto',
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: 'rgba(2, 24, 39, 0.18)',
            }}
          />
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 52,
              fontWeight: '700',
              textAlign: 'center',
              letterSpacing: 1,
              textShadowColor: 'rgba(0, 0, 0, 0.5)',
              textShadowOffset: { width: 0, height: 3 },
              textShadowRadius: 10,
            }}
          >
            TABLE TENNIS
          </Text>
        </View>
      )}

      <View
        style={{
          flex: 1,
          minHeight: isMobile ? 720 : undefined,
          justifyContent: 'center',
          alignItems: 'center',
          padding: isMobile ? theme.spacing.lg : theme.spacing.xl * 2,
          backgroundColor: '#F3F8FB',
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            left: 0,
            height: 5,
            backgroundColor: '#0891B2',
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 360,
            height: 360,
            borderRadius: 180,
            borderWidth: 58,
            borderColor: 'rgba(8, 145, 178, 0.055)',
            top: -170,
            right: -150,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 240,
            height: 240,
            borderRadius: 120,
            borderWidth: 42,
            borderColor: 'rgba(14, 116, 144, 0.045)',
            bottom: -110,
            left: -100,
          }}
        />

        <View style={{ width: '100%', maxWidth: 460 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.sm,
              marginBottom: theme.spacing.lg,
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#E0F2FE',
              }}
            >
              <Ionicons name="person-add-outline" size={21} color="#0369A1" />
            </View>
            <View>
              <Text
                style={{
                  color: '#0C4A6E',
                  fontSize: 12,
                  fontWeight: '700',
                  letterSpacing: 1.4,
                }}
              >
                TABLE TENNIS OPERATIONS
              </Text>
              <Text style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                Authorized account registration
              </Text>
            </View>
          </View>

          <View style={{ marginBottom: theme.spacing.xl }}>
            <Text
              style={{
                color: '#082F49',
                fontSize: 36,
                lineHeight: 43,
                fontWeight: '700',
                letterSpacing: -0.8,
              }}
            >
              Create your account
            </Text>
            <Text
              style={{
                color: '#5D7184',
                fontSize: 15,
                lineHeight: 23,
                marginTop: theme.spacing.sm,
              }}
            >
              Set up your profile to access tournament and match operations.
            </Text>
          </View>

          <View style={{ gap: theme.spacing.md }}>
            <TextInput
              mode="outlined"
              label="Full name"
              placeholder="Enter full name"
              value={name}
              onChangeText={setName}
              style={{
                backgroundColor: '#FFFFFF',
              }}
            />

            <TextInput
              mode="outlined"
              label="Email address"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              style={{
                backgroundColor: '#FFFFFF',
              }}
            />

            <TextInput
              mode="outlined"
              label="Password"
              placeholder="Create a secure password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              error={Boolean(error)}
              style={{
                backgroundColor: '#FFFFFF',
              }}
            />

            <View
              style={{
                flexDirection: 'row',
                gap: theme.spacing.md,
                marginTop: theme.spacing.xs,
              }}
            >
              <Button
                mode="contained"
                icon="account-plus"
                onPress={handleCreateUser}
                style={{ flex: 1 }}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create account'}
              </Button>

              <Button
                mode="outlined"
                icon="arrow-left"
                onPress={() => router.back()}
                style={{ flex: 1 }}
              >
                Back to login
              </Button>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: theme.spacing.md,
              }}
            >
              <Ionicons name="shield-checkmark-outline" size={15} color="#64748B" />
              <Text style={{ color: '#64748B', fontSize: 12 }}>
                Your account information is securely protected
              </Text>
            </View>
          </View>
        </View>
      </View>

    </ScrollView>
  );
}
