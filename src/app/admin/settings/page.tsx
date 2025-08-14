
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

export default function SettingsPage() {
  const { toast } = useToast();
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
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

  const handleAddImage = async () => {
    if (!newImageUrl || !newImageUrl.startsWith('http')) {
      toast({
        title: 'URL Inválida',
        description: 'Por favor, insira uma URL de imagem válida (começando com http).',
        variant: 'destructive',
      });
      return;
    }
    setIsSaving(true);
    await addHomepageImage(newImageUrl);
    const updatedImages = await getHomepageImages();
    setImages(updatedImages);
    setNewImageUrl('');
    setIsSaving(false);
    toast({
      title: 'Imagem Adicionada!',
      description: 'A nova imagem foi adicionada ao carrossel da página inicial.',
    });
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
            <Label htmlFor="new-image-url">URL da Nova Imagem (PNG)</Label>
            <div className="flex gap-2">
              <Input
                id="new-image-url"
                placeholder="https://exemplo.com/imagem.png"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
              />
              <Button onClick={handleAddImage} disabled={isSaving}>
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
