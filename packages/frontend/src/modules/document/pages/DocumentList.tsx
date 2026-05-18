import React, { useState, useEffect } from 'react';
import { Card, Tree, Table, Space, Input, Button, Modal, Form, message, Popconfirm, Tag, Typography } from 'antd';
import { PlusOutlined, FileOutlined, FolderOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { documentService } from '@services/document.service';
import { useNavigate } from 'react-router-dom';

interface DocumentNode {
  id: string;
  title: string;
  status: string;
  creator: {
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
  children?: DocumentNode[];
}

const DocumentList: React.FC = () => {
  const navigate = useNavigate();
  const [treeData, setTreeData] = useState<DocumentNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await documentService.getTree();
      setTreeData(response.data);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载文档失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await documentService.create(values);
      message.success('文档已创建');
      setModalVisible(false);
      loadDocuments();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '创建失败');
    }
  };

  const handleDelete = async (docId: string) => {
    try {
      await documentService.delete(docId);
      message.success('文档已删除');
      loadDocuments();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除失败');
    }
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    DRAFT: { color: 'default', text: '草稿' },
    PUBLISHED: { color: 'green', text: '已发布' },
    ARCHIVED: { color: 'orange', text: '已归档' },
  };

  const treeDataWithActions = (data: DocumentNode[]) => {
    return data.map((item) => ({
      title: (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          paddingRight: 24,
        }}>
          <Space onClick={() => navigate(`/documents/${item.id}`)} style={{ cursor: 'pointer' }}>
            <FileOutlined />
            <span>{item.title}</span>
            <Tag size="small" color={statusMap[item.status]?.color}>
              {statusMap[item.status]?.text}
            </Tag>
          </Space>
          <Space>
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/documents/${item.id}`);
              }}
            />
            <Popconfirm
              title="确定要删除该文档吗？"
              onConfirm={() => handleDelete(item.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => e.stopPropagation()}
              />
            </Popconfirm>
          </Space>
        </div>
      ),
      key: item.id,
      children: item.children ? treeDataWithActions(item.children) : [],
    }));
  };

  return (
    <>
      <Card
        title="文档管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建文档
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {/* 搜索框 */}
          <Input
            placeholder="搜索文档标题"
            prefix={<SearchOutlined />}
            style={{ maxWidth: 400 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />

          {/* 文档树 */}
          <Tree
            treeData={treeDataWithActions(treeData)}
            blockNode
            defaultExpandAll
            loadedKeys={[]}
          />
        </Space>
      </Card>

      {/* 创建文档模态框 */}
      <Modal
        title="新建文档"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="文档标题"
            rules={[{ required: true, message: '请输入文档标题' }]}
          >
            <Input placeholder="请输入文档标题" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default DocumentList;
