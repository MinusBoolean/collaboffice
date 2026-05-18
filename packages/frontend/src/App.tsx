import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import Layout from '@shared/components/Layout';
import Login from '@modules/auth/pages/Login';
import Register from '@modules/auth/pages/Register';
import UserList from '@modules/user/pages/UserList';
import RoleList from '@modules/role/pages/RoleList';
import DepartmentTree from '@modules/department/pages/DepartmentTree';
import TaskList from '@modules/task/pages/TaskList';
import TaskBoard from '@modules/task/pages/TaskBoard';
import TaskDetail from '@modules/task/pages/TaskDetail';
import TagManagement from '@modules/task/pages/TagManagement';
import DocumentList from '@modules/document/pages/DocumentList';
import DocumentEditor from '@modules/document/pages/DocumentEditor';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      {/* 公开路由 */}
      <Route 
        path="/login" 
        element={!isAuthenticated ? <Login /> : <Navigate to="/" />} 
      />
      <Route 
        path="/register" 
        element={!isAuthenticated ? <Register /> : <Navigate to="/" />} 
      />
      
      {/* 受保护路由 */}
      <Route path="/" element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<TaskList />} />
        <Route path="tasks">
          <Route index element={<TaskList />} />
          <Route path="board" element={<TaskBoard />} />
          <Route path=":id" element={<TaskDetail />} />
        </Route>
        <Route path="tags" element={<TagManagement />} />
        <Route path="documents">
          <Route index element={<DocumentList />} />
          <Route path="new" element={<DocumentEditor />} />
          <Route path=":id" element={<DocumentEditor />} />
        </Route>
        <Route path="users" element={<UserList />} />
        <Route path="roles" element={<RoleList />} />
        <Route path="departments" element={<DepartmentTree />} />
      </Route>
    </Routes>
  );
}

export default App;
