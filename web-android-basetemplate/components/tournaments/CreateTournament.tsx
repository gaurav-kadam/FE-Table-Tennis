import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Divider,
  RadioButton,
  Surface,
  Text,
  TextInput,
  useTheme,
  Button
} from 'react-native-paper';
import { DatePickerModal } from 'react-native-paper-dates';

import NotificationModal from '@/components/ui/NotificationModal';
import AppLoader from '@/components/ui/AppLoader';
import {
  EMPTY_TOURNAMENT_FORM,
  TOURNAMENT_SECTION_OPTIONS,
  type TournamentFormData,
} from '@/constants/tournament';
import tournamentService from '@/services/tournament/tournamment.service';
import { commonStyles } from '@/theme/commonStyles';
import { createFormStyles } from '@/theme/formStyles';
import { tokens } from '@/theme/token';

export default function CreateTournamentScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < tokens.layout.breakpoints.tablet;
  const formStyles = createFormStyles(theme, isMobile);
 const { tournamentId } = useLocalSearchParams<{ tournamentId?: string }>();
const isEditing = Boolean(tournamentId);
  const [formData, setFormData] = useState<TournamentFormData>(EMPTY_TOURNAMENT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sectionMenuVisible, setSectionMenuVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [loadingTournament, setLoadingTournament] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  useEffect(() => {
    if (!tournamentId) {
      setFormData(EMPTY_TOURNAMENT_FORM);
      return;
    }

    let active = true;
    const loadTournament = async () => {
      try {
        setLoadingTournament(true);
        const response = await tournamentService.getTournamentById(Number(tournamentId));
        const tournament = response?.data?.data ?? response?.data ?? response;
        if (!active) return;
        setFormData({
          tournament_name: tournament?.tournament_name || tournament?.name || '',
          start_date: tournament?.start_date || '',
          end_date: tournament?.end_date || '',
          section: tournament?.section || '',
          gender: tournament?.gender || EMPTY_TOURNAMENT_FORM.gender,
          state: tournament?.state || '',
          city: tournament?.city || '',
          venue: tournament?.venue || '',
        });
      } catch {
        if (active) setSaveError(true);
      } finally {
        if (active) setLoadingTournament(false);
      }
    };
    loadTournament();
    return () => {
      active = false;
    };
  }, [tournamentId]);

  const update = (field: keyof TournamentFormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const alphaSpaceRegex = /^[a-zA-Z\s]+$/;

    if (!formData.tournament_name.trim()) {
      nextErrors.tournament_name = 'Required';
    } else if (!alphaSpaceRegex.test(formData.tournament_name)) {
      nextErrors.tournament_name =
        'Tournament name can contain only letters and spaces.';
    }
    if (!formData.start_date) nextErrors.start_date = 'Required';
    if (!formData.end_date) nextErrors.end_date = 'Required';
    if (
      formData.start_date &&
      formData.end_date &&
      formData.end_date < formData.start_date
    ) {
      nextErrors.end_date = 'End date cannot be earlier than start';
    }
    if (!formData.section) nextErrors.section = 'Required';

    (['state', 'city', 'venue'] as const).forEach((field) => {
      const label = field[0].toUpperCase() + field.slice(1);
      if (!formData[field].trim()) nextErrors[field] = 'Required';
      else if (!alphaSpaceRegex.test(formData[field])) {
        nextErrors[field] = `${label} can contain only letters and spaces.`;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      if (isEditing) {
        await tournamentService.updateTournament(Number(tournamentId), formData);
        router.replace({ pathname: '/tournaments', params: { updated: '1' } });
      } else {
await tournamentService.createTournament(formData);
        router.replace({ pathname: '/tournaments', params: { created: '1' } });
      }
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Surface
      elevation={0}
      style={formStyles.page}
    >
      {loadingTournament ? (
        <AppLoader label="Loading tournament…" />
      ) : (
        <>
          <View style={formStyles.header}>
            <View style={formStyles.headerCopy}>
              <Text variant="headlineSmall">
                {isEditing ? 'Update Tournament' : 'Create New Tournament'}
              </Text>
              <Text
                variant="bodyMedium"
                style={formStyles.headerDescription}
              >
                {isEditing
                  ? 'Review and update the tournament details below.'
                  : 'Enter the tournament details below.'}
              </Text>
            </View>
            <Button style={formStyles.headerAction} mode="text" icon="arrow-left" onPress={() => router.replace('/tournaments')}>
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
              <FormSection
                title="Tournament Details"
              >
                <FormGrid isMobile={isMobile} columns={3}>
                  <PaperField
                    label="Tournament Name"
                    placeholder="e.g. Summer Cup 2026"
                    value={formData.tournament_name}
                    error={errors.tournament_name}
                    onChangeText={(value: string) =>
                      update('tournament_name', value)
                    }
                  />
                  <View>
                    <View>
                      <Pressable onPress={() => setSectionMenuVisible((current) => !current)}>
                        <TextInput
                          mode="outlined"
                          pointerEvents="none"
                          style={formStyles.input}
                          label="Age Category"
                          value={
                            TOURNAMENT_SECTION_OPTIONS.find(
                              (option) => option.value === formData.section,
                            )?.label || ''
                          }
                          editable={false}
                          error={Boolean(errors.section)}
                          right={<TextInput.Icon icon="menu-down" />}
                        />
                      </Pressable>

                      {sectionMenuVisible && (
                        <View
                          style={{
                            marginTop: 4,
                            borderWidth: 1,
                            borderColor: theme.colors.outlineVariant,
                            borderRadius: 6,
                            backgroundColor: theme.colors.surface,
                            overflow: 'hidden',
                          }}
                        >
                          {TOURNAMENT_SECTION_OPTIONS.map((option) => (
                            <Pressable
                              key={option.value}
                              onPress={() => {
                                update('section', option.value);
                                setSectionMenuVisible(false);
                              }}
                              style={{
                                paddingVertical: 12,
                                paddingHorizontal: 16,
                                backgroundColor:
                                  formData.section === option.value ? theme.colors.primaryContainer : theme.colors.surface,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 16,
                                  color: '#111827',
                                }}
                              >
                                {option.label}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                    <HelperError message={errors.section} />
                  </View>
                  <View style={commonStyles.genderField}>
                    <Text variant="labelMedium">Gender</Text>
                    <RadioButton.Group
                      value={formData.gender}
                      onValueChange={(value) => update('gender', value)}
                    >
                      <View style={commonStyles.row}>
                        <RadioButton.Item
                          label="Men"
                          value="Men"
                          position="leading"
                          style={commonStyles.radioItem}
                        />
                        <RadioButton.Item
                          label="Women"
                          value="Women"
                          position="leading"
                          style={commonStyles.radioItem}
                        />
                      </View>
                    </RadioButton.Group>
                  </View>
                </FormGrid>
              </FormSection>

              <Divider />

              <FormSection
                title="Schedule"
                description="Set the tournament start and end dates."
              >
                <FormGrid isMobile={isMobile}>
                  <Pressable onPress={() => setStartDateOpen(true)}>
                    <TextInput
                      mode="outlined"
                      label="Start Date"
                      placeholder="DD/MM/YYYY"
                      value={formData.start_date}
                      editable={false}
                      pointerEvents="none"
                      error={Boolean(errors.start_date)}
                      right={<TextInput.Icon icon="calendar" />}
                    />
                  </Pressable>

                  <Pressable onPress={() => setEndDateOpen(true)}>
                    <TextInput
                      mode="outlined"
                      label="End Date"
                      placeholder="DD/MM/YYYY"
                      value={formData.end_date}
                      editable={false}
                      pointerEvents="none"
                      error={Boolean(errors.end_date)}
                      right={<TextInput.Icon icon="calendar" />}
                    />
                  </Pressable>
                </FormGrid>

                <DatePickerModal
                  locale="en-GB"
                  mode="single"
                  visible={startDateOpen}
                  onDismiss={() => setStartDateOpen(false)}
                  date={formData.start_date ? new Date(formData.start_date) : undefined}
                  onConfirm={({ date }) => {
                    setStartDateOpen(false);

                    if (date) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');

                      update('start_date', `${year}-${month}-${day}`);
                    }
                  }}
                />

                <DatePickerModal
                  locale="en-GB"
                  mode="single"
                  visible={endDateOpen}
                  onDismiss={() => setEndDateOpen(false)}
                  date={formData.end_date ? new Date(formData.end_date) : undefined}
                  onConfirm={({ date }) => {
                    setEndDateOpen(false);

                    if (date) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');

                      update('end_date', `${year}-${month}-${day}`);
                    }
                  }}
                />
              </FormSection>

              <Divider />

              <FormSection
                title="Location"
                description="Specify where the tournament will be held."
              >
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
                  <PaperField
                    label="Venue"
                    placeholder="e.g. City Sports Complex"
                    value={formData.venue}
                    error={errors.venue}
                    onChangeText={(value: string) => update('venue', value)}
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
                onPress={() => router.replace('/tournaments')}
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
            ? 'Failed to load or update tournament data.'
            : 'Failed to save tournament data.'
        }
        onClose={() => setSaveError(false)}
      />
    </Surface>
  );
}

function FormGrid({
  isMobile,
  columns = 2,
  children,
}: {
  isMobile: boolean;
  columns?: 2 | 3;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const styles = createFormStyles(theme, isMobile);
  return (
    <View style={styles.grid}>
      {React.Children.map(children, (child) => (
        <View style={columns === 3 ? styles.fieldThird : styles.fieldHalf}>
          {child}
        </View>
      ))}
    </View>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const styles = createFormStyles(theme, width < tokens.layout.breakpoints.tablet);
  return (
    <Surface elevation={0} style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">{title}</Text>
        {description ? (
          <Text variant="bodySmall" style={styles.sectionDescription}>
            {description}
          </Text>
        ) : null}
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Surface>
  );
}

function PaperField({ label, placeholder, value, error, onChangeText }: any) {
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
        onChangeText={onChangeText}
      />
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
