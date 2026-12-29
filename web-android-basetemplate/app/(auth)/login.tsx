import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ImageBackground, Platform, Pressable, Text as RNText, useWindowDimensions, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import GlassSurface from '@/components/ui/GlassSurface';
import { LOGIN_COPY } from '@/constants/auth';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/theme/themeContext';

const webGlass = Platform.OS === 'web'
  ? ({ backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)' } as any)
  : {};

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const compact = width < 820;
  const viewportStyle = Platform.OS === 'web'
    ? ({ width: '100vw', height: '100vh' } as any)
    : { width, height };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError(LOGIN_COPY.requiredError);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const normalizedEmail = email.trim();
      await login(normalizedEmail, password);
      router.push({ pathname: '/verify-otp', params: { email: normalizedEmail } });
    } catch (loginError: any) {
      const message = loginError?.response?.data?.message || (loginError?.response ? LOGIN_COPY.loginError : LOGIN_COPY.networkError);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('../../assets/images/table-tennis-login-hero.jpg')} resizeMode="cover" style={[{ flex: 1, minHeight: '100%' as any, backgroundColor: '#07111F' }, viewportStyle]}>
      <View style={{ position: 'absolute', inset: 0 as any, backgroundColor: 'rgba(5,14,27,0.72)' }} />
      <View style={{ flex: 1, flexDirection: compact ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: compact ? 28 : 80, paddingHorizontal: compact ? 22 : 64, paddingVertical: 32 }}>
        {!compact ? (
          <View style={{ flex: 1, maxWidth: 560 }}>
            <Image source={require('../../assets/images/FW_Logo1.png')} style={{ width: 136, height: 60, resizeMode: 'contain', marginBottom: 34 }} />
            <RNText style={{ color: '#FFFFFF', fontSize: 48, lineHeight: 54, fontWeight: '700', letterSpacing: -1.7 }}>Run every match with clarity and control.</RNText>
            <RNText style={{ color: 'rgba(228,238,250,0.72)', fontSize: 16, lineHeight: 26, marginTop: 18, maxWidth: 500 }}>A unified Table Tennis workspace for tournaments, teams, players, officials, scoring and secure match-day workflows.</RNText>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 26, flexWrap: 'wrap' }}>
              {['Cross-platform', 'Role protected', 'Live operations'].map((label) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.06)' }}>
                  <Ionicons name="checkmark-circle" size={15} color="#37D6C2" />
                  <RNText style={{ color: 'rgba(255,255,255,0.80)', fontSize: 12, fontWeight: '600' }}>{label}</RNText>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <GlassSurface intensity="strong" style={[{ width: '100%', maxWidth: 450, padding: compact ? 22 : 30, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(11,25,43,0.72)' }, webGlass]}>
          {compact ? <Image source={require('../../assets/images/FW_Logo1.png')} style={{ width: 112, height: 48, resizeMode: 'contain', marginBottom: 18 }} /> : null}
          <View style={{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(91,140,255,0.20)', marginBottom: 18 }}>
            <Ionicons name="lock-closed-outline" size={22} color="#A9C2FF" />
          </View>
          <Text style={{ color: '#fff', fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.7 }}>{LOGIN_COPY.title}</Text>
          <Text style={{ color: 'rgba(226,236,248,0.66)', fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 24 }}>{LOGIN_COPY.subtitle}</Text>

          <View style={{ gap: 16 }}>
            <LoginField label={LOGIN_COPY.emailLabel} placeholder={LOGIN_COPY.emailPlaceholder} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <LoginField label={LOGIN_COPY.passwordLabel} placeholder={LOGIN_COPY.passwordPlaceholder} value={password} onChangeText={setPassword} secureTextEntry={!passwordVisible} right={<TextInput.Icon icon={passwordVisible ? 'eye-off-outline' : 'eye-outline'} color="rgba(230,240,255,0.62)" onPress={() => setPasswordVisible((value) => !value)} />} />
          </View>

          {error ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, padding: 10, borderRadius: 11, backgroundColor: 'rgba(229,87,101,0.12)' }}>
              <Ionicons name="alert-circle-outline" size={17} color="#FFABB4" />
              <Text style={{ flex: 1, color: '#FFB8C0', fontSize: 12 }}>{error}</Text>
            </View>
          ) : null}

          <Button mode="contained" loading={loading} disabled={loading} onPress={handleLogin} contentStyle={{ height: 52 }} style={{ marginTop: 22, borderRadius: 14, backgroundColor: theme.colors.primary }} labelStyle={{ fontSize: 14, fontWeight: '700', letterSpacing: 0.2 }}>
            {loading ? LOGIN_COPY.submitting : LOGIN_COPY.submit}
          </Button>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Ionicons name="shield-checkmark-outline" size={15} color="rgba(218,233,250,0.46)" />
              <Text style={{ color: 'rgba(218,233,250,0.46)', fontSize: 11 }}>{LOGIN_COPY.securityNote}</Text>
            </View>
            <Pressable onPress={theme.toggleTheme} accessibilityLabel="Toggle theme" style={{ padding: 6 }}>
              <Ionicons name={theme.isDark ? 'sunny-outline' : 'moon-outline'} size={18} color="rgba(218,233,250,0.55)" />
            </Pressable>
          </View>
        </GlassSurface>
      </View>
    </ImageBackground>
  );
}

function LoginField({ label, ...props }: any) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={{ color: 'rgba(226,236,248,0.72)', fontSize: 11, fontWeight: '700', letterSpacing: 0.8 }}>{label}</Text>
      <TextInput
        {...props}
        mode="outlined"
        autoCorrect={false}
        outlineColor="rgba(255,255,255,0.18)"
        activeOutlineColor="#7AA2FF"
        textColor="#FFFFFF"
        placeholderTextColor="rgba(226,236,248,0.38)"
        style={{ height: 52, backgroundColor: 'rgba(255,255,255,0.06)' }}
        outlineStyle={{ borderRadius: 13 }}
        contentStyle={{ fontSize: 14 }}
      />
    </View>
  );
}
