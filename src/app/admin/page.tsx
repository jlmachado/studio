import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Painel Administrativo
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield/>
            <span>Bem-vindo, Administrador</span>
          </CardTitle>
          <CardDescription>
            Este é o hub central para gerenciar a aplicação Animal Fortune.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            Aqui você poderá configurar concursos, visualizar apostas de usuários, gerenciar resultados e supervisionar todo o sistema.
          </p>
          <p className="mt-4 text-muted-foreground">
            Os recursos administrativos estão atualmente em desenvolvimento.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
