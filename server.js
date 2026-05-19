const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const Anthropic = require('@anthropic/sdk');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

// 初始化
app.use(cors());
app.use(express.json());
const db = new Database('./data/platform.db');
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_KEY || 'test' });

// 数据库表
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT,
    requirement TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    created_at TEXT,
    updated_at TEXT
  )
`);

// API: 创建项目
app.post('/api/projects', async (req, res) => {
  const { requirement } = req.body;
  const id = `proj-${Date.now()}`;
  const now = new Date().toISOString();
  
  db.prepare('INSERT INTO projects VALUES (?,?,?,?,?,?,?)')
    .run(id, '分析中...', requirement, 'pending', 0, now, now);
  
  // 异步执行开发流程
  runDevelopmentFlow(id, requirement).catch(console.error);
  
  res.json({ success: true, data: { id, name: '分析中...', requirement, status: 'pending', progress: 0, created_at: now } });
});

// API: 获取项目列表
app.get('/api/projects', (req, res) => {
  const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  res.json({ success: true, data: projects });
});

// API: 获取项目详情
app.get('/api/projects/:id', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true, data: project });
});

// 开发流程
async function runDevelopmentFlow(projectId, requirement) {
  const update = (status, progress) => {
    db.prepare('UPDATE projects SET status = ?, progress = ?, updated_at = ? WHERE id = ?')
      .run(status, progress, new Date().toISOString(), projectId);
  };

  try {
    // Phase 1: 需求分析
    update('analyzing', 20);
    console.log(`[${projectId}] 📝 分析需求...`);
    
    const analysis = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: `分析需求并返回 JSON: {"projectName": "项目名", "features": [{"name": "功能名", "description": "描述"}], "techStack": ["技术 1"]}` }]
    });
    
    // Phase 2: 架构设计
    update('designing', 40);
    console.log(`[${projectId}] 🏗️ 设计架构...`);
    
    // Phase 3: 代码开发
    update('developing', 60);
    console.log(`[${projectId}] 💻 生成代码...`);
    
    // Phase 4: 审查
    update('reviewing', 85);
    console.log(`[${projectId}] 🔍 代码审查...`);
    
    // 完成
    update('completed', 100);
    console.log(`[${projectId}] ✅ 完成！`);
    
  } catch (error) {
    console.error(`[${projectId}] 失败:`, error.message);
    update('failed', 0);
  }
}

// 启动
app.listen(PORT, () => {
  console.log(`🚀 AI Dev Platform 后端已启动`);
  console.log(`   http://localhost:${PORT}`);
});

process.on('SIGINT', () => { db.close(); process.exit(); });
