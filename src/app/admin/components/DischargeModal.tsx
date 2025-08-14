
'use client';

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { setDischargeThreshold } from "@/lib/data";
import { FileOutput } from "lucide-react";


interface DischargeModalProps {
    currentThreshold: number;
    onThresholdUpdate: () => void;
}

export function DischargeModal({ currentThreshold, onThresholdUpdate }: DischargeModalProps) {
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [threshold, setThreshold] = useState<number | string>(currentThreshold);
    
    // Sync state when dialog opens
    useEffect(() => {
        if(isOpen) {
            setThreshold(currentThreshold);
        }
    }, [isOpen, currentThreshold]);

    const handleSave = async () => {
        const numericThreshold = Number(threshold);
        if (isNaN(numericThreshold) || numericThreshold <= 0) {
            toast({
                title: "Valor Inválido",
                description: "Por favor, insira um valor numérico positivo.",
                variant: "destructive"
            });
            return;
        }
        await setDischargeThreshold(numericThreshold);
        toast({
            title: "Limite de Descarga Atualizado",
            description: `O novo limite para prêmios é de ${numericThreshold.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`,
        });
        onThresholdUpdate();
        setIsOpen(false);
    };

    return (
         <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <FileOutput className="mr-2 h-4 w-4" />
                    Descarga
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Configurar Descarga de Apostas</DialogTitle>
                    <DialogDescription>
                        Defina o valor máximo do prêmio que a banca cobrirá. Apostas com prêmios potenciais acima deste valor serão descarregadas.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="threshold" className="text-right">
                            Valor (R$)
                        </Label>
                        <Input
                            id="threshold"
                            type="number"
                            value={threshold}
                            onChange={(e) => setThreshold(e.target.value)}
                            className="col-span-3"
                            placeholder="Ex: 1000"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={handleSave}>Salvar Alterações</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
