

'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Settings, Image as ImageIcon, PlusCircle, Trash2, Loader2, Upload, AlertTriangle } from 'lucide-react';
import { getHomepageImages, addHomepageImage, removeHomepageImage, getLogo, setLogo, resetSystemData } from '@/lib/data';
import Image from 'next/image';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Alert, AlertTitle } from '@/components/ui/alert';

const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

function DangerousActionsCard() {
    const { toast } = useToast();
    const [isResetting, setIsResetting] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleReset = async () => {
        setIsResetting(true);
        try {
            await resetSystemData();
            toast({
                title: "Sistema Resetado!",
                description: "Todas as apostas e resultados foram apagados e os saldos de todos os usuários (incluindo descarga) foram zerados."
            });
        } catch (error: any) {
            toast({
                title: "Erro ao Resetar",
                description: error.message || "Ocorreu um erro ao limpar os dados do sistema.",
                variant: "destructive"
            });
        } finally {
            setIsResetting(false);
            setIsDialogOpen(false);
            setConfirmationText('');
        }
    }

    return (
        <Card className="border-destructive">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle />
                    <span>Ações Perigosas</span>
                </CardTitle>
                <CardDescription>
                    As ações nesta seção são irreversíveis. Use com extrema cautela.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Label>Limpar Dados do Sistema</Label>
                <p className="text-sm text-muted-foreground mb-2">
                    Esta ação irá apagar permanentemente todas as apostas, resultados e zerará o saldo de todos os usuários (incluindo a conta de descarga).
                </p>
                 <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">Limpar Dados do Sistema</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação é irreversível. Todas as apostas, resultados e o histórico financeiro (incluindo o saldo de descarga) serão apagados. Para confirmar, digite <strong>LIMPAR</strong> no campo abaixo.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <Input 
                            value={confirmationText}
                            onChange={(e) => setConfirmationText(e.target.value)}
                            placeholder='Digite LIMPAR para confirmar'
                        />
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setConfirmationText('')}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                                onClick={handleReset} 
                                disabled={confirmationText !== 'LIMPAR' || isResetting}
                            >
                               {isResetting ? <Loader2 className="animate-spin" /> : "Eu entendo, limpar todos os dados"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    )
}


export default function SettingsPage() {
  const { toast } = useToast();
  // Carousel state
  const [images, setImages] = useState<string[]>([]);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [isCarouselLoading, setIsCarouselLoading] = useState(true);
  const [isCarouselSaving, setIsCarouselSaving] = useState(false);
  const carouselInputRef = useRef<HTMLInputElement>(null);

  // Logo state
  const [logoUrl, setLogoUrl] = useState('');
  const [newLogoFile, setNewLogoFile] = useState<File | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(true);
  const [isLogoSaving, setIsLogoSaving] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadData() {
      setIsCarouselLoading(true);
      setIsLogoLoading(true);
      try {
        const [currentImages, currentLogo] = await Promise.all([
          getHomepageImages(),
          getLogo()
        ]);
        setImages(currentImages || []);
        setLogoUrl(currentLogo || '');
      } catch (error) {
        toast({
          title: 'Erro ao carregar dados',
          description: 'Não foi possível buscar as imagens e o logo.',
          variant: 'destructive',
        });
      } finally {
        setIsCarouselLoading(false);
        setIsLogoLoading(false);
      }
    }
    loadData();
  }, [toast]);

  // Carousel handlers
  const handleCarouselFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setNewImageFile(event.target.files[0]);
    }
  };

  const handleAddImage = async () => {
    if (!newImageFile) {
      toast({
        title: 'Nenhum arquivo selecionado',
        description: 'Por favor, selecione uma imagem para adicionar ao carrossel.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsCarouselSaving(true);
    try {
      const base64Url = await readFileAsDataURL(newImageFile);
      await addHomepageImage(base64Url);
      const updatedImages = await getHomepageImages();
      setImages(updatedImages);
      setNewImageFile(null);
      
      toast({
        title: 'Imagem Adicionada!',
        description: 'A nova imagem foi adicionada ao carrossel.',
      });
    } catch (error: any) {
        toast({
            title: 'Erro de Leitura de Arquivo',
            description: error.message || 'Não foi possível ler o arquivo da imagem. Tente novamente.',
            variant: 'destructive',
        });
    } finally {
        if (carouselInputRef.current) {
          carouselInputRef.current.value = "";
        }
        setIsCarouselSaving(false);
    }
  };

  const handleRemoveImage = async (imageUrl: string) => {
    try {
      await removeHomepageImage(imageUrl);
      const updatedImages = await getHomepageImages();
      setImages(updatedImages);
      toast({
        title: 'Imagem Removida!',
        description: 'A imagem foi removida do carrossel.',
      });
    } catch (error) {
       toast({
        title: 'Erro ao remover imagem',
        description: 'Não foi possível remover a imagem.',
        variant: 'destructive',
      });
    }
  };

  // Logo handlers
  const handleLogoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setNewLogoFile(event.target.files[0]);
    }
  };
  
  const handleSetLogo = async () => {
    if (!newLogoFile) {
      toast({
        title: 'Nenhum arquivo selecionado',
        description: 'Por favor, selecione uma imagem para o novo logo.',
        variant: 'destructive',
      });
      return;
    }

    setIsLogoSaving(true);
    try {
      const base64Url = await readFileAsDataURL(newLogoFile);
      await setLogo(base64Url);
      const updatedLogo = await getLogo();
      setLogoUrl(updatedLogo || '');
      setNewLogoFile(null);

      toast({
        title: 'Logo Atualizado!',
        description: 'O novo logo foi salvo e será exibido em todo o site.',
      });
    } catch (error: any) {
        toast({
            title: 'Erro ao Salvar Logo',
            description: error.message || 'Não foi possível salvar o novo logo. Tente novamente.',
            variant: 'destructive',
        });
    } finally {
        if (logoInputRef.current) {
            logoInputRef.current.value = "";
        }
        setIsLogoSaving(false);
    }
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
          <CardTitle>Logo do Sistema</CardTitle>
          <CardDescription>
            Altere o logo que aparece no cabeçalho de todo o site.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">Logo Atual</h3>
                 {isLogoLoading ? (
                  <p>Carregando logo...</p>
                ) : logoUrl ? (
                    <div className="p-4 border rounded-md bg-muted max-w-[200px]">
                        <Image
                            src={logoUrl}
                            alt="Logo atual"
                            width={160}
                            height={40}
                            className="object-contain"
                            priority
                        />
                    </div>
                ) : (
                  <p>Nenhum logo definido.</p>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="new-logo-file">Alterar logo</Label>
                <div className="flex gap-2">
                <Input
                    id="new-logo-file"
                    ref={logoInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/gif, image/svg+xml"
                    onChange={handleLogoFileChange}
                />
                <Button onClick={handleSetLogo} disabled={isLogoSaving || !newLogoFile}>
                    {isLogoSaving ? <Loader2 className="animate-spin" /> : <Upload />}
                    Salvar Logo
                </Button>
                </div>
            </div>
        </CardContent>
      </Card>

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
                ref={carouselInputRef}
                type="file"
                accept="image/png, image/jpeg, image/gif"
                onChange={handleCarouselFileChange}
              />
              <Button onClick={handleAddImage} disabled={isCarouselSaving || !newImageFile}>
                {isCarouselSaving ? <Loader2 className="animate-spin" /> : <PlusCircle />}
                Adicionar
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Imagens Atuais</h3>
            {isCarouselLoading ? (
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

      <DangerousActionsCard />
    </div>
  );
}
