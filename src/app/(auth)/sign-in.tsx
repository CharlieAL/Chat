import { useSignIn } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import { ActivityIndicator, View, Alert } from 'react-native';
import React from 'react';

import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';

import { useForm, Controller } from 'react-hook-form';

type FormData = {
  emailAddress: string;
  password: string;
};

export default function Page() {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      emailAddress: '',
      password: '',
    },
  });

  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  // Handle the submission of the sign-in form
  const onSignInPress = async (data: FormData) => {
    if (!isLoaded) return;
    const { emailAddress, password } = data;
    // Start the sign-in process using the email and password provided
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      // If sign-in process is complete, set the created session as active
      // and redirect the user
      if (signInAttempt.status === 'complete') {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace('/');
      } else {
        // If the status isn't complete, check why. User might need to
        // complete further steps.
        console.error(JSON.stringify(signInAttempt, null, 2));
        Alert.alert('Error', 'Additional steps required to sign in.');
      }
    } catch (err) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert('Error', (err as Error).message);
    }
  };

  return (
    <View className='flex-1 py-2 gap-2  px-4 text-xl'>
      <Controller
        control={control}
        name='emailAddress'
        render={({ field: { onChange, onBlur, value } }) => (
          <>
            <Label>Email Address</Label>
            <Input
              autoCapitalize='none'
              value={value}
              placeholder='Enter email'
              onChangeText={onChange}
              onBlur={onBlur}
            />
          </>
        )}
      />
      {errors.emailAddress && (
        <Text className='text-red-500'>{errors.emailAddress.message}</Text>
      )}
      <Controller
        control={control}
        name='password'
        render={({ field: { onChange, onBlur, value } }) => (
          <>
            <Label>Password</Label>
            <Input
              secureTextEntry
              value={value}
              placeholder='Enter password'
              onChangeText={onChange}
              onBlur={onBlur}
            />
          </>
        )}
      />
      {errors.password && (
        <Text className='text-red-500'>{errors.password.message}</Text>
      )}

      <Button
        onPress={handleSubmit(onSignInPress)}
        variant={'default'}
        disabled={isSubmitting}
        className='mt-4'
      >
        {isSubmitting && (
          <ActivityIndicator
            animating={isSubmitting}
            size='small'
            color='gray'
          />
        )}
        <Text>Continue</Text>
      </Button>
      <View style={{ display: 'flex', flexDirection: 'row', gap: 3 }}>
        <Text variant={'muted'}>{"Don't have an account?"}</Text>
        <Link href='/sign-up'>
          <Text variant={'muted'} className='underline'>
            Sign up
          </Text>
        </Link>
      </View>
    </View>
  );
}
