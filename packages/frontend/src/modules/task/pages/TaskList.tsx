import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Space, Input, Select, Button, Modal, Form, message, Popconfirm, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { taskService } from '@services/task.service';
import { userService } from '@services/user.service';
import { useNavigate } from 'react-router-dom';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  creator: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  assignee?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  tags: Array<{ id: string; name: string; color: string }>;
  commentCount?: number;
  createdAt: string;
}

const TaskList: React.FC = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [form] = Form.useForm();

  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    assigneeId: '',
    search: '',
  });

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    loadTasks();
  }, [page, pageSize, filters]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await taskService.findAll({
        page,
        pageSize,
        ...filters,
      });
      setTasks(response.data.tasks);
      setTotal(response.data.total);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载任务列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await userService.findAll({ pageSize: 1000, status: 'ACTIVE' });
      setUsers(response.data.users);
    } catch (error) {
      console.error('加载用户列表失败', error);
    }
  };

  const handleCreate = () => {
    setEditingTask(null);
    form.resetFields();
    form.setFieldsValue({ priority: 'MEDIUM' });
    setModalVisible(true);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    form.setFieldsValue({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? dayjs(task.dueDate) : null,
      assigneeId: task.assignee?.id,
    });
    setModalVisible(true);
  };

  const handleDelete = async (taskId: string) => {
    try {
      await taskService.delete(taskId);
      message.success('任务已删除');
      loadTasks();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formattedValues = {
        ...values,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      };

      if (editingTask) {
        await taskService.update(editingTask.id, formattedValues);
        message.success('任务已更新');
      } else {
        await taskService.create(formattedValues);
        message.success('任务已创建');
      }
      setModalVisible(false);
      loadTasks();
    } catch (error: any) {
      if (error.response) {
        message.error(error.response.data.error.message);
      }
    }
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    TODO: { color: 'gray', text: '待处理' },
    IN_PROGRESS: { color: 'blue', text: '进行中' },
    REVIEW: { color: 'orange', text: '审查中' },
    DONE: { color: 'green', text: '已完成' },
  };

  const priorityMap: Record<string, { color: string; text: string }> = {
    LOW: { color: 'default', text: '低' },
    MEDIUM: { color: 'blue', text: '中' },
    HIGH: { color: 'orange', text: '高' },
    URGENT: { color: 'red', text: '紧急' },
  };

  const columns = [
    {
      title: '任务标题',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: Task) => (
        <Space direction="vertical" size={0}>
          <span style={{ fontWeight: 500 }}>{title}</span>
          {record.description && (
            <span style={{ fontSize: 12, color: '#999' }}>
              {record.description.substring(0, 50)}{record.description.length > 50 ? '...' : ''}
            </span>
          )}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const config = priorityMap[priority] || { color: 'default', text: priority };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '负责人',
      dataIndex: 'assignee',
      key: 'assignee',
      render: (assignee?: { firstName: string; lastName: string }) =>
        assignee ? `${assignee.firstName} ${assignee.lastName}` : '未分配',
    },
    {
      title: '截止日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (dueDate?: string) => {
        if (!dueDate) return '-';
        const date = dayjs(dueDate);
        const isOverdue = date.isBefore(dayjs()) && date.format('YYYY-MM-DD') !== dayjs().format('YYYY-MM-DD');
        return <span style={{ color: isOverdue ? '#ff4d4f' : undefined }}>{date.format('YYYY-MM-DD')}</span>;
      },
    },
    {
      title: '评论',
      dataIndex: 'commentCount',
      key: 'commentCount',
      render: (count?: number) => (
        <Space size={4}>
          <span>💬</span>
          <span>{count || 0}</span>
        </Space>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: string) => dayjs(createdAt).format('YYYY-MM-DD'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Task) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/tasks/${record.id}`)}
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(record);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该任务吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card
        title="任务管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建任务
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {/* 筛选器 */}
          <Space wrap>
            <Input
              placeholder="搜索任务标题、描述"
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              allowClear
            />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              onChange={(value) => setFilters({ ...filters, status: value })}
              allowClear
            >
              <Select.Option value="TODO">待处理</Select.Option>
              <Select.Option value="IN_PROGRESS">进行中</Select.Option>
              <Select.Option value="REVIEW">审查中</Select.Option>
              <Select.Option value="DONE">已完成</Select.Option>
            </Select>
            <Select
              placeholder="优先级筛选"
              style={{ width: 120 }}
              onChange={(value) => setFilters({ ...filters, priority: value })}
              allowClear
            >
              <Select.Option value="LOW">低</Select.Option>
              <Select.Option value="MEDIUM">中</Select.Option>
              <Select.Option value="HIGH">高</Select.Option>
              <Select.Option value="URGENT">紧急</Select.Option>
            </Select>
            <Select
              placeholder="负责人筛选"
              style={{ width: 150 }}
              onChange={(value) => setFilters({ ...filters, assigneeId: value })}
              allowClear
            >
              {users.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </Select.Option>
              ))}
            </Select>
          </Space>

          {/* 任务列表 */}
          <Table
            columns={columns}
            dataSource={tasks}
            loading={loading}
            rowKey="id"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, pageSize) => {
                setPage(page);
                setPageSize(pageSize);
              },
            }}
          />
        </Space>
      </Card>

      {/* 创建/编辑任务模态框 */}
      <Modal
        title={editingTask ? '编辑任务' : '新建任务'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="任务标题"
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input placeholder="请输入任务标题" />
          </Form.Item>

          <Form.Item
            name="description"
            label="任务描述"
          >
            <Input.TextArea rows={4} placeholder="请输入任务描述" />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="TODO">待处理</Select.Option>
              <Select.Option value="IN_PROGRESS">进行中</Select.Option>
              <Select.Option value="REVIEW">审查中</Select.Option>
              <Select.Option value="DONE">已完成</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="priority"
            label="优先级"
            rules={[{ required: true, message: '请选择优先级' }]}
          >
            <Select>
              <Select.Option value="LOW">低</Select.Option>
              <Select.Option value="MEDIUM">中</Select.Option>
              <Select.Option value="HIGH">高</Select.Option>
              <Select.Option value="URGENT">紧急</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="assigneeId"
            label="负责人"
          >
            <Select placeholder="请选择负责人" allowClear>
              {users.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} ({user.email})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="dueDate"
            label="截止日期"
          >
            <DatePicker style={{ width: '100%' }} placeholder="请选择截止日期" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TaskList;
