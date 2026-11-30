import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { porSemana } from "@/lib/padroes";

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid var(--border)",
  background: "var(--card)",
};

/** Gráfico de evolução semanal do diário — usado no app e na demonstração da landing. */
export function GraficoEvolucao({ dados }: { dados: ReturnType<typeof porSemana> }) {
  return (
    <Tabs defaultValue="bem-estar" className="mt-4">
      <TabsList className="h-auto flex-wrap rounded-full">
        <TabsTrigger value="bem-estar" className="rounded-full">
          Sono, humor e energia
        </TabsTrigger>
        <TabsTrigger value="calorao" className="rounded-full">
          Calorões
        </TabsTrigger>
      </TabsList>

      <TabsContent value="bem-estar" className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="semana" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
            <YAxis domain={[0, 5]} width={28} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Line type="monotone" dataKey="sono" name="Sono" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="humor" name="Humor" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="energia" name="Energia" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </TabsContent>

      <TabsContent value="calorao" className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="semana" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
            <YAxis domain={[0, 5]} width={28} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="calorao" name="Calorão (média)" fill="var(--chart-1)" radius={8} />
          </BarChart>
        </ResponsiveContainer>
      </TabsContent>
    </Tabs>
  );
}
