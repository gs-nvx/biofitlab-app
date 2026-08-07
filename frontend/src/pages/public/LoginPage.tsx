import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router';
import { Container, Paper, Title, TextInput, PasswordInput, Button, Stack, Alert } from '@mantine/core';

import { useAuth } from '../../auth/useAuth';

const loginSchema = z.object({
  email: z.string().email('Email non valida'),
  password: z.string().min(1, 'Password obbligatoria'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      await login(values.email, values.password);
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname;
      navigate(from ?? '/', { replace: true });
    } catch {
      setServerError('Credenziali non valide.');
    }
  }

  return (
    <Container size={420} py="xl">
      <Title order={2} ta="center" mb="lg">
        Accedi a BioFitLab
      </Title>
      <Paper withBorder shadow="sm" p="lg" radius="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack>
            {serverError && (
              <Alert color="red" variant="light">
                {serverError}
              </Alert>
            )}
            <TextInput
              label="Email"
              placeholder="nome@esempio.it"
              error={errors.email?.message}
              {...register('email')}
            />
            <PasswordInput
              label="Password"
              placeholder="La tua password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" loading={isSubmitting} fullWidth mt="sm">
              Accedi
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}