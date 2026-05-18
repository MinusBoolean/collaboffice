import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Select, Button, Space, Typography, Timeline, Modal, message, Popconfirm, Divider } from 'antd';
import { LeftOutlined, SaveOutlined, HistoryOutlined, DeleteOutlined, RollbackOutlined } from '@ant-design/icons';
import { documentService } from '@services/document.service';
import RichTextEditor from '@shared/components/RichTextEditor';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;

const DocumentEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const [versions, setVersions] = useState<any[]>([]);
  const [versionModalVisible, setVersionModalVisible] = useState(false);
  const [rollbackModalVisible, setRollbackModalVisible] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<any>(null);
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      loadDocument();
    }
  }, [id]);

  const loadDocument = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await documentService.findById(id);
      const doc = response.data;
      
      form.setFieldsValue({
        title: doc.title,
        content: doc.content,
        status: doc.status,
      });
      
      setVersions(doc.versions || []);
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '加载文档失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      if (isEdit) {
        await documentService.update(id!, values);
        message.success('文档已保存');
      } else {
        const response = await documentService.create(values);
        message.success('文档已创建');
        navigate(`/documents/${response.data.id}`);
      }
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async (versionId: string) => {
    try {
      await documentService.rollbackToVersion(id!, versionId);
      message.success('已回滚到该版本');
      setRollbackModalVisible(false);
      loadDocument();
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '回滚失败');
    }
  };

  const handleDelete = async () => {
    try {
      await documentService.delete(id!);
      message.success('文档已删除');
      navigate('/documents');
    } catch (error: any) {
      message.error(error.response?.data?.error?.message || '删除失败');
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* 头部导航 */}
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => navigate('/documents')}>
            返回列表
          </Button>
          <Title level={4} style={{ margin: 0 }}>
            {isEdit ? '编辑文档' : '新建文档'}
          </Title>
        </Space>

        {/* 编辑区域 */}
        <Card
          loading={loading}
          title="文档内容"
          extra={
            <Space>
              <Button
                icon={<HistoryOutlined />}
                onClick={() => setVersionModalVisible(true)}
                disabled={!isEdit}
              >
                版本历史
              </Button>
              {isEdit && (
                <Popconfirm
                  title="确定要删除该文档吗？"
                  onConfirm={handleDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>
              )}
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={saving}
              >
                保存
              </Button>
            </Space>
          }
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="title"
              label="文档标题"
              rules={[{ required: true, message: '请输入文档标题' }]}
            >
              <Input size="large" placeholder="请输入文档标题" />
            </Form.Item>

            <Form.Item
              name="status"
              label="文档状态"
              initialValue="DRAFT"
            >
              <Select>
                <Select.Option value="DRAFT">草稿</Select.Option>
                <Select.Option value="PUBLISHED">已发布</Select.Option>
                <Select.Option value="ARCHIVED">已归档</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="content"
              label="文档内容"
              rules={[{ required: true, message: '请输入文档内容' }]}
            >
              <RichTextEditor
                content={form.getFieldValue('content') || ''}
                onChange={(html) => form.setFieldValue('content', html)}
                placeholder="开始编写文档内容..."
              />
            </Form.Item>
          </Form>
        </Card>
      </Space>

      {/* 版本历史模态框 */}
      <Modal
        title="版本历史"
        open={versionModalVisible}
        onCancel={() => setVersionModalVisible(false)}
        footer={null}
        width={800}
      >
        <Timeline
          items={versions.map((v) => ({
            key: v.id,
            color: 'blue',
            children: (
              <div>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      版本 {v.version}
                    </Title>
                    <Typography.Text type="secondary">
                      {v.summary || '自动保存'} - {v.creator.firstName} {v.creator.lastName}
                    </Typography.Text>
                  </div>
                  <Button
                    size="small"
                    icon={<RollbackOutlined />}
                    onClick={() => {
                      setSelectedVersion(v);
                      setVersionModalVisible(false);
                      setRollbackModalVisible(true);
                    }}
                  >
                    回滚
                  </Button>
                </Space>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {dayjs(v.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </Typography.Text>
              </div>
            ),
          }))}
        />
      </Modal>

      {/* 回滚确认模态框 */}
      <Modal
        title="确认回滚"
        open={rollbackModalVisible}
        onCancel={() => setRollbackModalVisible(false)}
        onOk={() => handleRollback(selectedVersion?.id)}
        okText="确认回滚"
        cancelText="取消"
      >
        <Typography.Paragraph>
          确定要回滚到版本 {selectedVersion?.version} 吗？回滚后将创建一个新版本，当前内容将被覆盖。
        </Typography.Paragraph>
      </Modal>
    </div>
  );
};

export default DocumentEditor;
