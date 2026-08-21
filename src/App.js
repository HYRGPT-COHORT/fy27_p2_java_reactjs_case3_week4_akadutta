
import './App.css';
import { BrowserRouter as Router,Route,Routes, Navigate } from 'react-router-dom';
import LoginForm from './components/LoginForm';
import SignUpForm from './components/SignUpForm';
import ProjectOwnerDashboard from './components/ProjectOwnerDashboard';
import CreateProject from './components/CreateProject';
import CreateIssue from './components/CreateIssue';
import AssigneeDashboard from './components/AssigneeDashboard';
import IssueDetailPage from './components/IssueDetailPage';

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignUpForm />} />
          <Route path="/dashboard/owner" element={<ProjectOwnerDashboard />} />
          <Route path="/dashboard/owner/create-project" element={<CreateProject />} />
          <Route path="/dashboard/owner/create-issue" element={<CreateIssue />} />
          <Route path="/dashboard/assignee" element={<AssigneeDashboard />} />
          <Route path="/dashboard/assignee/issues/:id" element={<IssueDetailPage />} />

        </Routes>
      </Router>
    </div>
  );
}

export default App;
