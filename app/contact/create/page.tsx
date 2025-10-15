'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ContactService } from '../../lib/contact-service';
import { ContactFormData } from '../../types/contact';

export default function CreateContact() {
  const router = useRouter();
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    age: 0,
    phones: [{ number: '', type: 'celular' }]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Por favor, preencha o nome do contato');
      return;
    }

    if (formData.age <= 0) {
      alert('Por favor, preencha uma idade válida');
      return;
    }

    if (formData.phones.some(phone => !phone.number.trim())) {
      alert('Por favor, preencha todos os números de telefone');
      return;
    }

    ContactService.createContact(formData);
    router.push('/');
  };

  const addPhone = () => {
    setFormData({
      ...formData,
      phones: [...formData.phones, { number: '', type: 'celular' }]
    });
  };

  const removePhone = (index: number) => {
    if (formData.phones.length > 1) {
      setFormData({
        ...formData,
        phones: formData.phones.filter((_, i) => i !== index)
      });
    }
  };
