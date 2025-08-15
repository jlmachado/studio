
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Settings, Image as ImageIcon, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { getHomepageImages, addHomepageImage, removeHomepageImage } from '@/lib/data';
import Image from 'next/image';

const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error); // Reject with the actual error
    reader.readAsDataURL(file);
  });
};

export default function SettingsPage() {
  const { toast } = useToast();
  const [images, setImages] = useState<string[]>([]);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadImages() {
      setIsLoading(true);
      const currentImages = await getHomepageImages();
      setImages(currentImages);
      setIsLoading(false);
    }
    loadImages();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setNewImageFile(event.target.files[0]);
    }
  };

  const handleAddImage = async () => {
    if (!newImageFile) {
      toast({
        title: 'Nenhum arquivo selecionado',
        description: 'Por favor, selecione uma imagem para adicionar.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSaving(true);

    try {
      const base64Url = await readFileAsDataURL(newImageFile);
      
      await addHomepageImage(base64Url);
      const updatedImages = await getHomepageImages();
      setImages(updatedImages);
      setNewImageFile(null);

      // Reset file input
      const fileInput = document.getElementById('new-image-file') as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      toast({
        title: 'Imagem Adicionada!',
        description: 'A nova imagem foi adicionada ao carrossel da página inicial.',
      });

    } catch (error: any) {
        console.error("Error converting file to base64:", error);
        toast({
            title: 'Erro de Leitura de Arquivo',
            description: `Não foi possível ler o arquivo: ${error.message || 'Erro desconhecido.'}`,
            variant: 'destructive',
        });
    } finally {
        setIsSaving(false);
    }
  };

  const handleRemoveImage = async (imageUrl: string) => {
    await removeHomepageImage(imageUrl);
    const updatedImages = await getHomepageImages();
    setImages(updatedImages);
    toast({
      title: 'Imagem Removida!',
      description: 'A imagem foi removida do carrossel.',
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
          <Settings />
          Configurações do Sistema
        </h1>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>Carrossel da Página Inicial</CardTitle>
          <CardDescription>
            Adicione ou remova as imagens que aparecem no carrossel da página inicial.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-2">
            <Label htmlFor="new-image-file">Adicionar nova imagem</Label>
            <div className="flex gap-2">
              <Input
                id="new-image-file"
                type="file"
                accept="image/png, image/jpeg, image/gif"
                onChange={handleFileChange}
              />
              <Button onClick={handleAddImage} disabled={isSaving || !newImageFile}>
                {isSaving ? <Loader2 className="animate-spin" /> : <PlusCircle />}
                Adicionar
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Imagens Atuais</h3>
            {isLoading ? (
              <p>Carregando imagens...</p>
            ) : images.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((url, index) => (
                  <div key={index} className="relative group border rounded-md overflow-hidden">
                    <Image
                      src={url}
                      alt={`Imagem do carrossel ${index + 1}`}
                      width={200}
                      height={150}
                      className="object-cover w-full aspect-video"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="destructive" size="icon" onClick={() => handleRemoveImage(url)}>
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                Nenhuma imagem no carrossel. Adicione uma acima.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
