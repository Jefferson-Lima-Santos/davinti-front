'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Box,
  IconButton,
  CircularProgress,
  Alert
} from '@mui/material';
import { ArrowBack, Add, Remove } from '@mui/icons-material';
import { z } from 'zod';
import { useContact, useUpdateContact } from '../../lib/contact-hooks';
import { Contact, ContactFormData } from '../../types/contact';
import { formatPhoneNumber, cleanPhoneNumber, isValidPhoneNumber } from '../../utils/phoneFormatter';
import { calculateAge, getMaxBirthDate, getMinBirthDate } from '../../utils/dateUtils';

const phoneSchema = z.string()
  .refine((value) => {
    const cleaned = cleanPhoneNumber(value);
    return cleaned.length >= 10 && cleaned.length <= 11;
  }, 'Número deve ter entre 10 e 11 dígitos');

const contactSchema = z.object({
  nome: z.string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  idade: z.number()
    .min(0, 'Idade deve ser maior ou igual a 0')
    .max(150, 'Idade deve ser menor que 150'),
  phones: z.array(phoneSchema)
    .min(1, 'Pelo menos um telefone é obrigatório')
});

interface FormState {
  nome: string;
  birthDate: string;
  phones: string[];
}

interface FieldErrors {
  nome?: string;
  birthDate?: string;
  phones?: string[];
}

export default function EditContact() {
  const router = useRouter();
  const params = useParams();
  const contactId = params.id as string;

  const { data: contactResponse, isLoading, error } = useContact(contactId);
  const updateContactMutation = useUpdateContact();

  const [formState, setFormState] = useState<FormState>({
    nome: '',
    birthDate: '',
    phones: ['']
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (contactResponse?.succeeded && contactResponse.data) {
      const contact = contactResponse.data;

      const currentYear = new Date().getFullYear();
      const birthYear = currentYear - contact.idade;
      const approximateBirthDate = `${birthYear}-01-01`;

      setFormState({
        nome: contact.nome,
        birthDate: approximateBirthDate,
        phones: contact.telefones?.length > 0
          ? contact.telefones.map(t => formatPhoneNumber(t.numero))
          : ['']
      });
    }
  }, [contactResponse]);

  const validatePhones = (phones: string[]): string[] => {
    const phoneErrors: string[] = [];
    const cleanedPhones = phones.map(p => cleanPhoneNumber(p));

    phones.forEach((phone, index) => {
      if (!phone.trim()) {
        phoneErrors[index] = 'Número é obrigatório';
        return;
      }

      if (!isValidPhoneNumber(phone)) {
        phoneErrors[index] = 'Número deve ter entre 10 e 11 dígitos';
        return;
      }

      const currentCleaned = cleanedPhones[index];
      const duplicateIndex = cleanedPhones.findIndex((p, i) => i !== index && p === currentCleaned);

      if (duplicateIndex !== -1) {
        phoneErrors[index] = 'Número já foi adicionado';
        return;
      }

      phoneErrors[index] = '';
    });

    return phoneErrors;
  };

  const validateField = (field: keyof FormState, value: any) => {
    const newErrors = { ...errors };

    if (field === 'nome') {
      try {
        contactSchema.shape.nome.parse(value);
        delete newErrors.nome;
      } catch (error) {
        if (error instanceof z.ZodError) {
          newErrors.nome = error.issues[0]?.message || 'Erro de validação';
        }
      }
    } else if (field === 'birthDate') {
      if (!value) {
        newErrors.birthDate = 'Data de nascimento é obrigatória';
      } else {
        const birthDate = new Date(value);
        const today = new Date();

        if (birthDate > today) {
          newErrors.birthDate = 'Data de nascimento não pode ser no futuro';
        } else {
          delete newErrors.birthDate;
        }
      }
    } else if (field === 'phones') {
      const phoneErrors = validatePhones(value);
      if (phoneErrors.some(error => error)) {
        newErrors.phones = phoneErrors;
      } else {
        delete newErrors.phones;
      }
    }

    setErrors(newErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formState.birthDate) {
      setErrors({ ...errors, birthDate: 'Data de nascimento é obrigatória' });
      return;
    }

    const age = calculateAge(new Date(formState.birthDate));
    const formData: ContactFormData = {
      nome: formState.nome,
      idade: age,
      phones: formState.phones.map(p => cleanPhoneNumber(p))
    };

    try {
      contactSchema.parse(formData);

      const phoneErrors = validatePhones(formState.phones);
      if (phoneErrors.some(error => error)) {
        setErrors({ ...errors, phones: phoneErrors });
        return;
      }

      const result = await updateContactMutation.mutateAsync({ id: contactId, formData });

      if (result.succeeded) {
        router.push('/');
      } else {
        setErrors({
          ...errors,
          nome: result.errors?.[0] || 'Erro ao atualizar contato'
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: FieldErrors = {};

        error.issues.forEach(issue => {
          const path = issue.path[0] as string;
          if (path === 'nome') {
            fieldErrors.nome = issue.message;
          } else if (path === 'idade') {
            fieldErrors.birthDate = 'Data de nascimento inválida';
          }
        });

        setErrors({ ...errors, ...fieldErrors });
      }
    }
  };

  const addPhone = () => {
    const newPhones = [...formState.phones, ''];
    setFormState({ ...formState, phones: newPhones });
    validateField('phones', newPhones);
  };

  const removePhone = (index: number) => {
    if (formState.phones.length > 1) {
      const newPhones = formState.phones.filter((_, i) => i !== index);
      setFormState({ ...formState, phones: newPhones });
      validateField('phones', newPhones);
    }
  };

  const updatePhone = (index: number, value: string) => {
    const formattedValue = formatPhoneNumber(value);
    const updatedPhones = formState.phones.map((phone, i) =>
      i === index ? formattedValue : phone
    );
    setFormState({ ...formState, phones: updatedPhones });
    validateField('phones', updatedPhones);
  };

  const handleNameChange = (value: string) => {
    setFormState({ ...formState, nome: value });
    validateField('nome', value);
  };

  const handleBirthDateChange = (value: string) => {
    setFormState({ ...formState, birthDate: value });
    validateField('birthDate', value);
  };

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !contactResponse?.succeeded) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Contato não encontrado
          </Typography>
          <Button
            component={Link}
            href="/"
            variant="contained"
            sx={{ mt: 2 }}
          >
            Voltar para a agenda
          </Button>
        </Box>
      </Container>
    );
  }

  const contact = contactResponse.data;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          component={Link}
          href="/"
          startIcon={<ArrowBack />}
          sx={{ mb: 2 }}
        >
          Voltar para a agenda
        </Button>
        <Typography variant="h4" component="h1" gutterBottom>
          Editar Contato
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Altere as informações do contato
        </Typography>
      </Box>

      {updateContactMutation.error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          Erro ao atualizar contato. Tente novamente.
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                fullWidth
                label="Nome"
                required
                value={formState.nome}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Digite o nome completo"
                error={!!errors.nome}
                helperText={errors.nome}
                disabled={updateContactMutation.isPending}
              />

              <TextField
                fullWidth
                label="Data de Nascimento"
                type="date"
                required
                InputLabelProps={{ shrink: true }}
                inputProps={{
                  max: getMaxBirthDate(),
                  min: getMinBirthDate()
                }}
                value={formState.birthDate}
                onChange={(e) => handleBirthDateChange(e.target.value)}
                error={!!errors.birthDate}
                helperText={errors.birthDate || (formState.birthDate ? `Idade: ${calculateAge(new Date(formState.birthDate))} anos` : '')}
                disabled={updateContactMutation.isPending}
              />

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Telefones</Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Add />}
                    onClick={addPhone}
                    disabled={updateContactMutation.isPending}
                  >
                    Adicionar telefone
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {formState.phones.map((phone, index) => (
                    <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <TextField
                        fullWidth
                        placeholder="(11) 99999-9999"
                        value={phone}
                        onChange={(e) => updatePhone(index, e.target.value)}
                        required
                        inputProps={{ maxLength: 15 }}
                        error={!!(errors.phones && errors.phones[index])}
                        helperText={errors.phones && errors.phones[index]}
                        disabled={updateContactMutation.isPending}
                      />
                      {formState.phones.length > 1 && (
                        <IconButton
                          onClick={() => removePhone(index)}
                          color="error"
                          title="Remover telefone"
                          disabled={updateContactMutation.isPending}
                        >
                          <Remove />
                        </IconButton>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, pt: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={updateContactMutation.isPending}
                  startIcon={updateContactMutation.isPending ? <CircularProgress size={20} /> : null}
                >
                  {updateContactMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
                <Button
                  component={Link}
                  href="/"
                  variant="outlined"
                  size="large"
                  sx={{ minWidth: '120px' }}
                  disabled={updateContactMutation.isPending}
                >
                  Cancelar
                </Button>
              </Box>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
