import { View } from 'react-native';
import { useTheme , Button } from 'react-native-paper';


import { USER_ACTION_COPY } from '@/constants/user';
import { commonStyles } from '@/theme/commonStyles';

export default function UserManagementActions({ user, tournament, onEdit, onDelete }: any) {
  const theme = useTheme();
  const selectedUser = user ?? tournament;

  return (
    <View style={commonStyles.wrappedActions}>
      <Button compact mode="text" icon="pencil-outline" onPress={() => onEdit(selectedUser)}>
        {USER_ACTION_COPY.update}
      </Button>
      <Button
        compact
        mode="text"
        icon="delete-outline"
        onPress={() => onDelete(selectedUser)}
      >
        {USER_ACTION_COPY.delete}
      </Button>
    </View>
  );
}
