import { View } from 'react-native';
import { Button } from '~/components/ui/button';
import { useClerk } from '@clerk/clerk-expo';
import { Text } from '~/components/ui/text';

export default function SettingsScreen() {
  const { signOut } = useClerk();

  return (
    <View className='flex-1 items-center justify-center'>
      <Text>Settings</Text>
      <Button className='mt-4' variant='destructive' onPress={() => signOut()}>
        <Text>Sign Out</Text>
      </Button>
    </View>
  );
}
