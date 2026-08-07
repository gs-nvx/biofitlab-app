import { useState } from 'react';
import { ActionIcon, FileButton, Modal, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { fetchEsercizioVideoBlob } from '../../api/allenamenti.api';
import { useUploadEsercizioVideo } from './esercizi.queries';
import type { EsercizioResponse } from '../../types/allenamenti';

interface EsercizioVideoButtonProps {
  esercizio: EsercizioResponse;
}

export function EsercizioVideoButton({ esercizio }: EsercizioVideoButtonProps) {
  const uploadVideo = useUploadEsercizioVideo();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);

  async function handleUpload(file: File | null) {
    if (!file) return;
    try {
      await uploadVideo.mutateAsync({ id: esercizio.id, file });
      notifications.show({ color: 'green', message: 'Video caricato' });
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel caricamento del video' });
    }
  }

  async function handleView() {
    setIsLoadingVideo(true);
    try {
      const blob = await fetchEsercizioVideoBlob(esercizio.id);
      setVideoUrl(URL.createObjectURL(blob));
    } catch {
      notifications.show({ color: 'red', message: 'Errore nel caricamento del video' });
    } finally {
      setIsLoadingVideo(false);
    }
  }

  function handleCloseModal() {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoUrl(null);
  }

  return (
    <>
      {esercizio.videoDisponibile ? (
        <Tooltip label="Visualizza video">
          <ActionIcon variant="light" onClick={handleView} loading={isLoadingVideo}>
            ▶
          </ActionIcon>
        </Tooltip>
      ) : (
        <FileButton onChange={handleUpload} accept="video/mp4,video/quicktime">
          {(props) => (
            <Tooltip label="Carica video">
              <ActionIcon variant="light" loading={uploadVideo.isPending} {...props}>
                ⬆
              </ActionIcon>
            </Tooltip>
          )}
        </FileButton>
      )}

      <Modal opened={videoUrl !== null} onClose={handleCloseModal} title={esercizio.nome} size="lg" centered>
        {videoUrl && (
          <video src={videoUrl} controls style={{ width: '100%' }} />
        )}
      </Modal>
    </>
  );
}