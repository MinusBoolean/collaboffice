import React, { useState, useEffect } from 'react';
import { Card, Tag, Space, Typography, Avatar, Empty, message, Button, Tooltip } from 'antd';
import { PlusOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { taskService } from '@services/task.service';
import dayjs from 'dayjs';

interface Task {
  id: string;
  title: string;
  priority: string;
  dueDate?: string;
  assignee?: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  tags: Array<{ id: string; name: string; color: string }>;
}

const priorityMap: Record<string, { color: string; text: string }> = {
  LOW: { color: 'default', text: '低' },
  MEDIUM: { color: 'blue', text: '中' },
  HIGH: { color: 'orange', text: '高' },
  URGENT: { color: 'red', text: '紧急' },
};

const columnConfig = [
  { key: 'TODO', title: '待处理', color: '#d9d9d9' },
  { key: 'IN_PROGRESS', title: '进行中', color: '#1890ff' },
  { key: 'REVIEW', title: '审查中', color: '#fa8c16' },
  { key: 'DONE', title: '已完成', color: '#52c41a' },
];

const TaskBoard: React.FC = () => {
  const [boardData, setBoardData] = useState<Record<string, Task[]>>({
    TODO: [],
    IN_PROGRESS: [],
    REVIEW: [],
    DONE: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBoard();
  }, []);

  const loadBoard = async () => {
    try {
      setLoading(true);
      const response = await taskService.getBoard();
      setBoardData(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载看板失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title="任务看板"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('创建任务功能待实现')}>
          新建任务
        </Button>
      }
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 16,
        minHeight: 'calc(100vh - 250px)',
      }}>
        {columnConfig.map((column) => (
          <div
            key={column.key}
            style={{
              background: '#f5f5f5',
              borderRadius: 8,
              padding: 16,
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
              <Space>
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  background: column.color,
                }} />
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {column.title}
                </Typography.Title>
              </Space>
              <Tag color={column.color}>{boardData[column.key].length}</Tag>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {boardData[column.key].length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无任务" />
              ) : (
                boardData[column.key].map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

const TaskCard: React.FC<{ task: Task }> = ({ task }) => {
  const priority = priorityMap[task.priority] || { color: 'default', text: task.priority };

  return (
    <Card
      hoverable
      size="small"
      style={{
        cursor: 'pointer',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
      }}
      bodyStyle={{ padding: 12 }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size={8}>
        <div style={{ fontWeight: 500, fontSize: 14 }}>{task.title}</div>
        
        <Space wrap>
          <Tag color={priority.color} style={{ margin: 0 }}>{priority.text}</Tag>
          {task.tags.slice(0, 2).map((tag) => (
            <Tag key={tag.id} color={tag.color} style={{ margin: 0 }}>
              {tag.name}
            </Tag>
          ))}
        </Space>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Space size={4}>
            {task.assignee ? (
              <Tooltip title={`${task.assignee.firstName} ${task.assignee.lastName}`}>
                <Avatar size={24} icon={task.assignee.firstName?.[0]} />
              </Tooltip>
            ) : (
              <Avatar size={24} style={{ background: '#ccc' }}>?</Avatar>
            )}
          </Space>

          {task.dueDate && (
            <Space size={4} style={{ fontSize: 12, color: dayjs(task.dueDate).isBefore(dayjs()) ? '#ff4d4f' : '#999' }}>
              <ClockCircleOutlined />
              <span>{dayjs(task.dueDate).format('MM/DD')}</span>
            </Space>
          )}
        </div>
      </Space>
    </Card>
  );
};

export default TaskBoard;
