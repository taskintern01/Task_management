import { useMemo, useState } from 'react'
import {
  Activity, ArrowDown, ArrowUpRight, Bell, CalendarDays, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command,
  FileText, Filter, FolderKanban, Home, Inbox, LayoutGrid, List, Menu,
  MessageCircle, MoreHorizontal, Plus, Search, Settings, SlidersHorizontal,
  Sparkles, Table2, Target, Users, X, Zap
} from 'lucide-react'
import { isSupabaseConfigured } from './lib/supabase'

const initialTasks = [
  { id: 1, title: 'Finalize homepage wireframes', project: 'Website redesign', status: 'in_progress', priority: 'high', due: 'Today', assignee: 'AK', color: 'violet' },
  { id: 2, title: 'Review Q1 campaign performance', project: 'Marketing launch', status: 'review', priority: 'medium', due: 'Today', assignee: 'SM', color: 'blue' },
  { id: 3, title: 'Prepare product demo assets', project: 'Product launch', status: 'todo', priority: 'urgent', due: 'Tomorrow', assignee: 'JD', color: 'orange' },
  { id: 4, title: 'Update onboarding checklist', project: 'Internal operations', status: 'done', priority: 'low', due: 'Yesterday', assignee: 'AK', color: 'green' },
  { id: 5, title: 'Sync with development team', project: 'Website redesign', status: 'in_progress', priority: 'medium', due: 'Jan 3', assignee: 'MR', color: 'pink' },
  { id: 6, title: 'Write social media captions', project: 'Marketing launch', status: 'todo', priority: 'low', due: 'Jan 4', assignee: 'SM', color: 'blue' },
]
const nav = [
  { label: 'Workspace', items: [{ name: 'Overview', icon: Home }, { name: 'My tasks', icon: CheckCheck, count: '8' }, { name: 'Inbox', icon: Inbox, count: '3' }] },
  { label: 'Workspace tools', items: [{ name: 'Projects', icon: FolderKanban }, { name: 'Calendar', icon: CalendarDays }, { name: 'Documents', icon: FileText }, { name: 'Team', icon: Users }] },
]
const statusLabel = { todo: 'To do', in_progress: 'In progress', review: 'In review', done: 'Completed' }
const priorityLabel = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' }

function Avatar({ initials, tone = '' }) { return <span className={`avatar ${tone}`}>{initials}</span> }
function App() {
  const [tasks, setTasks] = useState(initialTasks)
  const [activeNav, setActiveNav] = useState('Overview')
  const [view, setView] = useState('Board')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All tasks')
  const [showModal, setShowModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [mobileNav, setMobileNav] = useState(false)
  const [toast, setToast] = useState('')
  const filtered = useMemo(() => tasks.filter(t => {
    const match = (t.title + ' ' + t.project).toLowerCase().includes(query.toLowerCase())
    const status = filter === 'All tasks' || (filter === 'My tasks' && t.assignee === 'AK') || (filter === 'Due today' && t.due === 'Today')
    return match && status
  }), [tasks, query, filter])
  const done = tasks.filter(t => t.status === 'done').length
  const progress = Math.round(done / tasks.length * 100)
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const addTask = (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setTasks(prev => [{ id: Date.now(), title: newTitle.trim(), project: 'New project', status: 'todo', priority: newPriority, due: 'No date', assignee: 'AK', color: 'violet' }, ...prev])
    setNewTitle(''); setNewPriority('medium'); setShowModal(false); notify('Task added to your workspace')
  }
  const cycleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'todo' ? 'in_progress' : t.status === 'in_progress' ? 'review' : t.status === 'review' ? 'done' : 'todo' } : t))
  const columns = ['todo', 'in_progress', 'review', 'done']
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Target size={19}/></div><span>orbit<span className="brand-dot">.</span></span><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <button className="workspace-switch"><span className="workspace-logo">S</span><span className="workspace-copy"><b>Studio workspace</b><small>Free plan</small></span><ChevronDown size={15}/></button>
      <div className="side-search"><Search size={15}/><span>Quick search</span><kbd>⌘ K</kbd></div>
      {nav.map(group => <div className="nav-group" key={group.label}><p className="nav-label">{group.label}</p>{group.items.map(item => <button key={item.name} className={`nav-item ${activeNav === item.name ? 'active' : ''}`} onClick={() => {setActiveNav(item.name);setMobileNav(false)}}><item.icon size={17}/><span>{item.name}</span>{item.count && <small>{item.count}</small>}</button>)}</div>)}
      <div className="side-projects"><div className="project-heading"><p className="nav-label">Your projects</p><button className="tiny-icon" onClick={() => notify('Project creation is coming next')}><Plus size={15}/></button></div><button className="project-link"><i className="project-dot dot-purple"/>Website redesign</button><button className="project-link"><i className="project-dot dot-blue"/>Marketing launch</button><button className="project-link"><i className="project-dot dot-orange"/>Product launch</button><button className="project-link muted"><Plus size={14}/>Add project</button></div>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Zap size={16}/></div><b>Make room for more</b><p>Unlock unlimited projects and smart workflows.</p><button onClick={() => notify('Premium plans will be available soon')}>Explore plans <ArrowUpRight size={14}/></button></div><button className="nav-item"><Settings size={17}/>Settings</button><button className="nav-item"><CircleHelp size={17}/>Help & support</button><div className="profile-row"><Avatar initials="AK" tone="avatar-purple"/><span><b>Alex Kumar</b><small>alex@studio.com</small></span><MoreHorizontal size={18}/></div></div>
    </aside>
    {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)}/>} 
    <main className="main-area">
      <header className="topbar"><div className="crumbs"><button className="icon-btn menu-btn" onClick={() => setMobileNav(true)}><Menu size={19}/></button><span>Workspace</span><ChevronRight size={14}/><b>{activeNav}</b></div><div className="top-actions"><span className={`connection-pill ${isSupabaseConfigured ? 'connected' : ''}`}><i/>{isSupabaseConfigured ? 'Database ready' : 'Demo mode'}</span><button className="icon-btn" onClick={() => notify('You’re all caught up!')}><Bell size={18}/><i className="notification-dot"/></button><Avatar initials="AK" tone="avatar-purple"/></div></header>
      <div className="content-wrap">
        <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> THURSDAY, DECEMBER 31, 2026</div><h1>Good evening, Alex <span className="wave">✦</span></h1><p className="subheading">Here’s what’s happening with your workspace today.</p></div><button className="primary-btn" onClick={() => setShowModal(true)}><Plus size={17}/> Create task</button></div>
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>Tasks completed</span><span className="stat-icon green-bg"><CheckCheck size={17}/></span></div><div className="stat-number">{done}<small> / {tasks.length}</small></div><div className="stat-foot"><span className="trend-up"><ArrowUpRight size={14}/> {progress}%</span><span>completion rate</span></div><div className="progress-track"><div style={{width:progress+'%'}}/></div></div>
          <div className="stat-card"><div className="stat-top"><span>In progress</span><span className="stat-icon purple-bg"><Activity size={17}/></span></div><div className="stat-number">{tasks.filter(t=>t.status==='in_progress').length.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="stat-muted">Keep the momentum going</span></div><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/></div></div>
          <div className="stat-card"><div className="stat-top"><span>Due today</span><span className="stat-icon orange-bg"><Clock3 size={17}/></span></div><div className="stat-number">{tasks.filter(t=>t.due==='Today' && t.status!=='done').length.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="stat-muted">A little focus goes a long way</span></div><div className="stat-bottom-note"><span className="orange-dot"/> Stay on top of deadlines</div></div>
          <div className="stat-card team-stat"><div className="stat-top"><span>Team members</span><span className="stat-icon blue-bg"><Users size={17}/></span></div><div className="stat-number">04</div><div className="avatar-stack"><Avatar initials="AK" tone="avatar-purple"/><Avatar initials="SM" tone="avatar-blue"/><Avatar initials="JD" tone="avatar-orange"/><Avatar initials="MR" tone="avatar-pink"/><span className="more-people">+2</span></div><div className="stat-foot"><span className="stat-muted">People making things happen</span></div></div>
        </section>
        <section className="task-section">
          <div className="section-heading"><div><div className="section-title-row"><h2>{activeNav === 'Overview' ? 'Your tasks' : activeNav}</h2><span className="task-count">{filtered.length}</span></div><p>Keep track of what needs your attention.</p></div><button className="text-btn" onClick={() => {setActiveNav('My tasks');setFilter('My tasks')}}>View all tasks <ArrowUpRight size={15}/></button></div>
          <div className="toolbar"><div className="view-tabs">{[{name:'Board',icon:LayoutGrid},{name:'List',icon:List},{name:'Calendar',icon:CalendarDays},{name:'Table',icon:Table2}].map(v=><button key={v.name} className={view===v.name?'selected':''} onClick={()=>setView(v.name)}><v.icon size={15}/>{v.name}</button>)}</div><div className="toolbar-right"><label className="filter-select"><Filter size={14}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All tasks</option><option>My tasks</option><option>Due today</option></select><ChevronDown size={13}/></label><label className="task-search"><Search size={15}/><input placeholder="Search tasks..." value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="square-btn" onClick={()=>notify('More filters coming soon')}><SlidersHorizontal size={16}/></button></div></div>
          {view==='Board' ? <div className="board-grid">{columns.map((col,idx)=><div className="board-column" key={col}><div className="column-head"><span className={`status-marker marker-${col}`}/><b>{statusLabel[col]}</b><span className="column-count">{filtered.filter(t=>t.status===col).length}</span><button className="tiny-icon" onClick={()=>setShowModal(true)}><Plus size={15}/></button></div><div className="task-cards">{filtered.filter(t=>t.status===col).map(task=><article className="task-card" key={task.id}><div className="task-card-top"><span className={`project-tag tag-${task.color}`}>{task.project}</span><button className="tiny-icon" onClick={()=>cycleTask(task.id)} title="Move task to next status"><MoreHorizontal size={17}/></button></div><h3>{task.title}</h3><div className="task-card-meta"><span className={`priority priority-${task.priority}`}><i/>{priorityLabel[task.priority]}</span><span className="due-date"><CalendarDays size={13}/>{task.due}</span></div><div className="task-card-bottom"><Avatar initials={task.assignee} tone={task.assignee==='AK'?'avatar-purple':task.assignee==='SM'?'avatar-blue':task.assignee==='JD'?'avatar-orange':'avatar-pink'}/><button className="move-task" onClick={()=>cycleTask(task.id)}>{task.status==='done'?'Reopen':'Move forward'} <ChevronRight size={13}/></button></div></article>)}{filtered.filter(t=>t.status===col).length===0&&<div className="empty-column">No tasks here yet</div>}</div>{idx===0&&<button className="add-task-inline" onClick={()=>setShowModal(true)}><Plus size={15}/> Add task</button>}</div>)}</div> : view==='List' ? <div className="list-view">{filtered.map(t=><div className="list-row" key={t.id}><button className={`check-task ${t.status==='done'?'checked':''}`} onClick={()=>cycleTask(t.id)}>{t.status==='done'&&<Check size={13}/>}</button><div className="list-task-name"><b>{t.title}</b><small>{t.project}</small></div><span className={`priority priority-${t.priority}`}><i/>{priorityLabel[t.priority]}</span><span className="list-status">{statusLabel[t.status]}</span><span className="due-date"><CalendarDays size={13}/>{t.due}</span><Avatar initials={t.assignee} tone="avatar-purple"/></div>)}{filtered.length===0&&<div className="empty-state">No matching tasks. Try another search.</div>}</div> : view==='Calendar' ? <div className="calendar-placeholder"><div className="calendar-icon"><CalendarDays size={25}/></div><h3>Your calendar is taking shape</h3><p>Task deadlines will appear here once calendar scheduling is connected.</p><button className="secondary-btn" onClick={()=>setView('Board')}>Back to board</button></div> : <div className="table-wrap"><table className="tasks-table"><thead><tr><th>Task name</th><th>Project</th><th>Status</th><th>Priority</th><th>Due date</th><th>Assignee</th></tr></thead><tbody>{filtered.map(t=><tr key={t.id}><td><button className={`check-task ${t.status==='done'?'checked':''}`} onClick={()=>cycleTask(t.id)}>{t.status==='done'&&<Check size={13}/>}</button><b>{t.title}</b></td><td>{t.project}</td><td>{statusLabel[t.status]}</td><td><span className={`priority priority-${t.priority}`}><i/>{priorityLabel[t.priority]}</span></td><td>{t.due}</td><td><Avatar initials={t.assignee} tone="avatar-purple"/></td></tr>)}</tbody></table></div>}
        </section>
        <section className="bottom-grid"><div className="bottom-card focus-card"><div className="bottom-card-heading"><div><span className="small-kicker">YOUR FOCUS</span><h3>Make today count</h3></div><div className="focus-icon"><Target size={19}/></div></div><p>You’re building great momentum. Pick one important task and give it your full attention.</p><button onClick={()=>setFilter('Due today')}>See today’s priorities <ArrowUpRight size={14}/></button></div><div className="bottom-card activity-card"><div className="bottom-card-heading"><div><span className="small-kicker">TEAM ACTIVITY</span><h3>Recent updates</h3></div><button className="tiny-icon" onClick={()=>notify('You’re viewing the latest updates')}><MoreHorizontal size={18}/></button></div><div className="activity-line"><Avatar initials="SM" tone="avatar-blue"/><p><b>Sarah Miller</b> moved <strong>Q1 campaign performance</strong> to review.<small>12 minutes ago</small></p></div><div className="activity-line"><Avatar initials="JD" tone="avatar-orange"/><p><b>Jordan Davis</b> added a comment to <strong>Product demo assets</strong>.<small>48 minutes ago</small></p></div></div></section>
        <footer className="footer"><span>© 2026 Orbit Workspace</span><span>Made for focused teams <Sparkles size={13}/></span></footer>
      </div>
    </main>
    {showModal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowModal(false)}}><form className="task-modal" onSubmit={addTask}><div className="modal-head"><div><span className="small-kicker">NEW TASK</span><h2>Create a task</h2></div><button type="button" className="icon-btn" onClick={()=>setShowModal(false)}><X size={19}/></button></div><label className="field-label">Task name<input autoFocus value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="What needs to get done?" required/></label><label className="field-label">Priority<select value={newPriority} onChange={e=>setNewPriority(e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowModal(false)}>Cancel</button><button className="primary-btn" type="submit"><Plus size={16}/> Create task</button></div></form></div>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}
export default App
