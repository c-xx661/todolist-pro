import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Empty, Spin, Checkbox, Modal, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Layout } from '@/components/Layout';
import { TodoCard } from '@/components/TodoCard';
import { TodoForm } from '@/components/TodoForm';
import { FilterBar } from '@/components/FilterBar';
import { useTodoStore } from '@/store/todoStore';

export const TodoListPage = () => {
  const navigate = useNavigate();
  const { todos, isLoading, fetchTodos, selectedIds, toggleSelected, selectAll, clearSelection } = useTodoStore();
  const [createModalVisible, setCreateModalVisible] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleCreateSuccess = () => {
    setCreateModalVisible(false);
    message.success('待办创建成功');
  };

  const allSelected = todos.length > 0 && selectedIds.length === todos.length;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Checkbox
            checked={allSelected}
            indeterminate={selectedIds.length > 0 && selectedIds.length < todos.length}
            onChange={(e) => (e.target.checked ? selectAll() : clearSelection())}
          />
          <span className="text-gray-600">
            {selectedIds.length > 0 ? `已选择 ${selectedIds.length} 项` : `共 ${todos.length} 个待办`}
          </span>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
        >
          新建待办
        </Button>
      </div>

      <FilterBar />

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Spin size="large" />
        </div>
      ) : todos.length === 0 ? (
        <Empty
          description="暂无待办事项"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
          >
            创建第一个待办
          </Button>
        </Empty>
      ) : (
        <div className="space-y-3">
          {todos.map((todo) => (
            <TodoCard
              key={todo.id}
              todo={todo}
              selected={selectedIds.includes(todo.id)}
              onSelect={toggleSelected}
            />
          ))}
        </div>
      )}

      <Modal
        title="新建待办"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <TodoForm onSuccess={handleCreateSuccess} />
      </Modal>
    </Layout>
  );
};
