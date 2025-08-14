import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Ticket } from "lucide-react";

export default function MyBetsPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Minhas Apostas
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket />
            <span>Histórico de Apostas</span>
          </CardTitle>
          <CardDescription>
            Veja aqui todas as suas apostas realizadas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mt-4 text-muted-foreground">
            Nenhuma aposta encontrada.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
