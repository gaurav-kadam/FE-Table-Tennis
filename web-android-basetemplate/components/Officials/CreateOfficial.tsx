import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  useWindowDimensions,
  Pressable,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Divider,
  RadioButton,
  Menu,
  Surface,
  Text,
  TextInput,
  useTheme,
  Button,
} from 'react-native-paper';
import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import { EMPTY_OFFICIAL_FORM, type OfficialFormData } from '@/constants/official';
import officialService from '@/services/official/official.service';
import tournamentService from '@/services/tournament/tournamment.service';
import { commonStyles } from '@/theme/commonStyles';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';
import { DatePickerModal } from 'react-native-paper-dates';

type Option = { label: string; value: string };

export default function CreateOfficialScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const formStyles = createFormStyles(theme, isMobile);
  const { officialId } = useLocalSearchParams<{ officialId?: string }>();
  const isEditing = Boolean(officialId);
  const [formData, setFormData] = useState<OfficialFormData>(EMPTY_OFFICIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadingOfficial, setLoadingOfficial] = useState(false);
  const [dobDateOpen, setDobDateOpen] = useState(false);
  const [tournaments, setTournaments] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    const loadTournaments = async () => {
      try {
        const response = await tournamentService.getTournaments();
        const data = response?.data?.data ?? response?.data ?? response;
        const raw = Array.isArray(data?.items) ? data.items : [];
        if (active) setTournaments(Array.isArray(raw) ? raw : []);
      } catch {
        if (active) setTournaments([]);
      }
    };

    loadTournaments();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!officialId) {
      setFormData(EMPTY_OFFICIAL_FORM);
      return;
    }

    let active = true;
    const loadOfficial = async () => {
  try {
    setLoadingOfficial(true);

    const response = await officialService.getOfficialById(Number(officialId));
    const official = response?.data?.data ?? response?.data ?? response;

    if (!active) return;

    setFormData({
      tournamentCode: String(
        official?.tournament_code ??
          official?.tournamentCode ??
          '',
      ),
      firstName: String(official?.official_name ?? '').trim().split(/\s+/)[0] ?? '',
      lastName: String(official?.official_name ?? '').trim().split(/\s+/).slice(1).join(' '),
      email: official?.email ?? '',
      phoneNo: official?.mobile ?? '',
      gender: official?.gender ?? EMPTY_OFFICIAL_FORM.gender,
      state: official?.state ?? '',
      city: official?.city ?? '',
      dob: String(official?.date_of_birth ?? '').split('T')[0],
    });
  } catch (error: any) {
    console.error('❌ LOAD OFFICIAL ERROR:', error);
    console.error('❌ STATUS:', error?.response?.status);
    console.error('❌ DATA:', error?.response?.data);
    console.error('❌ ID:', officialId);

    if (active) setSaveError(true);
  } finally {
    if (active) setLoadingOfficial(false);
  }
};
    loadOfficial();
    return () => {
      active = false;
    };
  }, [officialId]);

  const update = (field: keyof OfficialFormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
  };

  const tournamentOptions: Option[] = tournaments.map((tournament: any) => ({
    label: tournament.tournament_name || tournament.name || tournament.tournament_code,
    value: String(tournament.tournament_code ?? tournament.id),
  }));

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const alphaSpace = /^[a-zA-Z\s]+$/;

    const officialName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    if (!officialName) nextErrors.firstName = 'Required';
    else if (officialName.length > 150) nextErrors.lastName = 'Name must be 150 characters or fewer';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (formData.phoneNo && !/^\d{10}$/.test(formData.phoneNo)) {
      nextErrors.phoneNo = 'Must be exactly 10 digits';
    }
    (['state', 'city'] as const).forEach((field) => {
      if (!formData[field].trim()) nextErrors[field] = 'Required';
      else if (!alphaSpace.test(formData[field])) {
        nextErrors[field] = 'Letters and spaces only';
      }
    });
    if (formData.dob) {
      const birthDate = new Date(`${formData.dob}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(birthDate.getTime())) nextErrors.dob = 'Invalid date values';
      else if (birthDate >= today) nextErrors.dob = 'Date of birth must be in the past';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

 const createPayload = () => ({
  official_name: `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim(),
  state: formData.state.trim(),
  city: formData.city.trim(),
  ...(formData.email.trim() ? { email: formData.email.trim() } : {}),
  ...(formData.phoneNo.trim() ? { mobile: formData.phoneNo.trim() } : {}),
  ...(formData.gender ? { gender: formData.gender } : {}),
  ...(formData.dob ? { date_of_birth: formData.dob } : {}),
 });

 const handleSave = async () => {
  if (!validate()) return;

  try {
    setSaving(true);

    if (isEditing) {
      if (!officialId || !Number.isInteger(Number(officialId)) || Number(officialId) <= 0) {
        setSaveError(true);
        return;
      }

      await officialService.updateOfficial(Number(officialId), createPayload());

      router.replace({
        pathname: '/officials',
        params: { updated: '1' },
      });
    } else {
      await officialService.createOfficial(createPayload());

      router.replace({
        pathname: '/officials',
        params: { created: '1' },
      });
    }
 } catch (error: any) {
  console.error('❌ Failed to save official:', error);
  console.error('Official ID:', officialId);
  console.error('Form Data:', formData);
  console.error('Response:', error?.response?.data);

  setSaveError(true);
}
};

  return (
    <Surface elevation={0} style={formStyles.page}>
      {loadingOfficial ? (
        <AppLoader label="Loading official…" />
      ) : (
        <>
          <View style={formStyles.header}>
            <View style={formStyles.headerCopy}>
              <Text variant="headlineSmall">
                {isEditing ? 'Update Official' : 'Create New Official'}
              </Text>
              <Text variant="bodyMedium" style={formStyles.headerDescription}>
                {isEditing
                  ? 'Review and update the official details below.'
                  : 'Enter the official details below.'}
              </Text>
            </View>
            <Button style={formStyles.headerAction} mode="text" icon="arrow-left" onPress={() => router.replace('/officials')}>
              Back
            </Button>
          </View>
          <Divider style={formStyles.pageDivider} />

          <ScrollView
            style={formStyles.scroll}
            contentContainerStyle={formStyles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={formStyles.sections}>
              <FormSection title="Personal Details">
                <FormGrid isMobile={isMobile} columns={3}>
                  <PaperSelect
                    label="Tournament"
                    value={formData.tournamentCode}
                    options={tournamentOptions}
                    error={errors.tournamentCode}
                    onChange={(value: string) => update('tournamentCode', value)}
                  />
                  <PaperField
                    label="First Name"
                    placeholder="Enter First Name"
                    value={formData.firstName}
                    error={errors.firstName}
                    onChangeText={(value: string) => update('firstName', value)}
                  />
                  <PaperField
                    label="Last Name"
                    placeholder="Enter Last Name"
                    value={formData.lastName}
                    error={errors.lastName}
                    onChangeText={(value: string) => update('lastName', value)}
                  />
                  <View style={formStyles.dobGenderRow}>
                    <Pressable
                      onPress={() => setDobDateOpen(true)}
                      style={formStyles.compactDateField}
                    >
                      <TextInput
                        mode="outlined"
                        style={formStyles.input}
                        label="Date of Birth"
                        placeholder="YYYY-MM-DD"
                        value={formData.dob}
                        editable={false}
                        pointerEvents="none"
                        error={Boolean(errors.dob)}
                        right={<TextInput.Icon icon="calendar" />}
                      />
                    </Pressable>
                    <View style={commonStyles.genderField}>
                      <Text variant="labelMedium">Gender</Text>
                      <RadioButton.Group value={formData.gender} onValueChange={(value) => update('gender', value)}>
                        <View style={commonStyles.row}>
                          <RadioButton.Item label="Men" value="Men" position="leading" style={commonStyles.radioItem} />
                          <RadioButton.Item label="Women" value="Women" position="leading" style={commonStyles.radioItem} />
                        </View>
                      </RadioButton.Group>
                    </View>
                  </View>
                </FormGrid>
                <DatePickerModal
                  locale="en-GB"
                  mode="single"
                  visible={dobDateOpen}
                  onDismiss={() => setDobDateOpen(false)}
                  date={formData.dob ? new Date(`${formData.dob}T00:00:00`) : undefined}
                  onConfirm={({ date }) => {
                    setDobDateOpen(false);

                    if (date) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');

                      update('dob', `${year}-${month}-${day}`);
                    }
                  }}
                />
              </FormSection>

              <FormSection title="Contact Details">
                <FormGrid isMobile={isMobile}>
                  <PaperField
                    label="Email Address"
                    placeholder="Enter Email ID"
                    value={formData.email}
                    error={errors.email}
                    keyboardType="email-address"
                    onChangeText={(value: string) => update('email', value)}
                  />
                  <PaperField
                    label="Phone No"
                    placeholder="Contact No"
                    value={formData.phoneNo}
                    error={errors.phoneNo}
                    keyboardType="numeric"
                    maxLength={10}
                    onChangeText={(value: string) => update('phoneNo', value)}
                  />
                </FormGrid>
              </FormSection>

              <FormSection title="Location">
                <FormGrid isMobile={isMobile}>
                  <PaperField
                    label="State"
                    placeholder="e.g. Maharashtra"
                    value={formData.state}
                    error={errors.state}
                    onChangeText={(value: string) => update('state', value)}
                  />
                  <PaperField
                    label="City"
                    placeholder="e.g. Pune"
                    value={formData.city}
                    error={errors.city}
                    onChangeText={(value: string) => update('city', value)}
                  />
                </FormGrid>
              </FormSection>
            </View>
          </ScrollView>

          <View style={formStyles.actionsShell}>
            <View style={formStyles.actions}>
              <Button
                mode="outlined"
                disabled={saving}
                onPress={() => router.replace('/officials')}
                style={[
                  formStyles.actionButton,
                  {
                    borderRadius: tokens.radius.md,
                  },
                ]}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                loading={saving}
                disabled={saving}
                onPress={handleSave}
                style={[
                  formStyles.actionButton,
                  {
                    borderRadius: tokens.radius.md,
                  },
                ]}
              >
                {isEditing ? 'Update' : 'Create'}
              </Button>
            </View>
          </View>
        </>
      )}

      <NotificationModal
        visible={saveError}
        type="error"
        title="Error"
        message={
          isEditing
            ? 'Failed to load or update official data.'
            : 'Save failed. Please try again.'
        }
        onClose={() => setSaveError(false)}
      />
    </Surface>
  );
}

function FormGrid({
  isMobile,
  children,
  columns = 2,
}: {
  isMobile: boolean;
  children: React.ReactNode;
  columns?: 2 | 3;
}) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  return (
    <View style={styles.grid}>
      {React.Children.map(children, (child) => (
        <View style={columns === 3 ? styles.fieldThird : styles.fieldHalf}>{child}</View>
      ))}
    </View>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const styles = createFormStyles(theme, width < tokens.layout.breakpoints.tablet);
  return (
    <Surface elevation={0} style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Surface>
  );
}

function PaperField({ label, placeholder, value, error, keyboardType, maxLength, onChangeText }: any) {
  const theme = useTheme();
  const styles = createFormStyles(theme, false);
  return (
    <View>
      <TextInput
        mode="outlined"
        style={styles.input}
        label={label}
        placeholder={placeholder}
        value={value}
        error={Boolean(error)}
        keyboardType={keyboardType}
        maxLength={maxLength}
        onChangeText={onChangeText}
      />
      <HelperError message={error} />
    </View>
  );
}

function PaperSelect({ label, value, options, error, onChange }: any) {
  const theme = useTheme();
  const styles = createFormStyles(theme, false);
  const [visible, setVisible] = useState(false);
  const [anchorWidth, setAnchorWidth] = useState(0);

  const handleAnchorLayout = (event: LayoutChangeEvent) => {
    setAnchorWidth(event.nativeEvent.layout.width);
  };

  return (
    <View onLayout={handleAnchorLayout}>
      <Menu
        visible={visible}
        onDismiss={() => setVisible(false)}
        anchorPosition="bottom"
        contentStyle={anchorWidth ? { width: anchorWidth } : undefined}
        anchor={
          <Pressable onPress={() => setVisible(true)} style={styles.fullWidth}>
            <View pointerEvents="none">
              <TextInput
                mode="outlined"
                style={styles.input}
                label={label}
                value={options.find((option: Option) => option.value === value)?.label || ''}
                editable={false}
                error={Boolean(error)}
                right={<TextInput.Icon icon="menu-down" />}
              />
            </View>
          </Pressable>
        }
      >
        {options.map((option: Option) => (
          <Menu.Item
            key={option.value}
            title={option.label}
            onPress={() => {
              onChange(option.value);
              setVisible(false);
            }}
          />
        ))}
      </Menu>
      <HelperError message={error} />
    </View>
  );
}

function HelperError({ message }: { message?: string }) {
  const theme = useTheme();
  if (!message) return null;
  return (
    <Text variant="bodySmall" style={createFormStyles(theme, false).helperText}>
      {message}
    </Text>
  );
}
