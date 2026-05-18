import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Button, Space, Tooltip } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  StrikethroughOutlined,
  LinkOutlined,
  NumberOutlined,
  UnorderedListOutlined,
  CodeOutlined,
  UndoOutlined,
  RedoOutlined,
  ClearOutlined,
} from '@ant-design/icons';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  editable?: boolean;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  content,
  onChange,
  placeholder = '请输入内容...',
  editable = true,
}) => {
  const [isLinkDialogVisible, setIsLinkDialogVisible] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bold: true,
        italic: true,
        strike: true,
        link: true,
        history: true,
        codeBlock: true,
        bulletList: true,
        orderedList: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  const addLink = () => {
    if (linkUrl) {
      editor.chain().focus().setLink({ href: linkUrl }).run();
      setLinkUrl('');
      setIsLinkDialogVisible(false);
    }
  };

  const MenuButton: React.FC<{
    onClick: () => void;
    active?: boolean;
    title: string;
    icon: React.ReactNode;
  }> = ({ onClick, active, title, icon }) => (
    <Tooltip title={title}>
      <Button
        type={active ? 'primary' : 'default'}
        size="small"
        icon={icon}
        onClick={onClick}
        disabled={!editable}
        style={{ width: 32, padding: 0 }}
      />
    </Tooltip>
  );

  return (
    <div style={{ border: '1px solid #d9d9d9', borderRadius: 4 }}>
      {/* 工具栏 */}
      <div
        style={{
          padding: 8,
          borderBottom: '1px solid #d9d9d9',
          background: '#fafafa',
          borderRadius: '4px 4px 0 0',
        }}
      >
        <Space wrap size={4}>
          <MenuButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive('bold')}
            title="加粗"
            icon={<BoldOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive('italic')}
            title="斜体"
            icon={<ItalicOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive('strike')}
            title="删除线"
            icon={<StrikethroughOutlined />}
          />
          <MenuButton
            onClick={() => setIsLinkDialogVisible(!isLinkDialogVisible)}
            active={editor.isActive('link')}
            title="链接"
            icon={<LinkOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive('bulletList')}
            title="无序列表"
            icon={<UnorderedListOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive('orderedList')}
            title="有序列表"
            icon={<NumberOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            active={editor.isActive('codeBlock')}
            title="代码块"
            icon={<CodeOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().undo().run()}
            title="撤销"
            icon={<UndoOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().redo().run()}
            title="重做"
            icon={<RedoOutlined />}
          />
          <MenuButton
            onClick={() => editor.chain().focus().clearNodes().run()}
            title="清除格式"
            icon={<ClearOutlined />}
          />
        </Space>

        {/* 链接输入框 */}
        {isLinkDialogVisible && (
          <Space style={{ marginLeft: 8 }} size={4}>
            <input
              type="text"
              placeholder="输入链接地址"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              style={{
                padding: '4px 8px',
                border: '1px solid #d9d9d9',
                borderRadius: 2,
                width: 200,
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  addLink();
                }
              }}
            />
            <Button size="small" type="primary" onClick={addLink}>
              确定
            </Button>
            <Button size="small" onClick={() => setIsLinkDialogVisible(false)}>
              取消
            </Button>
          </Space>
        )}
      </div>

      {/* 编辑区域 */}
      <EditorContent
        editor={editor}
        style={{
          padding: 12,
          minHeight: 400,
          maxHeight: 600,
          overflow: 'auto',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          fontSize: 14,
          lineHeight: 1.6,
        }}
      />

      {/* 编辑器样式 */}
      <style>{`
        .ProseMirror {
          outline: none;
          min-height: 380px;
        }
        .ProseMirror p {
          margin: 0.5em 0;
        }
        .ProseMirror h1,
        .ProseMirror h2,
        .ProseMirror h3,
        .ProseMirror h4 {
          margin: 1em 0 0.5em;
          font-weight: 600;
        }
        .ProseMirror ul,
        .ProseMirror ol {
          padding-left: 1.5em;
          margin: 0.5em 0;
        }
        .ProseMirror code {
          background: #f5f5f5;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: monospace;
          font-size: 0.9em;
        }
        .ProseMirror pre {
          background: #f5f5f5;
          padding: 12px;
          border-radius: 4px;
          overflow: auto;
          margin: 0.5em 0;
        }
        .ProseMirror pre code {
          background: transparent;
          padding: 0;
        }
        .ProseMirror a {
          color: #1890ff;
          text-decoration: underline;
        }
        .ProseMirror blockquote {
          border-left: 3px solid #d9d9d9;
          padding-left: 12px;
          margin: 0.5em 0;
          color: #666;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;
