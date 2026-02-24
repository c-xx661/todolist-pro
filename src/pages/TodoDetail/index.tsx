import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Spin, message, Button, Space, Tag, Divider } from 'antd';
import { ArrowLeftOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { Layout } from '@/components/Layout';
import { TodoForm } from '@/components/TodoForm';
import { todoService } from '@/services/todoService';
import { Todo } from '@/types/todo';
import { formatDate, isOverdue, isDueToday, getPriorityLabel, getStatusLabel } from '@/utils/dateUtils';

export const TodoDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTodo();
    }
  }, [id]);

  const fetchTodo = async () => {
    try {
      setLoading(true);
      const data = await todoService.getTodoById(id!);
      setTodo(data);
    } catch (error: unknown) {
      message.error('获取待办详情失败');
      navigate('/todos');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSuccess = () => {
    setIsEditing(false);
    fetchTodo();
    message.success('待办更新成功');
  };

  const priorityColors: Record<string, string> = {
    low: 'green',
    medium: 'orange',
    high: 'red',
  };

  const statusColors: Record<string, string> = {
    pending: 'blue',
    completed: 'green',
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Spin size="large" />
        </div>
      </Layout>
    );
  }

  if (!todo) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p>待办不存在</p>
          <Button onClick={() => navigate('/todos')} className="mt-4">
            返回列表
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-4">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/todos')}
        >
          返回列表
        </Button>
      </div>

      {isEditing ? (
        <TodoForm todo={todo} onSuccess={handleUpdateSuccess} />
      ) : (
        <Card>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">{todo.title}</h1>
              <Space>
                <Tag color={statusColors[todo.status]}>
                  {getStatusLabel(todo.status)}
                </Tag>
                <Tag color={priorityColors[todo.priority]}>
                  <ExclamationCircleOutlined className="mr-1" />
                  {getPriorityLabel(todo.priority)}
                </Tag>
                {todo.is_recurring && <Tag color="purple">重复</Tag>}
              </Space>
            </div>
            <Button type="primary" onClick={() => setIsEditing(true)}>
              编辑
            </Button>
          </div>

          <Divider />

          {todo.description && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">描述</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{todo.description}</p>
            </div>
          )}

          {todo.due_date && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">截止日期</h3>
              <p
                className={`flex items-center gap-2 ${
                  isOverdue(todo.due_date)
                    ? 'text-red-500'
                    : isDueToday(todo.due_date)
                    ? 'text-orange-500'
                    : 'text-gray-600'
                }`}
              >
                <ClockCircleOutlined />
                {formatDate(todo.due_date)}
                {isOverdue(todo.due_date) && <span className="text-sm">(已过期)</span>}
                {isDueToday(todo.due_date) && <span className="text-sm">(今天)</span>}
              </p>
            </div>
          )}

          {todo.tags && todo.tags.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">标签</h3>
              <Space wrap>
                {todo.tags.map((tag) => (
                  <Tag key={tag} color="blue">
                    {tag}
                  </Tag>
                ))}
              </Space>
            </div>
          )}

          <Divider />

          <div className="text-sm text-gray-400">
            <p>创建时间: {formatDate(todo.created_at)}</p>
            <p>更新时间: {formatDate(todo.updated_at)}</p>
          </div>
        </Card>
      )}
    </Layout>
  );
};
