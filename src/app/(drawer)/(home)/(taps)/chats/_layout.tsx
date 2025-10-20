import { Stack } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, TouchableOpacity } from 'react-native';

export default function ChatsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name='index'
        // quitar el estilo de los botones de header
        options={({ navigation }) => ({
          title: 'Chats',
          headerLargeTitle: true,
          headerTransparent: true,
          headerBackButtonMenuEnabled: true,

          headerLeft: () => (
            <TouchableOpacity
              onPressIn={() => {
                /** Open drawer */
                console.log('open drawer');
                navigation?.getParent()?.openDrawer();
              }}
              className='relative'
            >
              <Ionicons
                name='menu'
                size={28}
                color={'gray'}
                className='px-1 py-1 '
              />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPressIn={() => {
                /** Open new chat screen */
                console.log('new chat');
              }}
              className='relative'
            >
              <Ionicons
                name='add'
                size={28}
                color={'gray'}
                className='px-1 py-1 '
              />
            </TouchableOpacity>
          ),
        })}
      />
    </Stack>
  );
}
