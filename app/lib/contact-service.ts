import axios from 'axios';
import {
  Contact,
  ContactFormData,
  CreateContactCommand,
  UpdateContactCommand,
  ApiResponse,
  PaginatedResponse,
  PaginationFilter
} from '../types/contact';
// import { logger } from './logger';

const API_BASE_URL = 'http://localhost:5115/api/contacts';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

class ContactServiceClass {
  async testApiConnection(): Promise<boolean> {
    try {
      const response = await api.get('/GetPaginated?page=1&pageSize=1&search=');
      return response.status === 200;
    } catch (error) {
      console.error('Não foi possível conectar com a API:', error);
      return false;
    }
  }

  async getContactsPaginated(filter: PaginationFilter): Promise<PaginatedResponse<Contact>> {
    const params: { page: number; pageSize: number; search?: string } = {
      page: filter.pageNumber,
      pageSize: filter.pageSize
    };

    if (filter.searchTerm && filter.searchTerm.trim() !== '') {
      params.search = filter.searchTerm;
    }

    const response = await api.get('/GetPaginated', { params });

    const paginationHeader = response.headers['x-pagination'];
    const metadata = paginationHeader ? JSON.parse(paginationHeader) : undefined;

    return {
      ...response.data,
      metadata
    };
  }

  async getContactById(id: string): Promise<ApiResponse<Contact>> {
    const response = await api.get(`/${id}`);
    return response.data;
  }

  async createContact(formData: ContactFormData): Promise<ApiResponse<boolean>> {
    const command: CreateContactCommand = {
      nome: formData.nome,
      idade: formData.idade,
      telefones: formData.phones.map(phone => ({ numero: phone }))
    };

    const response = await api.post('/Create', command);
    return response.data;
  }

  async updateContact(id: string, formData: ContactFormData): Promise<ApiResponse<boolean>> {
    const command: UpdateContactCommand = {
      id,
      nome: formData.nome,
      idade: formData.idade,
      telefones: formData.phones.map(phone => ({ numero: phone }))
    };

    const response = await api.put('/Update', command);
    return response.data;
  }

  async deleteContact(id: string): Promise<ApiResponse<boolean>> {
    try {
      const contactResponse = await this.getContactById(id);
      const contactName = contactResponse.data?.nome || 'Nome não encontrado';

      const response = await api.delete(`/${id}`);

      // if (response.data.success) {
      //   logger.logContactDeletion(id, contactName);
      // }

      return response.data;
    } catch (error) {
      console.error('Erro ao excluir contato:', error);
      throw error;
    }
  }
}

export const ContactService = new ContactServiceClass();
