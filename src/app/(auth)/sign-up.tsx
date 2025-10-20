import * as React from 'react';
import { View, Alert, ActivityIndicator } from 'react-native';
import { useSignUp } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';

import { useForm, Controller } from 'react-hook-form';

type FormData = {
  emailAddress: string;
  password: string;
};

export default function SignUpScreen() {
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

  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState('');

  // Handle submission of sign-up form
  const onSignUpPress = async (data: FormData) => {
    if (!isLoaded) return;

    const { emailAddress, password } = data;

    // Start sign-up process using email and password provided
    try {
      await signUp.create({
        emailAddress,
        password,
      });

      // Send user an email with verification code
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });

      // Set 'pendingVerification' to true to display second form
      // and capture OTP code
      setPendingVerification(true);
    } catch (err) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert('Error', (err as Error).message);
    }
  };

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return;

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      });

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === 'complete') {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace('/');
      } else {
        // If the status is not complete, check why. User may need to
        // complete further steps.
        console.error(JSON.stringify(signUpAttempt, null, 2));
        Alert.alert(
          'Error',
          'Verification not completed. Please try signing up again.'
        );
      }
    } catch (err) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2));
      Alert.alert('Error', (err as Error).message);
    }
  };

  if (pendingVerification) {
    return (
      <View className='flex-1 py-10 gap-5  px-4 text-xl'>
        <Text variant={'h1'}>Verify your email</Text>
        <Input
          value={code}
          placeholder='Enter your verification code'
          onChangeText={(code) => setCode(code)}
        />
        <Button onPress={onVerifyPress} variant={'outline'}>
          <Text>Verify</Text>
        </Button>
      </View>
    );
  }

  return (
    <View className='flex-1 py-2 gap-2  px-4 text-xl'>
      <Label>Email Address</Label>
      <Controller
        control={control}
        name='emailAddress'
        rules={{
          required: 'Email is required',
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Invalid email address',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            autoCapitalize='none'
            placeholder='Enter email'
            keyboardType='email-address'
            returnKeyType='next'
            onChangeText={onChange}
            value={value}
            onBlur={onBlur}
          />
        )}
      />
      {errors.emailAddress && (
        <Text variant={'muted'} className='text-red-500'>
          {errors.emailAddress.message}
        </Text>
      )}

      <Label>Password</Label>
      <Controller
        control={control}
        name='password'
        rules={{
          required: 'Password is required',
          minLength: {
            value: 8,
            message: 'Password must be at least 8 characters long',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            placeholder='Enter password'
            secureTextEntry
            returnKeyType='done'
            onChangeText={onChange}
            value={value}
            onBlur={onBlur}
          />
        )}
      />
      {errors.password && (
        <Text variant={'muted'} className='text-red-500'>
          {errors.password.message}
        </Text>
      )}
      <Button
        onPress={handleSubmit(onSignUpPress)}
        variant={'default'}
        disabled={isSubmitting}
        className='mt-4'
      >
        <ActivityIndicator animating={isSubmitting} size='small' color='gray' />
        <Text>Continue</Text>
      </Button>
      <View style={{ display: 'flex', flexDirection: 'row', gap: 3 }}>
        <Text variant={'muted'}>Already have an account?</Text>
        <Link href='../' className='underline'>
          <Text variant={'muted'}>Sign in</Text>
        </Link>
      </View>
    </View>
  );
}
