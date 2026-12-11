import type { ReactNode } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function ChartCard({ title, description, action, className, children }: ChartCardProps) {
  return (
    <Card className={cn("gap-5 rounded-2xl", className)}>
      <CardHeader>
        <CardTitle className="font-medium">{title}</CardTitle>
        {description && <CardDescription className="text-xs text-foreground-muted">{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="flex-1 justify-center">{children}</CardContent>
    </Card>
  );
}
