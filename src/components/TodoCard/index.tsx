import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Checkbox, Tag, Button, Tooltip, Popconfirm, Space } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { Todo } from '@/types/todo';
import { formatDate, isOverdue, isDueToday, getPriorityLabel } from '@/utils/dateUtils';
import { useTodoStore } from '@/store/todoStore';

interface TodoCardProps {
  todo: Todo;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export const TodoCard = ({ todo, selected, onSelect }: TodoCardProps) => {
  const navigate = useNavigate();
  const { toggleTodo, deleteTodo } = useTodoStore();
  const [loading, setLoading] = useState(false);

  const priorityColors: Record<string, string> = {
    low: 'green',
    medium: 'orange',
    high: 'red',
  };

  const handleToggle = async () => {
    setLoading(true);
    try {
      await toggleTodo(todo.id);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTodo(todo.id);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/todos/${todo.id}`);
  };

  const getDueDateStyle = () => {
    if (!todo.due_date) return '';
    if (todo.status === 'completed') return 'text-gray-400';
    if (isOverdue(todo.due_date)) return 'text-red-500';
    if (isDueToday(todo.due_date)) return 'text-orange-500';
    return 'text-gray-500';
  };

  return (
    <Card
      className={`mb-3 transition-all duration-200 hover:shadow-md ${
        selected ? 'border-blue-500 border-2' : ''
      } ${todo.status === 'completed' ? 'opacity-60' : ''}`}
      bodyStyle={{ padding: '16px' }}
    >
      <div className="flex items-start gap-3">
        {onSelect && (
          <Checkbox
            checked={selected}
            onChange={() => onSelect(todo.id)}
            onClick={(e) => e.stopPropagation()}
          />
        )}
        <Checkbox
          checked={todo.status === 'completed'}
          onChange={handleToggle}
          loading={loading}
          className="mt-1"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h3
                className={`text-lg font-medium mb-1 ${
                  todo.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'
                }`}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p className="text-gray-500 text-sm mb-2 line-clamp-2">
                  {todo.description}
                </p>
              )}
            </div>
            <Space>
              <Tooltip title="编辑">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={handleEdit}
                  size="small"
                />
              </Tooltip>
              <Popconfirm
                title="确定删除这个待办吗？"
                onConfirm={handleDelete}
                okText="确定"
                cancelText="取消"
              >
                <Tooltip title="删除">
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    loading={loading}
                  />
                </Tooltip>
              </Popconfirm>
            </Space>
          </div>
          <div className="flex items-center gap-3 flex-wrap mt-2">
            {todo.due_date && (
              <span className={`flex items-center gap-1 text-sm ${getDueDateStyle()}`}>
                <ClockCircleOutlined />
                {formatDate(todo.due_date)}
              </span>
            )}
            <Tag color={priorityColors[todo.priority]} className="mb-0">
              <ExclamationCircleOutlined className="mr-1" />
              {getPriorityLabel(todo.priority)}
            </Tag>
            {todo.tags?.map((tag) => (
              <Tag key={tag} color="blue">
                {tag}
              </Tag>
            ))}
            {todo.is_recurring && (
              <Tag color="purple">重复</Tag>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
