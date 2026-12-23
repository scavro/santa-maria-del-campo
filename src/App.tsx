import { useCallback, useState } from 'react';
import type { FotoArchivo, Modelo3DId, MonumentoPatrimonio } from './data';
import { ArchiveCatalog } from './components/ArchiveCatalog';
import { DetailDialog } from './components/DetailDialog';
import type { DialogContentState } from './components/DetailDialog';
import { DocumentarySection } from './components/DocumentarySection';
import { FiguresSection } from './components/FiguresSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeritageGallery } from './components/HeritageGallery';
import { Hero } from './components/Hero';
import { HistorySection } from './components/HistorySection';
import { Hybrid3DExplorer } from './components/Hybrid3DExplorer';

export function App() {
  const [dialogContent, setDialogContent] = useState<DialogContentState>(null);
  const [externalModelRequest, setExternalModelRequest] = useState<{
    modelId: Modelo3DId;
    nonce: number;
  } | null>(null);

  const handleOpenPhoto = useCallback((photo: FotoArchivo) => {
    setDialogContent({ type: 'photo', photo });
  }, []);

  const handleOpenMonument = useCallback((monument: MonumentoPatrimonio) => {
    setDialogContent({ type: 'monument', monument });
  }, []);

  const handleOpenMonument3D = useCallback((modelId: Modelo3DId) => {
    setExternalModelRequest({ modelId, nonce: Date.now() });
    const explorerEl = document.getElementById('explorador-3d');
    if (explorerEl) {
      explorerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <Header />

      <main id="contenido-principal">
        <Hero onOpenPhoto={handleOpenPhoto} />

        <Hybrid3DExplorer
          externalModelRequest={externalModelRequest}
          onOpenMonumentDialog={handleOpenMonument}
        />

        <DocumentarySection />

        <HistorySection />

        <HeritageGallery
          onOpenPhoto={handleOpenPhoto}
          onOpenMonument={handleOpenMonument}
          onOpenMonument3D={handleOpenMonument3D}
        />

        <FiguresSection />

        <ArchiveCatalog />
      </main>

      <Footer />

      <DetailDialog
        content={dialogContent}
        onClose={() => setDialogContent(null)}
        onOpenPhoto={handleOpenPhoto}
        onOpenMonument3D={handleOpenMonument3D}
      />
    </>
  );
}

export default App;
