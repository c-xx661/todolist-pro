import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isToday from 'dayjs/plugin/isToday';
import 'dayjs/locale/zh-cn';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(isToday);
dayjs.locale('zh-cn');

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD HH:mm') => {
  return dayjs(date).format(format);
};

export const formatDateOnly = (date: string | Date) => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const isOverdue = (dueDate: string | Date) => {
  return dayjs(dueDate).isBefore(dayjs(), 'day');
};

export const isDueToday = (dueDate: string | Date) => {
  return dayjs(dueDate).isToday();
};

export const isDueThisWeek = (dueDate: string | Date) => {
  const today = dayjs();
  const endOfWeek = today.endOf('week');
  return dayjs(dueDate).isSameOrAfter(today, 'day') && dayjs(dueDate).isSameOrBefore(endOfWeek, 'day');
};

export const getDaysUntilDue = (dueDate: string | Date) => {
  return dayjs(dueDate).diff(dayjs(), 'day');
};

export const isCreatedToday = (createdAt: string | Date) => {
  return dayjs(createdAt).isToday();
};

export const isCreatedThisWeek = (createdAt: string | Date) => {
  const today = dayjs();
  const startOfWeek = today.startOf('week');
  return dayjs(createdAt).isSameOrAfter(startOfWeek, 'day');
};

export const getPriorityLabel = (priority: string) => {
  const labels: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
  };
  return labels[priority] || priority;
};

export const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '进行中',
    completed: '已完成',
  };
  return labels[status] || status;
};
