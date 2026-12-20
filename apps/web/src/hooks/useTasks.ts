import { listTasks, type TaskOverviewPage } from "../api/tasks";
import { createSharedPolling } from "./sharedPolling";

const tasks = createSharedPolling<TaskOverviewPage>(
  { items: [], nextCursor: null }, listTasks, "Error cargando tareas",
);

export function useTasks(enabled: boolean) {
  const { data, error } = tasks.useState(enabled);
  return {
    tasks: data.items,
    workerRunning: data.worker?.running ?? false,
    workerLastTickAt: data.worker?.lastTickAt,
    hasMore: data.nextCursor !== null,
    error,
    refresh: tasks.refresh,
  };
}
