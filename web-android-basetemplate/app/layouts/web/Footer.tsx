import { Text, View } from 'react-native';

export default function Footer({ theme }: any) {
  return (
    <View style={{ height: theme.layout.shell.footerHeight, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 11 }}>© 2026 Table Tennis Management · Secure operations console</Text>
    </View>
  );
}
