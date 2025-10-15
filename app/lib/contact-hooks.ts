import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ContactService } from './contact-service';
import { Contact, ContactFormData, PaginationFilter } from '../types/contact';

export const contactKeys = {
  all: ['contacts'] as const,
  paginated: (filter: PaginationFilter) => [...contactKeys.all, 'paginated', filter] as const,
  detail: (id: string) => [...contactKeys.all, 'detail', id] as const,
};

export function useContactsPaginated(filter: PaginationFilter) {
  return useQuery({
    queryKey: contactKeys.paginated(filter),
    queryFn: () => ContactService.getContactsPaginated(filter),
    staleTime: 30000,
  });
}

export function useContact(id: string) {
  return useQuery({
    queryKey: contactKeys.detail(id),
    queryFn: () => ContactService.getContactById(id),
    enabled: !!id,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: ContactFormData) => ContactService.createContact(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contactKeys.all });
    },
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: ContactFormData }) =>
      ContactService.updateContact(id, formData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: contactKeys.all });
    },
  });
}
