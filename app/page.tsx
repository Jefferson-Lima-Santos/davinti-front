'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Chip
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Add, Edit, Phone } from '@mui/icons-material';
import { useContactsPaginated } from './lib/contact-hooks';
import { ContactService } from './lib/contact-service';
import { useDebounce } from './lib/useDebounce';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const paginationFilter = {
    pageNumber: 1,
    pageSize: 10,
    searchTerm: debouncedSearchQuery
  };

  const { 
    data: contactsResponse, 
    isLoading, 
    error, 
    refetch 
  } = useContactsPaginated(paginationFilter);

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        await ContactService.testApiConnection();
        setApiStatus('online');
      } catch (error) {
        setApiStatus('offline');
      }
    };

    checkApiStatus();
  }, []);

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Erro ao carregar contatos
          </Typography>
          <Button onClick={() => refetch()} sx={{ mt: 1 }}>
            Tentar novamente
          </Button>
        </Alert>
      </Container>
    );
  }

  const contacts = contactsResponse?.data || [];
  const metadata = contactsResponse?.metadata;

  const columns: GridColDef[] = [
    {
      field: 'nome',
      headerName: 'Nome',
      width: 250,
      sortable: true
    },
    {
      field: 'idade',
      headerName: 'Idade',
      width: 100,
      type: 'number',
      sortable: true,
      renderCell: (params) => `${params.value} ${params.value === 1 ? 'ano' : 'anos'}`
    },
    {
      field: 'telefones',
      headerName: 'Telefones',
      width: 350,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 1 }}>
          {params.value?.map((telefone: any, index: number) => (
            <Chip
              key={index}
              icon={<Phone sx={{ fontSize: 14 }} />}
              label={telefone.numero}
              size="small"
              variant="outlined"
            />
          ))}
        </Box>
      )
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Ações',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          key="edit"
          icon={<Edit />}
          label="Editar"
          component={Link}
          href={`/contact/${params.id}`}
          color="primary"
        />
      ]
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          DaVinci - Agenda de Contatos
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Gerencie seus contatos de forma simples e eficiente
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 4, alignItems: 'center' }}>
        <TextField
          fullWidth
          placeholder="Pesquisar por nome ou telefone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          variant="outlined"
          disabled={isLoading || apiStatus !== 'online'}
        />
        <Button
          component={Link}
          href="/contact/create"
          variant="contained"
          startIcon={<Add />}
          sx={{ minWidth: '200px' }}
          disabled={apiStatus !== 'online'}
        >
          Novo Contato
        </Button>
      </Box>

      {metadata && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Total de {metadata.totalCount} contatos
          </Typography>
        </Box>
      )}

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={contacts}
          columns={columns}
          loading={isLoading}
          pageSizeOptions={[25]}
          paginationModel={{ page: 0, pageSize: 10 }}
          disableRowSelectionOnClick
          getRowHeight={() => 'auto'}
          sx={{
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center',
            },
            '& .MuiDataGrid-row': {
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            },
          }}
          localeText={{
            noRowsLabel: searchQuery
              ? 'Nenhum contato encontrado'
              : 'Nenhum contato cadastrado',
            toolbarDensity: 'Densidade',
            toolbarDensityLabel: 'Densidade',
            toolbarDensityCompact: 'Compacta',
            toolbarDensityStandard: 'Padrão',
            toolbarDensityComfortable: 'Confortável',
          }}
        />
      </Box>

      {contacts.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchQuery
              ? 'Tente alterar os termos da pesquisa'
              : 'Clique em "Novo Contato" para começar'
            }
          </Typography>
          {!searchQuery && (
            <Button
              component={Link}
              href="/contact/create"
              variant="contained"
              startIcon={<Add />}
            >
              Criar primeiro contato
            </Button>
          )}
        </Box>
      )}
    </Container>
  );
}
