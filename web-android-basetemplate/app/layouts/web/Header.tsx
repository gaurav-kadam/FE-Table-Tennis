import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import ProfileModal from '../../../components/elements/ProfileModal';
import GlassSurface from '../../../components/ui/GlassSurface';
import { useHeader } from '../../../hooks/useHeader';
import { useTheme } from '../../../theme/themeContext';

export default function Header({ onToggle }: { onToggle: () => void }) {
  const theme = useTheme();
  const {
    dropdownOpen, isProfileModalOpen, displayName, displayRole, displayEmail,
    toggleDropdown, closeProfileModal, handleLogout, handleUserDetails,
  } = useHeader();
  const initial = (displayName || 'U').trim().charAt(0).toUpperCase();

  return (
    <View style={{ height: theme.layout.shell.headerHeight, paddingHorizontal: theme.spacing.lg, justifyContent: 'center', zIndex: theme.layout.shell.zIndexHeader, backgroundColor: theme.colors.background }}>
      <GlassSurface intensity="strong" style={{ height: 56, borderRadius: 18, paddingHorizontal: theme.spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <TouchableOpacity accessibilityLabel="Toggle navigation" onPress={onToggle} style={{ width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfacePressed }}>
            <Ionicons name="menu-outline" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Image source={require('../../../assets/images/FW_logo.jpeg')} style={{ width: theme.layout.shell.logoWidth, height: theme.layout.shell.logoHeight, resizeMode: 'contain', borderRadius: 8 }} />
          <View style={{ width: 1, height: 30, backgroundColor: theme.colors.border, marginHorizontal: 2 }} />
          <Text style={{ color: theme.colors.textPrimary, fontSize: 14, fontWeight: '600', letterSpacing: 0.1 }}>Table Tennis Management</Text>
        </View>

        <View style={{ position: 'relative' }}>
          <TouchableOpacity onPress={toggleDropdown} activeOpacity={0.75} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
            <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primary }}>
              <Text style={{ color: '#fff', fontWeight: '600' }}>{initial}</Text>
            </View>
            <View style={{ alignItems: 'flex-start', minWidth: 100 }}>
              <Text numberOfLines={1} style={{ color: theme.colors.textPrimary, fontSize: 13, fontWeight: '600', maxWidth: 150 }}>{displayName}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 11, textTransform: 'capitalize' }}>{displayRole}</Text>
            </View>
            <Ionicons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {dropdownOpen ? (
            <GlassSurface intensity="strong" style={{ position: 'absolute', top: 48, right: 0, width: theme.layout.shell.dropdownWidth, padding: 8, zIndex: theme.layout.shell.zIndexDropdown }}>
              <Pressable onPress={handleUserDetails} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: pressed ? theme.colors.surfacePressed : 'transparent' })}>
                <Ionicons name="person-outline" size={18} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textPrimary, fontSize: 13, fontWeight: '600' }}>Profile details</Text>
              </Pressable>
              <Pressable onPress={theme.toggleTheme} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: pressed ? theme.colors.surfacePressed : 'transparent' })}>
                <Ionicons name={theme.isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textPrimary, fontSize: 13, fontWeight: '600' }}>{theme.isDark ? 'Light theme' : 'Dark theme'}</Text>
              </Pressable>
              <View style={{ height: 1, backgroundColor: theme.colors.border, marginVertical: 4 }} />
              <Pressable onPress={handleLogout} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: pressed ? theme.colors.actions.deleteBg : 'transparent' })}>
                <Ionicons name="log-out-outline" size={18} color={theme.colors.error} />
                <Text style={{ color: theme.colors.error, fontSize: 13, fontWeight: '600' }}>Sign out</Text>
              </Pressable>
            </GlassSurface>
          ) : null}
        </View>
      </GlassSurface>

      <ProfileModal isOpen={isProfileModalOpen} onClose={closeProfileModal} displayName={displayName} displayEmail={displayEmail} displayRole={displayRole} />
    </View>
  );
}
