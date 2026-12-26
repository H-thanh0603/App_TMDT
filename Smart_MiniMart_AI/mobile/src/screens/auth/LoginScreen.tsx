import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { useAuthStore } from '@/store/auth.store';
import { useTheme } from '@/theme';
import { spacing } from '@/theme/typography';
import { AppIcon, type AppIconName } from '@/components/AppIcon';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/AuthNavigator';
import { useNavigation } from '@react-navigation/native';

const DEMO_ACCOUNTS: Array<{ label: string; email: string; icon: AppIconName; color: string }> = [
  { label: 'Khách', email: 'customer@minimart.vn', icon: 'user', color: '#10B981' },
  { label: 'Nhân viên', email: 'staff@minimart.vn', icon: 'box', color: '#1677FF' },
  { label: 'Quản lý', email: 'admin@minimart.vn', icon: 'chart', color: '#8B5CF6' },
  { label: 'AI Manager', email: 'ai@minimart.vn', icon: 'robot', color: '#F59E0B' },
];

export function LoginScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const nav = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { login, loginMfa, loading } = useAuthStore();
  const [email, setEmail] = useState('customer@minimart.vn');
  const [password, setPassword] = useState('123456');
  const [activeRole, setActiveRole] = useState(0);
  // Q29: bước 2 MFA — hiện khi server trả mfaRequired.
  const [mfaTicket, setMfaTicket] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const handleLogin = async () => {
    try {
      const r: any = await login(email.trim(), password);
      if (r?.mfaRequired) setMfaTicket(r.mfaTicket);
    } catch (err: any) {
      Alert.alert('Đăng nhập thất bại',
        err.response?.data?.message ?? err.message ?? 'Vui lòng thử lại');
    }
  };

  const handleMfa = async () => {
    if (!mfaTicket) return;
    try {
      await loginMfa(mfaTicket, mfaCode.trim());
      setMfaTicket(null);
      setMfaCode('');
    } catch (err: any) {
      Alert.alert('Mã xác thực sai',
        err.response?.data?.message ?? err.message ?? 'Thử lại');
    }
  };

  const pickDemo = (idx: number) => {
    setActiveRole(idx);
    setEmail(DEMO_ACCOUNTS[idx].email);
    setPassword('123456');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Brand header */}
          <View style={styles.brandHeader}>
            <View style={styles.logoCircle}>
              <AppIcon name="cart" size={56} color={colors.primary} />
              <View style={styles.sparkle}>
                <AppIcon name="flash" size={16} color="#fff" />
              </View>
            </View>
            <Text style={styles.title}>Smart MiniMart AI</Text>
            <Text style={styles.subtitle}>Mua sắm thông minh - Trợ lý AI</Text>
          </View>

          {/* Form card */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Đăng nhập</Text>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrap}>
              <AppIcon name="user" size={16} color={colors.textMuted} />
              <TextInput value={email} onChangeText={setEmail} style={styles.input}
                autoCapitalize="none" keyboardType="email-address"
                placeholder="email@example.com" placeholderTextColor={colors.textMuted} />
            </View>

            <Text style={styles.label}>Mật khẩu</Text>
            <View style={styles.inputWrap}>
              <AppIcon name="cog" size={16} color={colors.textMuted} />
              <TextInput value={password} onChangeText={setPassword} style={styles.input}
                secureTextEntry placeholder="••••••••" placeholderTextColor={colors.textMuted} />
            </View>

            <Button title="Đăng nhập" onPress={handleLogin} loading={loading} fullWidth
              style={{ marginTop: spacing.base }} />

            {mfaTicket && (
              <View style={{ marginTop: spacing.base }}>
                <Text style={styles.label}>Mã MFA 6 số (Authenticator / recovery code)</Text>
                <View style={styles.inputWrap}>
                  <AppIcon name="qr" size={16} color={colors.textMuted} />
                  <TextInput value={mfaCode} onChangeText={setMfaCode} style={styles.input}
                    keyboardType="number-pad" maxLength={64}
                    placeholder="123456" placeholderTextColor={colors.textMuted} />
                </View>
                <Button title="Xác nhận MFA" onPress={handleMfa} loading={loading} fullWidth
                  style={{ marginTop: spacing.sm }} />
              </View>
            )}

            <TouchableOpacity onPress={() => nav.navigate('Register')} style={styles.linkBtn}>
              <Text style={styles.linkText}>Chưa có tài khoản? <Text style={styles.linkAccent}>Đăng ký</Text></Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => nav.navigate('Forgot')} style={[styles.linkBtn, { marginTop: spacing.sm }]}>
              <Text style={styles.linkText}>Quên mật khẩu? <Text style={styles.linkAccent}>Đặt lại</Text></Text>
            </TouchableOpacity>
          </View>

          {/* Demo accounts */}
          <View style={styles.demoSection}>
            <View style={styles.demoHeader}>
              <Text style={styles.demoTitle}>Tài khoản demo</Text>
              <Text style={styles.demoHint}>Mật khẩu: 123456</Text>
            </View>
            <View style={styles.demoRow}>
              {DEMO_ACCOUNTS.map((a, i) => (
                <TouchableOpacity
                  key={a.email}
                  style={[styles.demoCard, activeRole === i && { borderColor: a.color, borderWidth: 2 }]}
                  onPress={() => pickDemo(i)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.demoEmojiWrap, { backgroundColor: a.color + '20' }]}>
                    <AppIcon name={a.icon} size={20} color={a.color} />
                  </View>
                  <Text style={styles.demoLabel}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, paddingBottom: spacing.lg, justifyContent: 'flex-start' },
  brandHeader: {
    alignItems: 'center',
    paddingTop: spacing['2xl'], paddingBottom: spacing['2xl'],
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    marginBottom: spacing.lg,
  },
  logoCircle: {
    width: 110, height: 110, borderRadius: 32, backgroundColor: '#fff', // logo tren nen cam
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2, shadowRadius: 16, elevation: 8,
  },
  sparkle: {
    position: 'absolute', top: -4, right: -4,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.primary,
  },
  title: { fontSize: 28, fontWeight: '900', color: 'white', marginTop: spacing.base },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },

  formCard: {
    backgroundColor: colors.card, borderRadius: 20, padding: spacing.lg, marginHorizontal: spacing.base,
    shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  formTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  label: { fontSize: 13, color: colors.textSecondary, fontWeight: '600',
    marginBottom: 6, marginTop: spacing.sm },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.bgAlt, borderRadius: 12, paddingHorizontal: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  input: { flex: 1, height: 48, color: colors.text, fontSize: 14 },
  linkBtn: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { fontSize: 14, color: colors.textMuted },
  linkAccent: { color: colors.primary, fontWeight: '700' },

  demoSection: { marginTop: spacing.xl, marginHorizontal: spacing.base },
  demoHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: spacing.sm, paddingHorizontal: 4,
  },
  demoTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  demoHint: { fontSize: 12, color: colors.textMuted },
  demoRow: { flexDirection: 'row', gap: 8 },
  demoCard: {
    flex: 1, alignItems: 'center', padding: 10,
    backgroundColor: colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  demoEmojiWrap: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  demoLabel: { fontSize: 11, fontWeight: '700', color: colors.text, textAlign: 'center' },
});
