import React from 'react';
import { Table, Tag, Space, Button, Avatar } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: string;
  roles: string[];
  createdAt: string;
}

interface UserListProps {
  users?: User[];
  loading?: boolean;
  onEdit?: (user: User) => void;
  onDelete?: (userId: string) => void;
}

const UserList: React.FC<UserListProps> = ({
  users = [],
  loading = false,
  onEdit,
  onDelete,
}) => {
  const statusMap: Record<string, { color: string; text: string }> = {
    PENDING: { color: 'orange', text: '待激活' },
    ACTIVE: { color: 'green', text: '正常' },
    INACTIVE: { color: 'default', text: '停用' },
    SUSPENDED: { color: 'red', text: '暂停' },
  };

  const columns = [
    {
      title: '用户',
      dataIndex: 'email',
      key: 'user',
      render: (_: string, record: User) => (
        <Space>
          <Avatar src={record.avatar} icon={!record.avatar && <Avatar />} />
          <div>
            <div>{record.firstName} {record.lastName}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space wrap>
          {roles.map((role) => (
            <Tag key={role} color="blue">{role}</Tag>
          ))}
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
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: string) => new Date(createdAt).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => onEdit?.(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => onDelete?.(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={users}
      loading={loading}
      rowKey="id"
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
      }}
    />
  );
};

export default UserList;
