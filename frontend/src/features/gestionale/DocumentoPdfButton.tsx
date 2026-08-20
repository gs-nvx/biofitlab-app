import { useState } from 'react';
import { Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { fetchDocumentoPdfBlob } from '../../api/gestionale.api';

interface DocumentoPdfButtonProps {
  documentoId: number;
  numeroProgressivo: string;
}

export function DocumentoPdfButton({ documentoId, numeroProgressivo }: DocumentoPdfButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleDownload() {
    setIsLoading(true);
    try {
      const blob = await fetchDocumentoPdfBlob(documentoId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Fattura_${numeroProgressivo.replace('/', '-')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel download del PDF' });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button variant="light" size="xs" onClick={handleDownload} loading={isLoading}>
      Scarica PDF
    </Button>
  );
}