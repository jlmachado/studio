import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Admin Panel
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield/>
            <span>Welcome, Administrator</span>
          </CardTitle>
          <CardDescription>
            This is the central hub for managing the Animal Fortune application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            Here you will be able to configure contests, view user bets, manage results, and oversee the entire system.
          </p>
          <p className="mt-4 text-muted-foreground">
            Administrative features are currently under development.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
