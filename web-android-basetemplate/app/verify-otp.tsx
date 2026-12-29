import React, { useState } from 'react';
import { ImageBackground, Platform, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Icon, Text, TextInput } from 'react-native-paper';

import { OTP_COPY } from '@/constants/auth';
import { useAuth } from '@/context/AuthContext';
import { defaultPathForRole, normalizeRole } from '@/config/navigation';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';
import { theme } from '@/theme/theme';

const loginColors = tokens.colors.login;
const loginLayout = tokens.layout.login;

const glassEffect = Platform.select({
  web: {
    backdropFilter: `blur(${loginLayout.blurRadius}px)`,
    WebkitBackdropFilter: `blur(${loginLayout.blurRadius}px)`,
  } as any,
  default: {},
});

export default function VerifyOtp() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const { verifyOtp } = useAuth();
  const { width, height } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const email = Array.isArray(params.email) ? params.email[0] : params.email;
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!email) {
      setError(OTP_COPY.missingEmailError);
      return;
    }

    if (!otp.trim()) {
      setError(OTP_COPY.requiredError);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const loggedInUser = await verifyOtp(email, otp.trim());
      const role = normalizeRole(loggedInUser.role?.role_name);
      router.replace(defaultPathForRole(role));
    } catch (verifyError: any) {
      console.error(verifyError?.response?.data);
      setError(
        verifyError?.response?.data?.message ||
          verifyError?.response?.data?.detail ||
          OTP_COPY.verifyError
      );
    } finally {
      setLoading(false);
    }
  };

  const viewportStyle = Platform.OS === 'web'
    ? ({ width: '100vw', height: '100vh' } as any)
    : { width, height };

  return (
    <ImageBackground
      source={require('../assets/images/table-tennis-login-hero.jpg')}
      resizeMode="cover"
      blurRadius={2}
      className="self-stretch overflow-hidden"
      style={[commonStyles.screen, viewportStyle, { backgroundColor: loginColors.background }]}
    >
      <View className="absolute inset-0" style={{ backgroundColor: loginColors.overlay }} />

      <View className="flex-1 items-center justify-center px-6 py-10 md:px-[4.2%]">
        <View
          className="w-full rounded-2xl border p-2.5 md:p-3.5"
          style={{
            maxWidth: loginLayout.formMaxWidth,
            borderColor: loginColors.formBorder,
            backgroundColor: loginColors.formBackground,
          }}
        >
          <Text
            className="font-black tracking-[-1.6px]"
            style={{
              color: tokens.colors.textLight,
              fontSize: isMobile ? 38 : 50,
              lineHeight: isMobile ? 44 : 52,
            }}
          >
            {OTP_COPY.title}
          </Text>
          <Text className="mt-2 text-[15px]" style={{ color: loginColors.mutedText }}>
            {OTP_COPY.subtitle}
          </Text>
          <Text className="mb-[30px] mt-1 text-[15px] font-bold" style={{ color: tokens.colors.textLight }}>
            {email ?? '—'}
          </Text>

          <View className="w-full gap-[9px]" style={{ maxWidth: loginLayout.fieldsMaxWidth }}>
            <Text className="text-[11px] font-extrabold tracking-[1.2px]" style={{ color: loginColors.mutedText }}>
              {OTP_COPY.otpLabel}
            </Text>
            <View
              className="overflow-hidden rounded-xl border"
              style={[
                glassEffect,
                {
                  height: loginLayout.inputHeight,
                  borderColor: loginColors.inputBorder,
                  backgroundColor: loginColors.inputBackground,
                },
              ]}
            >
              <TextInput
                mode="flat"
                value={otp}
                onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 4))}
                placeholder={OTP_COPY.otpPlaceholder}
                keyboardType="number-pad"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={4}
                textColor={tokens.colors.textLight}
                placeholderTextColor={loginColors.placeholder}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                style={{ height: loginLayout.inputContentHeight, backgroundColor: 'transparent' }}
                contentStyle={{
                  paddingHorizontal: tokens.spacing.md - tokens.spacing.xs / 2,
                  fontSize: tokens.typography.sizes.small,
                  fontWeight: tokens.typography.weights.medium as '600',
                }}
                onSubmitEditing={handleVerify}
              />
            </View>
          </View>

          {error ? (
            <Text className="mt-2.5 text-xs" style={{ color: loginColors.error }}>
              {error}
            </Text>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: tokens.spacing.sm,
              marginTop: tokens.spacing.lg + tokens.spacing.xs,
            }}
          >
            <Button
              mode="text"
              disabled={loading}
              onPress={() => router.replace('/login')}
            >
              {OTP_COPY.backToLogin}
            </Button>
            <Button
              mode="contained"
              loading={loading}
              disabled={loading}
              onPress={handleVerify}
              contentStyle={{
                height: loginLayout.buttonHeight,
                paddingHorizontal: tokens.spacing.lg,
              }}
              style={{
                borderWidth: theme.layout.borderWidth,
                borderColor: theme.colors.surface,
                minWidth: loginLayout.buttonMinWidth,
                borderRadius: tokens.radius.md,
              }}
              labelStyle={{
                fontSize: tokens.typography.sizes.playerNumber,
                fontWeight: tokens.typography.weights.heavy as '800',
              }}
            >
              Verify
            </Button>
          </View>

          <View className="mt-2 flex-row items-center gap-[7px]">
            <Icon source="lock-outline" size={tokens.typography.sizes.badge} color={loginColors.security} />
            <Text className="text-xs" style={{ color: loginColors.security }}>
              {OTP_COPY.securityNote}
            </Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
